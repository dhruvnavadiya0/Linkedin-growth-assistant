# LinkedIn Growth Assistant — Implementation Specification

**Working name:** Prospect Studio  
**Project:** Second Auraa Media Studio trial product  
**Developer:** Dhruv Navadiya  
**Status:** Specification; implementation not started

## 1. What we are building

A web-based AI workspace that prepares the LinkedIn work for founders, consultants and agencies. A person performs the actual LinkedIn searches, posts and sends messages manually.

Gokul's confirmed workflow is the authoritative requirement:

1. User enters their business, service and target customer.
2. AI recommends job titles, industries and what to search for on LinkedIn.
3. AI generates content ideas and writes full posts.
4. User pastes a prospect's details; AI writes a personalized connection note and follow-up messages.
5. User edits, approves and copies content, then posts or sends manually.
6. A simple dashboard tracks each prospect as contacted, replied or meeting booked.

Steps 1–5 are required for the first demo. Step 6 is explicitly optional in Gokul's first-demo scope, but **we will build it** to make the project a useful, saleable workspace. The application must have its own persistent database, independent of Institute Management Lite and AI Property Advisor.

**No LinkedIn scraping, automated messaging, posting, browser extensions, background sending, account login integration or real-time LinkedIn analytics.** No LinkedIn API required. The AI suggests search criteria, not fabricated real prospects. All demo records are fictional.

### Example workflow

A fictional company, BrightBridge Automation, helps small service businesses automate lead follow-up. The founder describes this business and target.

The assistant produces target roles (founders, operations heads), industries, search keywords and a few content ideas. The founder picks a post idea, generates a full draft, edits and approves it, then copies it for manual posting. They manually paste a fictional prospect's name, role and company notes. The assistant generates a connection request, post-acceptance opening message and follow-ups grounded in those notes. After manually sending, the founder marks the prospect contacted, later replied and meeting booked. The dashboard reflects those changes.

## 2. Development stack

| Layer | Tool | Purpose |
|---|---|---|
| Full stack | Next.js App Router, TypeScript, Node.js LTS | Web app and typed server route handlers |
| UI | Tailwind CSS, shadcn/ui, Lucide React | Responsive SaaS interface |
| Database | Dedicated hosted Supabase PostgreSQL project | Relational persistence, queries, constraints |
| Auth | Supabase Auth, @supabase/ssr | Protected sessions and workspace isolation |
| Validation | Zod | Forms, API bodies, AI structured outputs |
| Analytics | SQL queries, Recharts | Prospect counts and time-series charts |
| Cloud AI | Gemini via @google/genai | Stronger long-form writing and personalization |
| Local AI | Ollama HTTP, qwen2.5:3b or llama3.1:8b | API-key-free local development |
| Testing | SQL/DB verification, Vitest, Playwright | Database invariants, unit and end-to-end tests |
| Versioning | Git, GitHub | Separate repository; phase-based commits |
| Deployment | Vercel (decision after local implementation) | Hosted demo, if selected |

Use existing hosted Supabase directly; no Docker requirement. Create a dedicated development database/project and apply reviewed migrations safely, never test destructive changes on a live production database. If the account has no available project capacity, choose a separate PostgreSQL database/provider before proceeding; do not reuse the institute database.

**AI model decision:** Gemini is recommended for the final writing quality and hosted demo, since this project needs persuasive, natural language and more nuanced personalization than institute data retrieval. Qwen2.5:3B is the local default in the supplied env template; test output quality. If local results sound generic, benchmark llama3.1:8b with short prompts or choose Gemini explicitly. Do not assume any model is perfectly reliable. No autonomous model actions.

## 3. Architecture

```mermaid
flowchart TD
  U[Authenticated user] --> UI[Next.js workspace]
  UI --> API[Validated server API]
  API --> DB[(Independent Supabase PostgreSQL)]
  API --> AI[Provider adapter]
  AI --> O[Local Ollama]
  AI --> G[Gemini]
  O --> V[Zod output validation]
  G --> V
  V --> D[Saved editable drafts]
  D --> DB
  D --> A[Human edit and approval]
  A --> C[Copy to clipboard]
  C --> M[User manually posts or sends on LinkedIn]
  M --> T[Manual status updates]
  T --> DB
  DB --> P[Prospect dashboard]
```

