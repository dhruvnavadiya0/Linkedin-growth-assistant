# Prospect Studio — LinkedIn Growth Assistant

A manual-first B2B LinkedIn positioning, content drafting, personalized outreach, and prospect tracking workspace built with Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL, and Google Gemini.

> **Important:** Prospect Studio does **not** scrape LinkedIn, automate connection requests, auto-send messages, or auto-post. All LinkedIn searches, posts, and messages are performed manually by the user after reviewing and approving drafts.

## Features

1. **Business Profile**: Persistent business description, services, target customer, tone, and CTA that ground every AI generation, plus 6 detailed multi-industry fictional quick-start examples.
2. **Audience Finder**: Generates 3 actionable target segments with job titles, industries, company sizes, manual search queries, hypothesis-labeled pain points, and research checklists.
3. **Content Studio & Draft Library**: Generates 5 post ideas, drafts full posts with length/tone controls, enforces revision-based approval (edits invalidate prior approval), and unlocks copy-to-clipboard only when approved.
4. **Outreach Assistant**: Generates a 4-step sequence (`connection_note`, `opening_message`, `follow_up_1`, `follow_up_2`) grounded strictly in manually supplied prospect notes.
5. **Prospects Pipeline & Overview Dashboard**: List and Kanban views (`New -> Contacted -> Replied -> Meeting Booked -> Closed`), append-only interaction event history, follow-up reminders, cohort metrics, and `Asia/Kolkata` daily activity charts.

## Local Setup

### 1. Database (Dedicated Hosted Supabase Project)
1. Create a new Supabase project (no Docker required).
2. Open the Supabase **SQL Editor** and run in order:
   - `supabase/migrations/202612220001_initial_schema.sql`
   - `supabase/migrations/202612220002_rpc_and_transitions.sql`
   - `supabase/migrations/202612220003_no_login_mode.sql`
   - `supabase/seed.sql` (optional fictional BrightBridge Automation demo data)

### 2. Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
# Optional server-only secret (never expose to browser or commit)
SUPABASE_SERVICE_ROLE_KEY=

# Gemini Cloud AI (Required - server-only)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

NEXT_PUBLIC_APP_NAME=Prospect Studio
APP_TIMEZONE=Asia/Kolkata
```

### 3. Install & Run

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it in **Vercel**.
2. In **Project Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `GEMINI_API_KEY` (keep server-only, never prefix with `NEXT_PUBLIC_`)
   - `GEMINI_MODEL` (`gemini-2.5-flash`)
   - `APP_TIMEZONE` (`Asia/Kolkata`)
   - *(Optional)* `SUPABASE_SERVICE_ROLE_KEY`
3. Deploy. All AI API routes set `maxDuration = 60` for serverless Gemini requests.

## Verification Commands

```bash
npm run typecheck
npm run test
npm run build
```

## Notes
- All seeded records (`BrightBridge Automation` and sample prospects) are 100% fictional.
- In no-login mode, anyone with the deployed URL can access the workspace; enable Supabase Auth before storing sensitive or production customer data.
