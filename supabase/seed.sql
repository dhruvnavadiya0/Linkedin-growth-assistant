-- Deterministic Fictional Seed Data for Prospect Studio
-- Default demo business: Auraa Media Studio (all prospects, segments, and activity are explicitly fictional).
-- Safe to run in Supabase SQL Editor after migrations 0001, 0002, and 0003.

do $$
declare
  v_ws_id uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  v_bp_auraa uuid := 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
  v_strategy_id uuid := 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

  v_seg_1 uuid := '10000000-0000-4000-8000-000000000001';
  v_seg_2 uuid := '10000000-0000-4000-8000-000000000002';
  v_seg_3 uuid := '10000000-0000-4000-8000-000000000003';

  v_idea_1 uuid := '20000000-0000-4000-8000-000000000001';
  v_idea_2 uuid := '20000000-0000-4000-8000-000000000002';
  v_idea_3 uuid := '20000000-0000-4000-8000-000000000003';
  v_idea_4 uuid := '20000000-0000-4000-8000-000000000004';

  v_p1 uuid := '30000000-0000-4000-8000-000000000001';
  v_p2 uuid := '30000000-0000-4000-8000-000000000002';
  v_p3 uuid := '30000000-0000-4000-8000-000000000003';
  v_p4 uuid := '30000000-0000-4000-8000-000000000004';
  v_p5 uuid := '30000000-0000-4000-8000-000000000005';
  v_p6 uuid := '30000000-0000-4000-8000-000000000006';
  v_p7 uuid := '30000000-0000-4000-8000-000000000007';
  v_p8 uuid := '30000000-0000-4000-8000-000000000008';