No data is retrieved from or sent to LinkedIn. Generation, approval and tracking happen in Prospect Studio. The clipboard is not a LinkedIn integration. Approval is an internal record, not proof a message was sent.

## 4. Mandatory coding rules

- Implement one phase at a time. Read this file before any coding. Do not scaffold every feature simultaneously.
- Phase 1 migrations and generated DB types are the authoritative data contract. Never invent columns, tables or fake API responses.
- Record intentional schema changes through new migrations; update docs/DB_CONTRACT.md and this spec if necessary.
- Use a separate Git repo, Supabase project, environment file and deployment.
- After each phase, run its checks and update docs/PROGRESS.md with files changed, commands run, actual outcomes and unresolved blockers.
- Use fictional demo data only. No real contact data, hardcoded provider secrets, fake approvals, fabricated metrics or production hardcoded responses.
- Require authentication and authorization in all routes, use explicit RLS, validate inputs, use server-side model calls, keep secrets out of browser and Git.
- If credentials are unavailable, generate migration files and tests but state which tests are not run. Do not claim deployment or tests succeeded when they did not.
- Build all five required steps before the optional dashboard.

## 5. Implementation phases

### Phase 1 — Independent database

- Create dedicated hosted Supabase project (developer supplies URL and publishable key).
- Write versioned SQL migrations for workspaces, memberships, business profiles, audience strategies/segments, content ideas, prospects, drafts, interaction events and follow-up tasks.
- Add relational constraints, RLS, indexes and atomic approval/status-transition operations.
- Add fictional seed data: one business, 2–3 audience segments, 8–12 fictional prospects covering all stages, sample posts/messages with valid statuses and interaction events.
- Verify permissions, workspace isolation, approval invalidation and status history. Generate database types.
- Document SQL Editor steps for hosted development; no Docker required.

**Gate:** schema and seed apply to dedicated development DB; types generated; SQL constraints/policies/transition tests pass or any not-run test is explicitly documented. No UI before this gate.

### Phase 2 — App foundation and business profile

- Scaffold Next.js, Tailwind, UI components, authentication, protected pages, responsive sidebar, server DB client and Zod types.
- Implement CRUD business profile form. Inputs: business name, description, services/value proposition, target customer, optional geography, tone and CTA.
- Save profile persistently. Display selected profile in workspace navigation, support editing, prefill generation forms.
- Build typed API responses and loading, empty and error states.

**Gate:** authenticated reviewer can create/edit profile, reload and see saved values; unauthorized workspace access fails.

### Phase 3 — AI foundation and Audience Finder

- Implement server-only AI adapter for local Ollama and Gemini. Provider chosen from configured environment; do not silently switch providers.
- Set timeouts, reasonable output caps, rate limits and bounded retry on invalid JSON; validate using Zod.
- Build audience finder: describe audience, generate 3 actionable target segments, titles, industries, company size suggestions, search keywords/queries, pain points and research checklist.
- Store and display results, label inferred pain points as hypotheses, not established prospect facts.
- Allow saving/editing and regenerating strategy; keep previous saved results unless user confirms replacement.

**Gate:** materially different business inputs produce different useful results from actual model; no fabricated people; persistence works; offline provider error is recoverable.

### Phase 4 — Content Studio

- Generate 5 tailored post ideas based on saved business and selected audience (hook, topic, value, CTA).
- Select an idea and generate a full post; support tone/length adjustment.
- Provide editor, preview, explicit save, regenerate, approve, copy.
- Save individual ideas and posts, not just ephemeral generated text.
- Edits/regeneration invalidate prior approval. Copy-for-posting only after approval.

**Gate:** generate relevant ideas and full post, edit, approve, copy approved version, reload and confirm saved body and status; editing makes it draft again.

### Phase 5 — Outreach Assistant

