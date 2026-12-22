-- Migration 0003: Remove login requirement (direct workspace access for local/demo mode)
-- Run this in Supabase SQL Editor after 0001 and 0002.

-- 1. Allow anon & authenticated full access to public tables for direct no-login workspace mode
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
revoke update, delete on public.prospect_events from anon, authenticated;

-- 2. Disable RLS on workspace tables so direct no-login requests work with publishable key
alter table public.workspaces disable row level security;
alter table public.workspace_members disable row level security;
alter table public.business_profiles disable row level security;
alter table public.audience_strategies disable row level security;
alter table public.audience_segments disable row level security;
alter table public.content_ideas disable row level security;
alter table public.prospects disable row level security;
alter table public.drafts disable row level security;
alter table public.prospect_events disable row level security;
alter table public.follow_up_tasks disable row level security;

-- 3. Make actor_user_id nullable on prospect_events so events work without auth.users session
alter table public.prospect_events alter column actor_user_id drop not null;

-- 4. Update RPCs to work without auth.uid() when called in no-login mode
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
  v_draft public.drafts;
begin
  select * into v_draft
  from public.drafts
  where id = p_draft_id
  for update;

  if not found then
    raise exception 'Draft not found' using errcode = 'P0002';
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
  select * into v_draft
  from public.drafts
  where id = p_draft_id
  for update;

  if not found then
    raise exception 'Draft not found' using errcode = 'P0002';
  end if;

  if v_draft.revision <> p_expected_revision then
    raise exception 'Conflict: draft revision mismatch (expected %, actual %)', p_expected_revision, v_draft.revision
      using errcode = '40001';
  end if;

  -- Relax approval check constraint if approved_by is null in no-login mode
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

-- Relax chk_draft_approval_consistency so approved_by can be null in no-login mode
alter table public.drafts drop constraint if exists chk_draft_approval_consistency;
alter table public.drafts add constraint chk_draft_approval_consistency check (
  (status = 'approved' and approved_revision = revision and approved_at is not null) or
  (status <> 'approved' and approved_revision is null and approved_at is null and approved_by is null)
);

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
  v_draft public.drafts;
begin
  select * into v_draft
  from public.drafts
  where id = p_draft_id
  for update;

  if not found then
    raise exception 'Draft not found' using errcode = 'P0002';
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

  v_prev_status := v_prospect.status;

  if v_prev_status = p_next_status then
    raise exception 'Prospect is already in status %', p_next_status using errcode = '22023';
  end if;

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

grant execute on function public.update_draft_body(uuid, integer, text, text) to anon, authenticated;
grant execute on function public.approve_draft(uuid, integer) to anon, authenticated;
grant execute on function public.reject_draft(uuid, integer) to anon, authenticated;
grant execute on function public.transition_prospect_status(uuid, text, text, timestamptz, boolean) to anon, authenticated;
