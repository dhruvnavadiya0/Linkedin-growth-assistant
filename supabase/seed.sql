-- Phase 1: Deterministic Fictional Seed Data for Prospect Studio
-- Safe to run in Supabase SQL Editor after migrations 0001 and 0002.
-- Note: All records are 100% fictional. No real people or LinkedIn data.

do $$
declare
  v_demo_user_id uuid := '11111111-1111-4111-8111-111111111111';
  v_other_user_id uuid := '22222222-2222-4222-8222-222222222222';

  v_ws_brightbridge uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  v_ws_isolated uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

  v_bp_brightbridge uuid := 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
  v_bp_isolated uuid := 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

  v_strategy_id uuid := 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  v_seg_1 uuid := '10000000-0000-4000-8000-000000000001';
  v_seg_2 uuid := '10000000-0000-4000-8000-000000000002';
  v_seg_3 uuid := '10000000-0000-4000-8000-000000000003';

  v_idea_1 uuid := '20000000-0000-4000-8000-000000000001';
  v_idea_2 uuid := '20000000-0000-4000-8000-000000000002';
  v_idea_3 uuid := '20000000-0000-4000-8000-000000000003';
  v_idea_4 uuid := '20000000-0000-4000-8000-000000000004';
  v_idea_5 uuid := '20000000-0000-4000-8000-000000000005';

  v_p1 uuid := '30000000-0000-4000-8000-000000000001';
  v_p2 uuid := '30000000-0000-4000-8000-000000000002';
  v_p3 uuid := '30000000-0000-4000-8000-000000000003';
  v_p4 uuid := '30000000-0000-4000-8000-000000000004';
  v_p5 uuid := '30000000-0000-4000-8000-000000000005';
  v_p6 uuid := '30000000-0000-4000-8000-000000000006';
  v_p7 uuid := '30000000-0000-4000-8000-000000000007';
  v_p8 uuid := '30000000-0000-4000-8000-000000000008';
  v_p9 uuid := '30000000-0000-4000-8000-000000000009';
  v_p10 uuid := '30000000-0000-4000-8000-000000000010';