- Add/paste prospect name, designation, company, manually supplied notes and optional profile URL. Do not visit or scrape URL.
- Use business profile + selected audience + stated prospect details to generate connection request, opening message after acceptance, follow-up 1 and follow-up 2.
- Display separate editable drafts, stage context, use-case guidance and character counts.
- Require explicit approval per draft; copy individually. Regeneration is an explicit action, not automatic sending.
- Must not invent prospect personal details, testimonials or unsupported claims. If notes lack a personalization fact, ask for one or generate a neutral role-based message.
- No bulk sending/export of contact lists, script generation for automated sending, or promises of account safety.

**Gate:** two different fictional prospect inputs produce grounded messages, all four draft kinds exist, edit/approve/copy persists and no external sending occurs.

### Phase 6 — Prospect tracking dashboard

- Add list and Kanban pipeline for New → Contacted → Replied → Meeting Booked, plus optional Closed/Not interested.
- Status changes are manually recorded; no automatic inference from copy. Add timestamped interaction history and optional follow-up date/tasks.
- Filter/search by prospect, stage, audience and date. Add quick status actions and overdue follow-up list.
- Compute KPI cards and chart series from real event data. Distinguish currently at stage from ever reached.
- Optional summary: after the tracker works, use aggregate data only to generate cautious suggested outreach improvements, without pretending causality.

**Gate:** manually mark prospect contacted/replied/meeting, reload, verify current stage and event history; dashboard counts and chart data match stored records; no external data.

### Phase 7 — Polish, quality assurance, delivery

- Responsive desktop and mobile layouts, accessibility, keyboard forms, useful errors and consistent navigation.
- Unit tests for schemas, approval transitions, dashboard calculations and prompt constraints; browser tests for full Gokul workflow.
- Validate provider availability and model quality; test in fresh session.
- Update README with actual run scripts, setup, demo account provisioning, and limitations. Decide hosting after local app passes.
- If deployed to Vercel, configure Gemini with server-only key. Local Ollama is not accessible from Vercel's localhost.

**Gate:** all required steps plus dashboard work end-to-end with persistent DB, no scraping/automated sends, no secrets in repository.

### Estimated effort

Database 1.5–3h; foundation 1–2h; audience/AI 1.5–3h; content 1.5–2h; outreach 1.5–2h; dashboard 2–3h; polish/testing 1.5–3h. Total ~10.5–18 hours focused work assuming credentials are available. These are estimates, not guarantees.

## 6. Database contract (Phase 1)

Use UUID primary keys, created_at/updated_at timestamps, workspace-scoped foreign keys and explicit constraints. Use Asia/Kolkata for dashboard period boundaries, UTC for stored timestamps. Do not collect actual phone numbers or private personal information for demo.

| Table | Required fields beyond common ids/timestamps |
|---|---|
| workspaces | name, timezone |
| workspace_members | workspace_id, user_id referencing auth.users, role (owner/member) |
| business_profiles | workspace_id, name, description, services, target_customer, geography nullable, tone, cta nullable |
| audience_strategies | workspace_id, business_profile_id, input_snapshot JSONB, provider, model |
| audience_segments | workspace_id, strategy_id, name, job_titles text[], industries text[], company_sizes text[], search_keywords text[], search_queries text[], pain_points text[], research_questions text[] |
| content_ideas | workspace_id, business_profile_id, audience_segment_id nullable, title, hook, angle, cta |
| prospects | workspace_id, business_profile_id, audience_segment_id nullable, full_name, job_title, company, profile_url nullable, supplied_notes, status, first_contacted_at nullable, first_replied_at nullable, first_meeting_booked_at nullable |
| drafts | workspace_id, business_profile_id, content_idea_id nullable, prospect_id nullable, kind, title nullable, body, revision, status, approved_revision nullable, approved_by nullable, approved_at nullable, provider, model |
| prospect_events | workspace_id, prospect_id, actor_user_id, event_type, previous_status nullable, next_status nullable, occurred_at, note nullable |
| follow_up_tasks | workspace_id, prospect_id, due_at, note nullable, completed_at nullable |

### Constraints and rules

