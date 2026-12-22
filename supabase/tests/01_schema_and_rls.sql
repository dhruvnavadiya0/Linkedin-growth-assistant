-- Phase 1 Verification Tests: Constraints, RLS Isolation, Draft Approval Invalidation, and Atomic Transitions
-- Run inside a transaction that rolls back at the end so it leaves no test debris.

begin;

do $$
declare
  v_demo_user uuid := '11111111-1111-4111-8111-111111111111';
  v_other_user uuid := '22222222-2222-4222-8222-222222222222';
  v_ws_a uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  v_ws_b uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  v_bp_a uuid := 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
  v_bp_b uuid := 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  v_draft_id uuid;
  v_draft public.drafts;
  v_prospect_id uuid := '30000000-0000-4000-8000-000000000001';
  v_prospect public.prospects;
  v_count integer;
begin
  -- Test 1: Cross-workspace composite FK must fail
  begin
    insert into public.prospects (workspace_id, business_profile_id, full_name, job_title, company)
    values (v_ws_a, v_bp_b, 'Cross Tenant Test', 'Founder', 'Bad Corp');
    raise exception 'FAIL: Cross-workspace business_profile FK should have failed';
  exception when foreign_key_violation then
    raise notice 'PASS: Cross-workspace FK rejected';
  end;

  -- Test 2: Simulate authenticated Demo User for RPC & RLS tests
  perform set_config('request.jwt.claim.sub', v_demo_user::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  execute 'set local role authenticated';

  -- Workspace isolation: Demo user should see Workspace A (1 profile) and 0 from Workspace B
  select count(*) into v_count from public.business_profiles where workspace_id = v_ws_b;
  if v_count <> 0 then
    raise exception 'FAIL: RLS leaked Workspace B business_profiles to Workspace A user';
  end if;
  raise notice 'PASS: RLS isolated Workspace B from Workspace A user';

  -- Test 3: Draft edit increments revision and invalidates prior approval
  select id into v_draft_id
  from public.drafts
  where workspace_id = v_ws_a and status = 'approved'
  limit 1;

  v_draft := public.update_draft_body(v_draft_id, 1, 'Updated Title', 'Updated body text');
  if v_draft.revision <> 2 or v_draft.status <> 'draft' or v_draft.approved_revision is not null then
    raise exception 'FAIL: Editing approved draft did not reset approval or increment revision';
  end if;
  raise notice 'PASS: Draft edit incremented revision and invalidated approval';

  -- Test 4: Stale revision update must fail with conflict (40001)
  begin
    perform public.update_draft_body(v_draft_id, 1, 'Stale', 'Stale');
    raise exception 'FAIL: Stale revision edit should have failed';
  exception when serialization_failure then
    raise notice 'PASS: Stale revision edit rejected';
  end;

  -- Test 5: Re-approve at revision 2
  v_draft := public.approve_draft(v_draft_id, 2);
  if v_draft.status <> 'approved' or v_draft.approved_revision <> 2 then
    raise exception 'FAIL: Approve draft did not record exact revision';
  end if;
  raise notice 'PASS: Draft approved at revision 2';

  -- Test 6: Atomic prospect status transition + event log
  v_prospect := public.transition_prospect_status(v_prospect_id, 'contacted', 'Test outreach sent', now(), false);
  if v_prospect.status <> 'contacted' or v_prospect.first_contacted_at is null then
    raise exception 'FAIL: Prospect transition did not update status and first_contacted_at';
  end if;

  select count(*) into v_count
  from public.prospect_events
  where prospect_id = v_prospect_id and next_status = 'contacted';
  if v_count < 1 then
    raise exception 'FAIL: Prospect transition did not insert prospect_events row';
  end if;
  raise notice 'PASS: Atomic prospect transition and event log verified';

  -- Test 7: Append-only prospect_events (DELETE must fail)
  begin
    delete from public.prospect_events where prospect_id = v_prospect_id;
    raise exception 'FAIL: DELETE on prospect_events should be forbidden';
  exception when insufficient_privilege then
    raise notice 'PASS: prospect_events DELETE blocked';
  end;

  execute 'reset role';
end $$;

rollback;
