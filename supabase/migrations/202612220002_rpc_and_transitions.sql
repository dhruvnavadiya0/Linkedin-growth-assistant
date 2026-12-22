-- Phase 1: Atomic RPCs for Workspace Creation, Draft Approval/Revision, and Prospect Status Transitions

-- 1. Create workspace and attach caller as owner
create or replace function public.create_workspace_with_owner(
  p_name text,
  p_timezone text default 'Asia/Kolkata'
)
returns public.workspaces
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_ws public.workspaces;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  insert into public.workspaces (name, timezone)
  values (trim(p_name), coalesce(nullif(trim(p_timezone), ''), 'Asia/Kolkata'))
  returning * into v_ws;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_ws.id, v_user_id, 'owner');

  return v_ws;
end;
$$;

-- 2. Edit draft body/title with optimistic concurrency and automatic approval invalidation
create or replace function public.update_draft_body(
  p_draft_id uuid,
  p_expected_revision integer,
  p_title text,
  p_body text
)
returns public.drafts
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_draft public.drafts;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select * into v_draft
  from public.drafts
  where id = p_draft_id
  for update;

  if not found then
    raise exception 'Draft not found' using errcode = 'P0002';
  end if;

  if not public.is_workspace_member(v_draft.workspace_id) then
    raise exception 'Forbidden: not a workspace member' using errcode = '42501';
  end if;

  if v_draft.revision <> p_expected_revision then
    raise exception 'Conflict: draft revision mismatch (expected %, actual %)', p_expected_revision, v_draft.revision
      using errcode = '40001';
  end if;

  update public.drafts
  set
    title = coalesce(p_title, title),
    body = p_body,
    revision = revision + 1,
    status = 'draft',
    approved_revision = null,
    approved_by = null,
    approved_at = null
  where id = p_draft_id
  returning * into v_draft;

  return v_draft;
end;
$$;

-- 3. Approve exact draft revision
create or replace function public.approve_draft(
  p_draft_id uuid,
  p_expected_revision integer
)
returns public.drafts
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_draft public.drafts;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select * into v_draft
  from public.drafts
  where id = p_draft_id
  for update;

  if not found then
    raise exception 'Draft not found' using errcode = 'P0002';
  end if;

  if not public.is_workspace_member(v_draft.workspace_id) then
    raise exception 'Forbidden: not a workspace member' using errcode = '42501';
  end if;

  if v_draft.revision <> p_expected_revision then
    raise exception 'Conflict: draft revision mismatch (expected %, actual %)', p_expected_revision, v_draft.revision
      using errcode = '40001';
  end if;

  update public.drafts
  set
    status = 'approved',
    approved_revision = v_draft.revision,
    approved_by = v_user_id,
    approved_at = now()
  where id = p_draft_id
  returning * into v_draft;

  return v_draft;
end;
$$;

-- 4. Reject draft
create or replace function public.reject_draft(
  p_draft_id uuid,
  p_expected_revision integer
)
returns public.drafts
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_draft public.drafts;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select * into v_draft
  from public.drafts
  where id = p_draft_id
  for update;

  if not found then
    raise exception 'Draft not found' using errcode = 'P0002';
  end if;

  if not public.is_workspace_member(v_draft.workspace_id) then
    raise exception 'Forbidden: not a workspace member' using errcode = '42501';
  end if;

  if v_draft.revision <> p_expected_revision then
    raise exception 'Conflict: draft revision mismatch (expected %, actual %)', p_expected_revision, v_draft.revision
      using errcode = '40001';
  end if;

  update public.drafts
  set
    status = 'rejected',
    approved_revision = null,
    approved_by = null,
    approved_at = null
  where id = p_draft_id
  returning * into v_draft;

  return v_draft;
end;
$$;

-- 5. Atomic prospect status transition + append-only event log
create or replace function public.transition_prospect_status(
  p_prospect_id uuid,
  p_next_status text,
  p_note text default null,
  p_occurred_at timestamptz default now(),
  p_is_correction boolean default false
)
returns public.prospects
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_prospect public.prospects;
  v_prev_status text;
  v_event_time timestamptz := coalesce(p_occurred_at, now());
  v_event_type text;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_next_status not in ('new', 'contacted', 'replied', 'meeting_booked', 'closed') then
    raise exception 'Invalid prospect status: %', p_next_status using errcode = '22023';
  end if;

  select * into v_prospect
  from public.prospects
  where id = p_prospect_id
  for update;

  if not found then
    raise exception 'Prospect not found' using errcode = 'P0002';
  end if;

  if not public.is_workspace_member(v_prospect.workspace_id) then
    raise exception 'Forbidden: not a workspace member' using errcode = '42501';
  end if;

  v_prev_status := v_prospect.status;

  if v_prev_status = p_next_status then
    raise exception 'Prospect is already in status %', p_next_status using errcode = '22023';
  end if;

  -- Enforce forward progression unless explicit correction with note
  if not p_is_correction then
    if (v_prev_status = 'closed') or
       (v_prev_status = 'meeting_booked' and p_next_status in ('new', 'contacted', 'replied')) or
       (v_prev_status = 'replied' and p_next_status in ('new', 'contacted')) or
       (v_prev_status = 'contacted' and p_next_status = 'new') then
      raise exception 'Backward status transition from % to % requires explicit correction with note', v_prev_status, p_next_status
        using errcode = '22023';
    end if;
    v_event_type := 'status_changed';
  else
    if p_note is null or char_length(trim(p_note)) < 3 then
      raise exception 'Explicit status correction requires a reason note' using errcode = '22023';
    end if;
    v_event_type := 'status_corrected';
  end if;

  update public.prospects
  set
    status = p_next_status,
    first_contacted_at = case
      when p_next_status in ('contacted', 'replied', 'meeting_booked') and first_contacted_at is null
        then v_event_time
      else first_contacted_at
    end,
    first_replied_at = case
      when p_next_status in ('replied', 'meeting_booked') and first_replied_at is null
        then v_event_time
      else first_replied_at
    end,
    first_meeting_booked_at = case
      when p_next_status = 'meeting_booked' and first_meeting_booked_at is null
        then v_event_time
      else first_meeting_booked_at
    end
  where id = p_prospect_id
  returning * into v_prospect;

  insert into public.prospect_events (
    workspace_id,
    prospect_id,
    actor_user_id,
    event_type,
    previous_status,
    next_status,
    occurred_at,
    note
  ) values (
    v_prospect.workspace_id,
    v_prospect.id,
    v_user_id,
    v_event_type,
    v_prev_status,
    p_next_status,
    v_event_time,
    p_note
  );

  return v_prospect;
end;
$$;

-- Restrict RPC execution to authenticated users only
revoke all on function public.create_workspace_with_owner(text, text) from public;
grant execute on function public.create_workspace_with_owner(text, text) to authenticated;

revoke all on function public.update_draft_body(uuid, integer, text, text) from public;
grant execute on function public.update_draft_body(uuid, integer, text, text) to authenticated;

revoke all on function public.approve_draft(uuid, integer) from public;
grant execute on function public.approve_draft(uuid, integer) to authenticated;

revoke all on function public.reject_draft(uuid, integer) from public;
grant execute on function public.reject_draft(uuid, integer) to authenticated;

revoke all on function public.transition_prospect_status(uuid, text, text, timestamptz, boolean) from public;
grant execute on function public.transition_prospect_status(uuid, text, text, timestamptz, boolean) to authenticated;