begin
  -- Ensure deterministic fictional auth users exist (for local/dev SQL Editor seeding)
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  values
    (
      v_demo_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'demo@brightbridge.example', crypt('DemoPass123!', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Demo Reviewer"}'::jsonb, now(), now()
    ),
    (
      v_other_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'isolated@otherworkspace.example', crypt('OtherPass123!', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Isolated Reviewer"}'::jsonb, now(), now()
    )
  on conflict (id) do nothing;

  -- Workspaces
  insert into public.workspaces (id, name, timezone)
  values
    (v_ws_brightbridge, 'BrightBridge Automation', 'Asia/Kolkata'),
    (v_ws_isolated, 'Isolated Agency Demo', 'Asia/Kolkata')
  on conflict (id) do nothing;

  -- Memberships
  insert into public.workspace_members (workspace_id, user_id, role)
  values
    (v_ws_brightbridge, v_demo_user_id, 'owner'),
    (v_ws_isolated, v_other_user_id, 'owner')
  on conflict (workspace_id, user_id) do nothing;

  -- Business Profiles
  insert into public.business_profiles (
    id, workspace_id, name, description, services, target_customer, geography, tone, cta
  )
  values
    (
      v_bp_brightbridge,
      v_ws_brightbridge,
      'BrightBridge Automation',
      'We help small service businesses eliminate slow manual lead follow-up using clean CRM workflows and instant response routing.',
      'Lead follow-up automation, CRM pipeline setup, enquiry routing, and appointment booking workflows',
      'Founders and operations heads of 10-50 employee service businesses',
      'Mumbai, Bengaluru, and remote India',
      'Consultative, practical, no-hype',
      'Reply if you want a quick 10-minute workflow audit.'
    ),
    (
      v_bp_isolated,
      v_ws_isolated,
      'Isolated Advisory Co',
      'Fictional separate workspace used strictly to verify tenant isolation.',
      'Financial ops advisory for SaaS teams',
      'Finance leads at 20-100 person SaaS firms',
      'Delhi NCR',
      'Analytical',
      'Book a scoping call.'
    )
  on conflict (id) do nothing;

  -- Audience Strategy & 3 Segments
  insert into public.audience_strategies (id, workspace_id, business_profile_id, input_snapshot, provider, model)
  values (
    v_strategy_id,
    v_ws_brightbridge,
    v_bp_brightbridge,
    '{"targetCustomer":"Founders of 10-50 employee service businesses in Mumbai","services":"Lead follow-up automation"}'::jsonb,
    'seed',
    'seed-v1'
  )
  on conflict (id) do nothing;

  insert into public.audience_segments (
    id, workspace_id, business_profile_id, strategy_id, name,
    job_titles, industries, company_sizes, search_keywords, search_queries, pain_points, research_questions
  )
  values
    (
      v_seg_1, v_ws_brightbridge, v_bp_brightbridge, v_strategy_id,
      'Service Agency Founders',
      array['Founder', 'Managing Director', 'Agency Owner'],
      array['Marketing Services', 'Digital Agencies', 'IT Services'],
      array['10-50 employees'],
      array['Founder', 'Agency', 'Mumbai', 'Client Services'],
      array['Founder AND marketing agency Mumbai', 'Managing Director AND digital services'],
      array['Inbound enquiries sit in shared inboxes for hours (hypothesis)', 'Manual spreadsheet handoffs between sales and delivery (hypothesis)'],
      array['Do they mention fast turnaround or custom proposals on their website?', 'Are they hiring account managers or ops coordinators?']
    ),
    (
      v_seg_2, v_ws_brightbridge, v_bp_brightbridge, v_strategy_id,
      'Operations Heads at Consulting Firms',
      array['Head of Operations', 'Operations Manager', 'Chief of Staff'],
      array['Management Consulting', 'HR & Staffing', 'Accounting Services'],
      array['15-50 employees'],
      array['Operations', 'Consulting', 'CRM', 'Workflow'],
      array['Head of Operations AND consulting Mumbai', 'Operations Manager AND staffing'],
      array['Follow-up tasks fall through cracks during busy delivery weeks (hypothesis)', 'No visibility on which enquiries were answered (hypothesis)'],
      array['Have they recently posted about scaling delivery or hiring ops roles?']
    ),
    (
      v_seg_3, v_ws_brightbridge, v_bp_brightbridge, v_strategy_id,
      'B2B Clinic & Wellness Directors',
      array['Clinic Director', 'Practice Manager', 'Co-Founder'],
      array['Healthcare Services', 'Dental & Diagnostics', 'Wellness Clinics'],
      array['10-40 employees'],
      array['Clinic Director', 'Practice Manager', 'Patient Experience'],
      array['Practice Manager AND clinic Mumbai', 'Co-Founder AND diagnostics'],
      array['Missed consultation callbacks after hours (hypothesis)', 'Manual WhatsApp and form tracking (hypothesis)'],
      array['Do they use online booking forms without instant confirmation?']
    )
  on conflict (id) do nothing;

  -- 5 Content Ideas
  insert into public.content_ideas (id, workspace_id, business_profile_id, audience_segment_id, title, hook, angle, cta)
  values
    (v_idea_1, v_ws_brightbridge, v_bp_brightbridge, v_seg_1, 'When warm leads go cold in 4 hours', 'Most service businesses do not have a lead problem. They have a handoff problem.', 'Walk through a simple 3-step enquiry routing checklist.', 'How long does your team take to reply to a web enquiry?'),
    (v_idea_2, v_ws_brightbridge, v_bp_brightbridge, v_seg_1, 'Why spreadsheets break at 15 employees', 'The spreadsheet that got you to 5 clients will quietly cost you deals at 25.', 'Compare manual trackers vs lightweight CRM stages.', 'Share if your team still copies leads between tabs.'),
    (v_idea_3, v_ws_brightbridge, v_bp_brightbridge, v_seg_2, 'The hidden cost of polite follow-up delays', 'Waiting until Friday to follow up feels polite, but buyers just move on.', 'Practical 48-hour follow-up cadence for busy ops leads.', 'Want our 3-message follow-up template?'),
    (v_idea_4, v_ws_brightbridge, v_bp_brightbridge, v_seg_2, 'One owner per lead, zero ambiguity', 'When everyone owns the inbox, nobody owns the reply.', 'Define clear ownership rules for inbound forms.', 'Who owns your first response today?'),
    (v_idea_5, v_ws_brightbridge, v_bp_brightbridge, v_seg_3, 'After-hours enquiries deserve an instant next step', 'A prospect filling a form at 9 PM expects clarity, not silence until Tuesday.', 'Show how automated acknowledgements set expectations without sounding robotic.', 'Happy to compare notes with clinic ops teams.')
  on conflict (id) do nothing;

  -- 10 Fictional Prospects covering all stages
  -- Summary of stages: 3 new, 3 contacted (1 currently contacted, 2 progressed), wait:
  -- Current: 3 new, 3 contacted, 2 replied, 1 meeting_booked, 1 closed (ever contacted = 6: p4..p9; replied = 3: p7,p8,p9; meeting_booked = 1: p9)
  insert into public.prospects (
    id, workspace_id, business_profile_id, audience_segment_id,
    full_name, job_title, company, profile_url, supplied_notes,
    status, first_contacted_at, first_replied_at, first_meeting_booked_at
  )
  values
    (v_p1, v_ws_brightbridge, v_bp_brightbridge, v_seg_1, 'Rohan Mehta (Demo)', 'Founder', 'SampleCraft Digital', null, 'Posted about hiring two account managers in Mumbai.', 'new', null, null, null),
    (v_p2, v_ws_brightbridge, v_bp_brightbridge, v_seg_1, 'Neha Kulkarni (Demo)', 'Managing Director', 'Kulkarni Brand Studio', null, 'Runs a 22-person design and performance agency.', 'new', null, null, null),
    (v_p3, v_ws_brightbridge, v_bp_brightbridge, v_seg_2, 'Vikram Nair (Demo)', 'Head of Operations', 'Bridgeline Consulting', null, 'Mentioned CRM cleanup in a recent comment.', 'new', null, null, null),
    (v_p4, v_ws_brightbridge, v_bp_brightbridge, v_seg_1, 'Ananya Rao (Demo)', 'Agency Owner', 'PixelHarbor Media', null, 'Expanding B2B lead gen retainer team.', 'contacted', now() - interval '6 days', null, null),
    (v_p5, v_ws_brightbridge, v_bp_brightbridge, v_seg_2, 'Siddharth Joshi (Demo)', 'Operations Manager', 'ClearLedger Advisory', null, 'Handles onboarding for 30+ SME clients.', 'contacted', now() - interval '5 days', null, null),
    (v_p6, v_ws_brightbridge, v_bp_brightbridge, v_seg_3, 'Dr. Kavita Shah (Demo)', 'Clinic Director', 'CareFirst Diagnostics', null, 'Opening second branch in Pune next quarter.', 'contacted', now() - interval '4 days', null, null),
    (v_p7, v_ws_brightbridge, v_bp_brightbridge, v_seg_1, 'Arjun Deshmukh (Demo)', 'Founder', 'NorthStar Creative', null, 'Asked about intake form routing.', 'replied', now() - interval '7 days', now() - interval '5 days', null),
    (v_p8, v_ws_brightbridge, v_bp_brightbridge, v_seg_2, 'Meera Iyer (Demo)', 'Chief of Staff', 'FinEdge Staffing', null, 'Interested in reducing manual recruiter follow-ups.', 'replied', now() - interval '6 days', now() - interval '3 days', null),
    (v_p9, v_ws_brightbridge, v_bp_brightbridge, v_seg_1, 'Kabir Malhotra (Demo)', 'Founder', 'Vertex Growth Partners', null, 'Confirmed 15-min workflow walkthrough for Friday.', 'meeting_booked', now() - interval '8 days', now() - interval '6 days', now() - interval '2 days'),
    (v_p10, v_ws_brightbridge, v_bp_brightbridge, v_seg_3, 'Pooja Verma (Demo)', 'Practice Manager', 'UrbanSmile Clinics', null, 'Using an internal tool already; revisit in 6 months.', 'closed', null, null, null)
  on conflict (id) do nothing;

  -- Prospect Events (append-only, internally consistent with timestamps above)
  insert into public.prospect_events (workspace_id, prospect_id, actor_user_id, event_type, previous_status, next_status, occurred_at, note)
  values
    (v_ws_brightbridge, v_p4, v_demo_user_id, 'status_changed', 'new', 'contacted', now() - interval '6 days', 'Sent manual connection note'),
    (v_ws_brightbridge, v_p5, v_demo_user_id, 'status_changed', 'new', 'contacted', now() - interval '5 days', 'Sent connection note'),
    (v_ws_brightbridge, v_p6, v_demo_user_id, 'status_changed', 'new', 'contacted', now() - interval '4 days', 'Sent opening message'),
    (v_ws_brightbridge, v_p7, v_demo_user_id, 'status_changed', 'new', 'contacted', now() - interval '7 days', 'Sent connection note'),
    (v_ws_brightbridge, v_p7, v_demo_user_id, 'status_changed', 'contacted', 'replied', now() - interval '5 days', 'Replied asking for examples'),
    (v_ws_brightbridge, v_p8, v_demo_user_id, 'status_changed', 'new', 'contacted', now() - interval '6 days', 'Sent connection note'),
    (v_ws_brightbridge, v_p8, v_demo_user_id, 'status_changed', 'contacted', 'replied', now() - interval '3 days', 'Replied with interest'),
    (v_ws_brightbridge, v_p9, v_demo_user_id, 'status_changed', 'new', 'contacted', now() - interval '8 days', 'Sent connection note'),
    (v_ws_brightbridge, v_p9, v_demo_user_id, 'status_changed', 'contacted', 'replied', now() - interval '6 days', 'Asked for a call'),
    (v_ws_brightbridge, v_p9, v_demo_user_id, 'status_changed', 'replied', 'meeting_booked', now() - interval '2 days', 'Booked Friday slot'),
    (v_ws_brightbridge, v_p10, v_demo_user_id, 'status_changed', 'new', 'closed', now() - interval '1 day', 'Not looking right now');

  -- Sample Drafts (Post + Outreach)
  insert into public.drafts (
    workspace_id, business_profile_id, content_idea_id, prospect_id,
    kind, title, body, revision, status, approved_revision, approved_by, approved_at, provider, model
  )
  values
    (
      v_ws_brightbridge, v_bp_brightbridge, v_idea_1, null,
      'post',
      'When warm leads go cold in 4 hours',
      'Most service businesses do not have a lead problem. They have a handoff problem.\n\nWhen an enquiry lands in a shared inbox at 11 AM and gets a reply at 5 PM, the buyer has already booked a call elsewhere.\n\nThree fixes we see work consistently:\n1. Assign one clear owner per inbound channel.\n2. Send a concise next-step reply within minutes.\n3. Log every follow-up date in one place.\n\nHow long does your team take to reply to a web enquiry?',
      1, 'approved', 1, v_demo_user_id, now() - interval '1 day', 'seed', 'seed-v1'
    ),
    (
      v_ws_brightbridge, v_bp_brightbridge, null, v_p1,
      'connection_note',
      null,
      'Hi Rohan, saw your update about growing the account team at SampleCraft Digital. Would love to connect and swap notes on keeping lead handoffs smooth as agencies scale.',
      1, 'draft', null, null, null, 'seed', 'seed-v1'
    ),
    (
      v_ws_brightbridge, v_bp_brightbridge, null, v_p1,
      'opening_message',
      null,
      'Thanks for connecting, Rohan. With SampleCraft Digital adding account managers, I am curious how you currently route new enquiries before they reach delivery.',
      1, 'draft', null, null, null, 'seed', 'seed-v1'
    );

  -- Follow-up Tasks (1 overdue, 2 upcoming)
  insert into public.follow_up_tasks (workspace_id, prospect_id, due_at, note)
  values
    (v_ws_brightbridge, v_p4, now() - interval '1 day', 'Send gentle follow-up 1 to Ananya'),
    (v_ws_brightbridge, v_p7, now() + interval '1 day', 'Share 3-step workflow checklist with Arjun'),
    (v_ws_brightbridge, v_p9, now() + interval '2 days', 'Prep notes for Kabir Friday walkthrough');
end $$;
