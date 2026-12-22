-- Phase 1: Initial Schema, Composite Scoped FKs, Indexes, and RLS
-- Authoritative data contract for Prospect Studio (LinkedIn Growth Assistant)

create extension if not exists pgcrypto;

-- 1. Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Workspaces
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  timezone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_workspaces_updated_at
before update on public.workspaces
for each row execute function public.set_updated_at();

-- 3. Workspace Members
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create index if not exists idx_workspace_members_user_id on public.workspace_members(user_id);
create index if not exists idx_workspace_members_workspace_id on public.workspace_members(workspace_id);

create trigger trg_workspace_members_updated_at
before update on public.workspace_members
for each row execute function public.set_updated_at();

-- 4. Business Profiles
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null check (char_length(trim(description)) >= 10),
  services text not null check (char_length(trim(services)) >= 5),
  target_customer text not null check (char_length(trim(target_customer)) >= 5),
  geography text,
  tone text not null default 'consultative' check (char_length(trim(tone)) between 2 and 60),
  cta text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id)
);

create index if not exists idx_business_profiles_workspace_id on public.business_profiles(workspace_id);

create trigger trg_business_profiles_updated_at
before update on public.business_profiles
for each row execute function public.set_updated_at();

-- 5. Audience Strategies
create table if not exists public.audience_strategies (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  business_profile_id uuid not null,
  input_snapshot jsonb not null default '{}'::jsonb,
  provider text not null check (provider in ('ollama', 'gemini', 'seed')),
  model text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id),
  unique (id, workspace_id, business_profile_id),
  foreign key (business_profile_id, workspace_id)
    references public.business_profiles(id, workspace_id) on delete cascade
);

create index if not exists idx_audience_strategies_profile on public.audience_strategies(workspace_id, business_profile_id);

create trigger trg_audience_strategies_updated_at
before update on public.audience_strategies
for each row execute function public.set_updated_at();

-- 6. Audience Segments
create table if not exists public.audience_segments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  business_profile_id uuid not null,
  strategy_id uuid not null,
  name text not null check (char_length(trim(name)) between 2 and 120),
  job_titles text[] not null default '{}',
  industries text[] not null default '{}',
  company_sizes text[] not null default '{}',
  search_keywords text[] not null default '{}',
  search_queries text[] not null default '{}',
  pain_points text[] not null default '{}',
  research_questions text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id, business_profile_id),
  foreign key (strategy_id, workspace_id, business_profile_id)
    references public.audience_strategies(id, workspace_id, business_profile_id) on delete cascade
);

create index if not exists idx_audience_segments_strategy on public.audience_segments(workspace_id, strategy_id);
create index if not exists idx_audience_segments_profile on public.audience_segments(workspace_id, business_profile_id);

create trigger trg_audience_segments_updated_at
before update on public.audience_segments
for each row execute function public.set_updated_at();

-- 7. Content Ideas
create table if not exists public.content_ideas (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  business_profile_id uuid not null,
  audience_segment_id uuid,
  title text not null check (char_length(trim(title)) between 2 and 200),
  hook text not null,
  angle text not null,
  cta text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id, business_profile_id),
  foreign key (business_profile_id, workspace_id)
    references public.business_profiles(id, workspace_id) on delete cascade,
  foreign key (audience_segment_id, workspace_id, business_profile_id)
    references public.audience_segments(id, workspace_id, business_profile_id) on delete set null
);

create index if not exists idx_content_ideas_profile on public.content_ideas(workspace_id, business_profile_id);

create trigger trg_content_ideas_updated_at
before update on public.content_ideas
for each row execute function public.set_updated_at();

-- 8. Prospects
create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  business_profile_id uuid not null,
  audience_segment_id uuid,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  job_title text not null check (char_length(trim(job_title)) between 2 and 120),
  company text not null check (char_length(trim(company)) between 1 and 120),
  profile_url text,
  supplied_notes text not null default '',
  status text not null default 'new'
    check (status in ('new', 'contacted', 'replied', 'meeting_booked', 'closed')),
  first_contacted_at timestamptz,
  first_replied_at timestamptz,
  first_meeting_booked_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id),
  unique (id, workspace_id, business_profile_id),
  foreign key (business_profile_id, workspace_id)
    references public.business_profiles(id, workspace_id) on delete cascade,
  foreign key (audience_segment_id, workspace_id, business_profile_id)
    references public.audience_segments(id, workspace_id, business_profile_id) on delete set null
);

create index if not exists idx_prospects_workspace_profile_status
  on public.prospects(workspace_id, business_profile_id, status);
create index if not exists idx_prospects_first_contacted
  on public.prospects(workspace_id, business_profile_id, first_contacted_at);

create trigger trg_prospects_updated_at
before update on public.prospects
for each row execute function public.set_updated_at();

-- 9. Drafts
create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  business_profile_id uuid not null,
  content_idea_id uuid,
  prospect_id uuid,
  kind text not null check (kind in ('post', 'connection_note', 'opening_message', 'follow_up_1', 'follow_up_2')),
  title text,
  body text not null check (char_length(trim(body)) >= 1),
  revision integer not null default 1 check (revision >= 1),
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected')),
  approved_revision integer,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  provider text not null check (provider in ('ollama', 'gemini', 'manual', 'seed')),
  model text not null,
  source_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (business_profile_id, workspace_id)
    references public.business_profiles(id, workspace_id) on delete cascade,
  foreign key (content_idea_id, workspace_id, business_profile_id)
    references public.content_ideas(id, workspace_id, business_profile_id) on delete set null,
  foreign key (prospect_id, workspace_id, business_profile_id)
    references public.prospects(id, workspace_id, business_profile_id) on delete cascade,
  constraint chk_draft_target_kind check (
    (kind = 'post' and prospect_id is null) or
    (kind <> 'post' and prospect_id is not null and content_idea_id is null)
  ),
  constraint chk_draft_approval_consistency check (
    (status = 'approved' and approved_revision = revision and approved_at is not null and approved_by is not null) or
    (status <> 'approved' and approved_revision is null and approved_at is null and approved_by is null)
  )
);