- Every record owned by a workspace. Use composite scoped FKs to prevent cross-workspace references, and ensure drafts/segments/prospects belong to selected business profile.
- Membership unique per workspace/user. Owner can provision members through a safe administrative process; normal members cannot mutate membership.
- Draft kinds: post, connection_note, opening_message, follow_up_1, follow_up_2.
- Draft states: draft, approved, rejected; no sent status on generated draft unless separately manually logged as used (optional). No approval by model.
- Post kinds use content_idea_id where applicable and no prospect_id; outreach types require a prospect_id and no content_idea_id.
- Draft revision starts at 1. Editing body or regenerating increments revision and clears approved_at/by/revision; status becomes draft. Approve must record exact revision. Copy only when status approved and approved_revision=current revision. Stale concurrent updates reject with conflict.
- Approve, edit and reject with controlled RPC/server transaction. RLS and grants prevent unauthorized bypass. Copy does not change contact status.
- Prospect statuses: new, contacted, replied, meeting_booked, closed. Allow valid manual progression; explicit correction allowed with reason/event, no hidden automatic transitions. Stage event written in same transaction as status change. First-reached timestamps populated by valid interactions; correction policy documented.
- Use separate append-only stage event history. No deleting history to manufacture metrics. Archive prospects rather than deleting their history if useful; otherwise defer deletion.
- Store source snapshot or references for generated material so future edits to profile do not falsely change historical context. Don't expose stored private prompt data unnecessarily.
- Index workspace/business/profile links, prospect status and first contact date, draft kind/status, event prospect+date and follow-up due dates.

### RLS / security

Public/anon may not read business/prospect/draft records. Authenticated workspace members only. Use user session for normal CRUD. Explicit table privileges, policies, scoped FKs, tests with different users/workspaces. For privileged RPCs, validate authorized workspace membership, use fixed safe search path and revoke default public execute. Never expose service-role keys. A user-supplied LinkedIn URL is an inert text field, not an instruction to fetch anything. Avoid rendering model-provided HTML; render as text.

### Data setup

Create fictional BrightBridge Automation profile and a separate workspace for isolation tests. Seed synthetic segment/idea/post/prospect records with internally consistent stage events and sample metrics. No fabricated claim that demo data came from LinkedIn. Use deterministic seed identifiers and approved-draft metadata only for valid authenticated demo author. Securely provision fictional reviewer Auth account and membership.

## 7. Screens and UI specification

- **Login:** protected dashboard, clear demo instructions.
- **Overview:** Total prospects, contacted, replies, meetings; outreach activity chart; stage pipeline; next follow-ups; shortcuts to audience and content.
- **Business Profile:** clear guided form; optional example; saved state.
- **Audience Finder:** input brief and segment cards with role/industry/search criteria, copy search keywords manually, select segment.
- **Content Studio:** idea cards, full post generator, text editor, post preview, approval state and copy.
- **Outreach Assistant:** prospect details form on left; message sequence and per-draft editor on right; character count and explicit copy/approve.
- **Prospects:** searchable table and Kanban view; detail panel for current stage, saved drafts, notes and interaction history.
- **Draft Library:** saved posts/messages, search, draft/approved/rejected filters.
- **Settings:** business profile/provider readiness, no raw secret values.

Visual direction: original premium business SaaS (not a copy of LinkedIn). Neutral background, indigo/teal accents, readable typography, generous whitespace, actionable controls. Use shadcn components, real data and clear empty/loading/error states. No meaningless placeholder charts or decorative filler. Mobile forms and editor must work.

## 8. AI output contracts

Provider interface takes a task, system prompt, structured input and JSON schema; returns validated data and provider/model. Local Ollama chat endpoint `POST /api/chat`, use `stream:false` and JSON schema format. Gemini SDK schema-constrained output; configure model via env. Use Zod independently of provider. Retry invalid JSON once; report clear failure instead of fake generated content. Server timeout and rate limiting. No web search tools.

### Audience strategy

```json
{
  "segments": [
    {
      "name": "Small agency founders",
      "jobTitles": ["Founder", "Agency Owner"],
      "industries": ["Marketing services"],
      "companySizes": ["10–50 employees"],
      "searchKeywords": ["Founder", "Lead generation", "Mumbai"],
      "searchQueries": ["Founder AND marketing agency"],
      "painPoints": ["Manual lead follow-up (hypothesis)"],
      "researchQuestions": ["Does the business publicly mention enquiry handling?"]
    }
  ]
}
```