begin
  insert into public.workspaces (id, name, timezone)
  values (v_ws_id, 'Auraa Media Studio', 'Asia/Kolkata')
  on conflict (id) do nothing;

  insert into public.business_profiles (
    id, workspace_id, name, description, services, target_customer, geography, tone, cta
  )
  values (
    v_bp_auraa,
    v_ws_id,
    'Auraa Media Studio',
    'Auraa Media Studio (https://www.auraamediastudio.com/) is an integrated marketing and technology agency helping businesses improve brand awareness, acquire qualified leads and convert marketing opportunities into commercial outcomes. The agency brings together digital strategy, creative storytelling, software development, AI-powered automation and growth consulting to improve customer acquisition, sales processes, lead management and measurable performance. Its approach connects marketing activities with operational systems and commercial accountability. Public contact: hello@auraa.co.in | +91 98362 29179.',
    'Digital marketing strategy & management; SEO, local SEO & AI search visibility; Meta & Google advertising; social media management; LinkedIn personal branding & B2B lead generation; influencer & UGC campaigns; corporate branding, design, packaging, video, reels, CGI & photography; websites, landing pages, WordPress, Shopify, web/mobile apps, custom SaaS, CRM & dashboards; AI agents, AI calling agents, WhatsApp chatbots, lead qualification, sales follow-up & process automation; performance audits, lead leakage audits, growth ops audits & fractional CMO.',
    'Founders, CEOs, managing directors, business owners, marketing heads, sales directors and operations managers at growing companies across education and EdTech, healthcare and wellness, real estate and interiors, e-commerce and D2C, hospitality and travel, B2B SaaS and professional services. Focus on businesses that need qualified lead generation, stronger brand positioning, improved advertising performance, better sales follow-up and more efficient marketing operations.',
    'Kolkata (Head Office), Gurugram, Bengaluru, Delhi, UAE, Spain and Canada.',
    'Professional, strategic, consultative, evidence-driven',
    'Book a free growth consultation with Auraa Media Studio to identify opportunities to improve your marketing, lead generation and business processes.'
  )
  on conflict (id) do nothing;

  insert into public.audience_strategies (id, workspace_id, business_profile_id, input_snapshot, provider, model)
  values (
    v_strategy_id,
    v_ws_id,
    v_bp_auraa,
    '{"name":"Auraa Media Studio","geography":"Kolkata, Gurugram, Bengaluru, Delhi, UAE, Spain, Canada"}'::jsonb,
    'seed',
    'demo-v1'
  )
  on conflict (id) do nothing;

  insert into public.audience_segments (
    id, workspace_id, business_profile_id, strategy_id, name,
    job_titles, industries, company_sizes, search_keywords, search_queries, pain_points, research_questions
  )
  values
    (
      v_seg_1, v_ws_id, v_bp_auraa, v_strategy_id, 'EdTech & Education Founders',
      array['Founder', 'CEO', 'Head of Admissions', 'Marketing Head'],
      array['Education', 'EdTech', 'Test Prep & Upskilling'],
      array['20-150 employees'],
      array['EdTech', 'Admissions', 'Founder', 'India', 'Performance Marketing'],
      array['Founder AND EdTech India', 'Head of Admissions AND education'],
      array['High ad spend with inconsistent lead-to-enrolment follow-up (hypothesis)', 'Enquiries dropping off before counselling calls due to slow response (hypothesis)'],
      array['Do they run active enquiry landing pages across multiple courses?', 'Are they hiring admissions counsellors or digital marketers?']
    ),
    (
      v_seg_2, v_ws_id, v_bp_auraa, v_strategy_id, 'Healthcare & Wellness Directors',
      array['Managing Director', 'Clinic Director', 'Growth Head'],
      array['Healthcare', 'Diagnostics', 'Wellness & Aesthetics'],
      array['15-120 employees'],
      array['Clinic Director', 'Healthcare', 'Local SEO', 'Patient Acquisition'],
      array['Clinic Director AND wellness', 'Managing Director AND diagnostics'],
      array['Fragmented local SEO and missed after-hours appointment enquiries (hypothesis)', 'No unified tracking between Meta/Google ads and booked consultations (hypothesis)'],
      array['Do they operate across multiple branches or cities?', 'Do they offer online consultation booking with instant confirmation?']
    ),
    (
      v_seg_3, v_ws_id, v_bp_auraa, v_strategy_id, 'D2C, Real Estate & Hospitality Leaders',
      array['Co-Founder', 'Sales Director', 'Brand Head', 'Operations Manager'],
      array['E-commerce & D2C', 'Real Estate & Interiors', 'Hospitality'],
      array['20-200 employees'],
      array['D2C', 'Real Estate', 'Hospitality', 'WhatsApp Automation'],
      array['Sales Director AND real estate interiors', 'Founder AND D2C brand'],
      array['Creative fatigue slowing paid campaign efficiency (hypothesis)', 'Manual lead qualification across WhatsApp, Instagram, and web forms (hypothesis)'],
      array['Do they publish regular reels, UGC, or property showcase videos?', 'Do their landing pages connect cleanly into a CRM or WhatsApp flow?']
    )
  on conflict (id) do nothing;

  insert into public.content_ideas (id, workspace_id, business_profile_id, audience_segment_id, title, hook, angle, cta)
  values
    (v_idea_1, v_ws_id, v_bp_auraa, v_seg_1, 'Where qualified leads actually leak after the click', 'Most growth problems are not traffic problems. They are handoff problems.', 'Break down the gap between ad click, form submission, WhatsApp reply, and sales call.', 'Book a free growth consultation with Auraa Media Studio.'),
    (v_idea_2, v_ws_id, v_bp_auraa, v_seg_3, 'Connecting brand storytelling with CRM accountability', 'Great creative gets attention. Operational systems turn it into pipeline.', 'Explain how creative, landing pages, and lead qualification dashboards work together.', 'Where does your team lose visibility between marketing and sales?'),
    (v_idea_3, v_ws_id, v_bp_auraa, v_seg_2, 'AI search visibility is reshaping local discovery', 'Buyers no longer scroll ten blue links before choosing a clinic, school, or agency.', 'Outline practical SEO, local SEO, and structured content steps teams can audit now.', 'Want to compare notes on your local and AI search visibility?'),
    (v_idea_4, v_ws_id, v_bp_auraa, v_seg_3, 'Why WhatsApp speed changes enquiry quality', 'When a prospect messages after hours, silence feels like a closed door.', 'Show how consultative qualification bots route serious enquiries cleanly to human teams.', 'How fast does your team respond to evening enquiries?')
  on conflict (id) do nothing;

  insert into public.prospects (
    id, workspace_id, business_profile_id, audience_segment_id,
    full_name, job_title, company, supplied_notes,
    status, first_contacted_at, first_replied_at, first_meeting_booked_at
  )
  values
    (v_p1, v_ws_id, v_bp_auraa, v_seg_1, 'Ritwik Chatterjee (Demo)', 'Founder', 'EduSpark Academy (Fictional)', 'Recently shared thoughts on scaling admissions across Kolkata and Bengaluru cohorts.', 'new', null, null, null),
    (v_p2, v_ws_id, v_bp_auraa, v_seg_3, 'Sana Mirza (Demo)', 'Marketing Head', 'VerdeLiving Interiors (Fictional)', 'Focuses on residential interior projects in Gurugram and Delhi NCR.', 'new', null, null, null),
    (v_p3, v_ws_id, v_bp_auraa, v_seg_2, 'Dr. Pranav Kulkarni (Demo)', 'Clinic Director', 'Aurelia Wellness Clinics (Fictional)', 'Expanding preventive wellness clinics and reviewing local SEO visibility.', 'contacted', now() - interval '5 days', null, null),
    (v_p4, v_ws_id, v_bp_auraa, v_seg_3, 'Nandini Bose (Demo)', 'Co-Founder', 'LoomCraft D2C (Fictional)', 'Runs a Shopify-based home textiles brand exploring Meta ads and UGC creative.', 'contacted', now() - interval '3 days', null, null),
    (v_p5, v_ws_id, v_bp_auraa, v_seg_3, 'Karanveer Gill (Demo)', 'Sales Director', 'Horizon Estates Group (Fictional)', 'Asked about lead qualification workflows for inbound property enquiries.', 'replied', now() - interval '7 days', now() - interval '4 days', null),
    (v_p6, v_ws_id, v_bp_auraa, v_seg_3, 'Elena Navarro (Demo)', 'Managing Director', 'SolMar Boutique Hotels (Fictional)', 'Oversees direct booking strategy across hospitality properties in Spain.', 'replied', now() - interval '6 days', now() - interval '2 days', null),
    (v_p7, v_ws_id, v_bp_auraa, v_seg_1, 'Daniel Brooks (Demo)', 'CEO', 'CloudLedger Advisory (Fictional)', 'B2B professional services team in Canada exploring LinkedIn branding and B2B leads.', 'meeting_booked', now() - interval '8 days', now() - interval '5 days', now() - interval '1 day'),
    (v_p8, v_ws_id, v_bp_auraa, v_seg_1, 'Farah Al-Mansoor (Demo)', 'Operations Manager', 'Oasis Learning Hub (Fictional)', 'Evaluating options later next quarter; not prioritized right now.', 'closed', null, null, null)
  on conflict (id) do nothing;

  insert into public.prospect_events (workspace_id, prospect_id, actor_user_id, event_type, previous_status, next_status, occurred_at, note)
  values
    (v_ws_id, v_p3, null, 'status_changed', 'new', 'contacted', now() - interval '5 days', 'Sent manual connection note'),
    (v_ws_id, v_p4, null, 'status_changed', 'new', 'contacted', now() - interval '3 days', 'Sent opening message after acceptance'),
    (v_ws_id, v_p5, null, 'status_changed', 'new', 'contacted', now() - interval '7 days', 'Sent manual connection note'),
    (v_ws_id, v_p5, null, 'status_changed', 'contacted', 'replied', now() - interval '4 days', 'Replied asking for a lead leakage audit overview'),
    (v_ws_id, v_p6, null, 'status_changed', 'new', 'contacted', now() - interval '6 days', 'Sent manual connection note'),
    (v_ws_id, v_p6, null, 'status_changed', 'contacted', 'replied', now() - interval '2 days', 'Replied with interest in landing pages and WhatsApp follow-up'),
    (v_ws_id, v_p7, null, 'status_changed', 'new', 'contacted', now() - interval '8 days', 'Sent manual connection note'),
    (v_ws_id, v_p7, null, 'status_changed', 'contacted', 'replied', now() - interval '5 days', 'Replied asking for growth consultation'),
    (v_ws_id, v_p7, null, 'status_changed', 'replied', 'meeting_booked', now() - interval '1 day', 'Booked free growth consultation slot'),
    (v_ws_id, v_p8, null, 'status_changed', 'new', 'closed', now() - interval '1 day', 'Evaluating options next quarter');

  insert into public.drafts (
    workspace_id, business_profile_id, content_idea_id, prospect_id,
    kind, title, body, revision, status, approved_revision, approved_by, approved_at, provider, model
  )
  values
    (
      v_ws_id, v_bp_auraa, v_idea_1, null,
      'post', 'Where qualified leads actually leak after the click',
      'Most growth problems are not traffic problems. They are handoff problems.\n\nA prospect sees your ad, clicks through, fills out a form—and then waits hours for a reply.\n\nWhen we run growth operations audits at Auraa Media Studio, the same three gaps usually stand out:\n1. Landing pages and ads operate separately from CRM tracking.\n2. Enquiries sit across shared inboxes and chat apps without one clear owner.\n3. Follow-up stops after one missed call instead of structured, respectful touchpoints.\n\nConnecting creative, technology, and lead management makes marketing far more accountable.\n\nBook a free growth consultation with Auraa Media Studio to identify opportunities to improve your marketing, lead generation and business processes.',
      1, 'approved', 1, null, now() - interval '1 day', 'seed', 'demo-v1'
    ),
    (
      v_ws_id, v_bp_auraa, null, v_p1,
      'connection_note', null,
      'Hi Ritwik, I noticed your post on scaling admissions across Kolkata and Bengaluru. At Auraa Media Studio we work on connecting marketing, CRM follow-up, and enquiry routing for education teams. Would be glad to connect.',
      1, 'draft', null, null, null, 'seed', 'demo-v1'
    ),
    (
      v_ws_id, v_bp_auraa, null, v_p1,
      'opening_message', null,
      'Thanks for connecting, Ritwik. As EduSpark grows across cities, how is your team currently handling admissions follow-up between web forms, WhatsApp, and counsellor calls?',
      1, 'draft', null, null, null, 'seed', 'demo-v1'
    );

  insert into public.follow_up_tasks (workspace_id, prospect_id, due_at, note)
  values
    (v_ws_id, v_p3, now() - interval '1 day', 'Follow up with Dr. Pranav on local SEO audit notes'),
    (v_ws_id, v_p5, now() + interval '1 day', 'Share lead leakage checklist with Karanveer'),
    (v_ws_id, v_p7, now() + interval '2 days', 'Prepare agenda for Daniel growth consultation');
end $$;