create index if not exists idx_drafts_workspace_profile_kind_status
  on public.drafts(workspace_id, business_profile_id, kind, status);
create index if not exists idx_drafts_prospect_id
  on public.drafts(prospect_id) where prospect_id is not null;

create trigger trg_drafts_updated_at
before update on public.drafts
for each row execute function public.set_updated_at();

-- 10. Prospect Events (Append-Only)
create table if not exists public.prospect_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  prospect_id uuid not null,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  event_type text not null check (event_type in ('created', 'status_changed', 'status_corrected', 'note_added', 'follow_up_logged')),
  previous_status text check (previous_status in ('new', 'contacted', 'replied', 'meeting_booked', 'closed')),
  next_status text check (next_status in ('new', 'contacted', 'replied', 'meeting_booked', 'closed')),
  occurred_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now(),
  foreign key (prospect_id, workspace_id)
    references public.prospects(id, workspace_id) on delete cascade
);

create index if not exists idx_prospect_events_prospect_occurred
  on public.prospect_events(prospect_id, occurred_at desc);
create index if not exists idx_prospect_events_workspace_occurred
  on public.prospect_events(workspace_id, occurred_at desc);

-- 11. Follow-up Tasks
create table if not exists public.follow_up_tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  prospect_id uuid not null,
  due_at timestamptz not null,
  note text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (prospect_id, workspace_id)
    references public.prospects(id, workspace_id) on delete cascade
);

create index if not exists idx_follow_up_tasks_due
  on public.follow_up_tasks(workspace_id, due_at) where completed_at is null;

create trigger trg_follow_up_tasks_updated_at
before update on public.follow_up_tasks
for each row execute function public.set_updated_at();

-- 12. Membership Helper Functions for RLS
create or replace function public.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.is_workspace_owner(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
      and wm.role = 'owner'
  );
$$;

revoke all on function public.is_workspace_member(uuid) from public;
grant execute on function public.is_workspace_member(uuid) to authenticated;

revoke all on function public.is_workspace_owner(uuid) from public;
grant execute on function public.is_workspace_owner(uuid) to authenticated;

-- 13. Row-Level Security (RLS)
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.business_profiles enable row level security;
alter table public.audience_strategies enable row level security;
alter table public.audience_segments enable row level security;
alter table public.content_ideas enable row level security;
alter table public.prospects enable row level security;
alter table public.drafts enable row level security;
alter table public.prospect_events enable row level security;
alter table public.follow_up_tasks enable row level security;

-- Revoke anon access explicitly
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- Append-only enforcement on prospect_events
revoke update, delete on public.prospect_events from authenticated;

-- Workspaces policies
create policy workspaces_select on public.workspaces
  for select to authenticated
  using (public.is_workspace_member(id));

create policy workspaces_update_owner on public.workspaces
  for update to authenticated
  using (public.is_workspace_owner(id))
  with check (public.is_workspace_owner(id));

-- Workspace members policies (owner manages membership; members can view roster)
create policy workspace_members_select on public.workspace_members
  for select to authenticated
  using (public.is_workspace_member(workspace_id));

create policy workspace_members_insert_owner on public.workspace_members
  for insert to authenticated
  with check (public.is_workspace_owner(workspace_id));

create policy workspace_members_update_owner on public.workspace_members
  for update to authenticated
  using (public.is_workspace_owner(workspace_id))
  with check (public.is_workspace_owner(workspace_id));

create policy workspace_members_delete_owner on public.workspace_members
  for delete to authenticated
  using (public.is_workspace_owner(workspace_id));

-- Business profiles policies
create policy business_profiles_member_all on public.business_profiles
  for all to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

-- Audience strategies policies
create policy audience_strategies_member_all on public.audience_strategies
  for all to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

-- Audience segments policies
create policy audience_segments_member_all on public.audience_segments
  for all to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

-- Content ideas policies
create policy content_ideas_member_all on public.content_ideas
  for all to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

-- Prospects policies
create policy prospects_member_all on public.prospects
  for all to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

-- Drafts policies (members can read/insert; updates go through controlled RPCs or strict check)
create policy drafts_member_select on public.drafts
  for select to authenticated
  using (public.is_workspace_member(workspace_id));

create policy drafts_member_insert on public.drafts
  for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and status = 'draft'
    and approved_revision is null
    and approved_by is null
    and approved_at is null
  );

create policy drafts_member_delete on public.drafts
  for delete to authenticated
  using (public.is_workspace_member(workspace_id));

-- Prospect events policies (append-only)
create policy prospect_events_member_select on public.prospect_events
  for select to authenticated
  using (public.is_workspace_member(workspace_id));

create policy prospect_events_member_insert on public.prospect_events
  for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and actor_user_id = auth.uid()
  );

-- Follow-up tasks policies
create policy follow_up_tasks_member_all on public.follow_up_tasks
  for all to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