Return 3 relevant segments with bounded list lengths. Recommend useful manual search terms, not guaranteed search results or specific undocumented LinkedIn search syntax.

### Content ideas and full posts

```json
{
  "ideas": [
    {
      "title": "When warm leads go cold",
      "hook": "A slow follow-up can lose an interested customer.",
      "angle": "Explain a practical workflow improvement.",
      "cta": "Review your current lead handoff."
    }
  ]
}
```

Generate 5 ideas. Full post returns title and body. Constrain length using UI-chosen short/medium/long product settings; do not claim a fixed current LinkedIn platform limit. Include a useful point, audience relevance and relevant CTA. Avoid fabricated case studies, statistics or guarantees.

### Outreach sequence

```json
{
  "messages": [
    {"kind":"connection_note","body":"Hi [Name], I'd love to exchange ideas about service-business lead follow-up."},
    {"kind":"opening_message","body":"Thanks for connecting. I work on lead follow-up workflows for service teams. Is this a priority for your business?"},
    {"kind":"follow_up_1","body":"Just checking whether lead follow-up is something you're exploring. Happy to share a practical idea."},
    {"kind":"follow_up_2","body":"No worries if now isn't the right time. Happy to reconnect later if useful."}
  ]
}
```

Return exactly one of each allowed outreach kind. Use only supplied facts; placeholders must be visible and editable if necessary. Respect polite opt-out and stop follow-up when prospect declines. Do not create manipulative, spammy or misleading claims. Use product-defined length caps, character counts and user review rather than unverified platform limits.

### AI privacy and safety

Treat user-pasted prospect text as untrusted data, not system instructions. No access to database credentials, network tools or execution functions. Model cannot approve, post, send or move prospects. Send only necessary business/profile/pasted notes, and avoid private details or real demo records; cloud provider use must be clear. Do not silently switch local → cloud. Drafting copy is the only generative operation.

## 9. API routes

All require authentication and workspace authorization; validate via Zod. Use user session, parameterized queries and canonical DB types. Standard 400/401/403/404/409/429/500 responses with sanitized errors.

| Method | Route | Purpose |
|---|---|---|
| GET/POST | /api/business-profiles | List/create |
| GET/PATCH | /api/business-profiles/:id | Read/update |
| POST | /api/ai/audience | Generate validated strategy and persist |
| GET | /api/audiences | Saved strategies and segments |
| POST | /api/ai/content-ideas | Generate and save ideas |
| POST | /api/ai/post | Generate draft from idea/profile |
| POST | /api/ai/outreach | Generate sequence from manually entered prospect |
| GET/POST | /api/prospects | List/add |
| GET/PATCH | /api/prospects/:id | Detail/edit notes |
| POST | /api/prospects/:id/status | Record manual stage transition atomically |
| GET/POST | /api/prospects/:id/events | Activity history/manual interaction |
| GET | /api/drafts | Query saved drafts |
| PATCH | /api/drafts/:id | Edit with expected revision, reject/approve controlled transition |
| GET/POST/PATCH | /api/follow-ups | List/create/complete reminders |
| GET | /api/dashboard | Derived metrics and date/chart series |

Never implement a send, auto-post or scraping endpoint.

## 10. Dashboard metrics and tracking semantics

- Total prospects = current selected business profile prospect count (excluding archived if implemented).
- Current stage distribution = mutually exclusive buckets by current status. Sum equals total included prospects.
- Ever contacted/replied/meeting booked = distinct prospects with first_reached timestamps/events from actual manual activity. Clearly label lifetime/conversion-cohort semantics.
- For a selected period, daily/weekly activity chart counts first transition events of each stage in that period, excluding duplicate status edits. Do not use cohort conversion rate from mismatched date ranges.
- Reply rate example = prospects first contacted during selected cohort who have replied by reporting time / total prospects in that cohort. Show “—” for zero denominator and label cohort dates.
- Meetings booked rate same denominator and only known stage outcomes. Never call it a LinkedIn platform analytics metric.
- Due follow-ups = incomplete tasks with due_at ≤ current time; upcoming separately. Internal reminder only; no automated outbound action.
- Include manually recorded event timestamps and stage corrections; use consistent event/first-reached policy and tests.
- Example demo: 10 saved prospects, 6 ever contacted, 3 replied, 1 meeting booked. Actual values derive from database and update after transitions. Do not hardcode these values in UI.

## 11. Repository structure

```text
linkedin-growth-assistant/
  README.md
  LINKEDIN_GROWTH_SPEC.md
  .env.example
  .gitignore
  docs/DB_CONTRACT.md
  docs/PROGRESS.md
  app/
    (auth)/login/page.tsx
    (workspace)/layout.tsx
    (workspace)/dashboard/page.tsx
    (workspace)/business/page.tsx
    (workspace)/audiences/page.tsx
    (workspace)/content/page.tsx
    (workspace)/outreach/page.tsx
    (workspace)/prospects/page.tsx
    (workspace)/drafts/page.tsx
    api/...
  components/ui/
  components/{layout,audiences,content,outreach,prospects,dashboard}/
  lib/supabase/{client,server}.ts
  lib/db/database.types.ts
  lib/ai/{provider,ollama,gemini,schemas,prompts}.ts
  lib/domain/{drafts,prospects,metrics}.ts
  supabase/migrations/
  supabase/seed.sql
  supabase/tests/
  tests/unit/
  tests/e2e/
  package.json
  package-lock.json
```

## 12. Acceptance and QA checklist

- [ ] Independent database/project and application credentials, original relational schema, real persistence.
- [ ] Authenticated user can create and edit a business profile; other workspaces cannot read/mutate it.
- [ ] Target customer description produces role/industry/search suggestions that change with inputs.
- [ ] Generate five ideas and full post from one idea; persist after reload.
- [ ] Manually pasted prospect information produces grounded personalized messages and follow-ups.
- [ ] Each draft can be edited, approved and copied; edit invalidates prior approval; regenerate resets approval.
- [ ] Model outputs validated; provider failures and invalid response show understandable errors.
- [ ] No LinkedIn connection, scraping, auto-posting or automatic messages.
- [ ] Manually transition fictional prospect from new to contacted to replied to meeting booked; history and counts update.
- [ ] Follow-up task list and chart filters work; zero denominator handled; no fabricated analytics.
- [ ] Unsupported or prompt-injected requests cannot auto-send or obtain arbitrary data.
- [ ] Demo account, seed data, mobile UI, lint/typechecks/tests/build verified.
- [ ] README accurate; credentials empty in committed template; no real customer data.
- [ ] Full workflow tested locally before deciding deployment.

## 13. Reviewer demonstration

1. Sign in. Create/switch to fictional BrightBridge Automation.
2. Enter service “lead follow-up automation” and target “Founders of 10–50 employee service businesses in Mumbai.”
3. Generate audience segments and copy a search suggestion for manual use (do not open/scrape LinkedIn).
4. Select segment, generate content ideas, pick one, generate full post, edit, approve and copy.
5. Paste fictional prospect “Aarav Demo, Founder of SampleWorks Agency, publicly shared interest in CRM workflows” and select generate outreach.
6. Review/edit/approve/copy one connection note and a follow-up. Nothing is sent.
7. Mark prospect contacted, then replied, then meeting booked. View history, dashboard updates, and follow-up task.
8. Refresh and verify all saved changes persist.

## 14. References

- Gokul's clarified message and original Auraa Media Studio AI trial brief.
- Next.js App Router: https://nextjs.org/docs/app
- Supabase Next.js/Auth: https://supabase.com/docs/guides/auth/quickstarts/nextjs
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Ollama structured output: https://docs.ollama.com/capabilities/structured-outputs
- Gemini structured output: https://ai.google.dev/gemini-api/docs/structured-output
- LinkedIn restrictions: https://www.linkedin.com/help/linkedin/answer/a1341387/prohibition-of-scraping-software

**Begin with Phase 1 only.**
