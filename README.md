# Prospect Studio — LinkedIn Growth Assistant

A human-in-the-loop B2B LinkedIn growth workspace built for **Auraa Media Studio** with Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL, and Google Gemini (`gemini-2.5-flash`).

> **Human-in-the-Loop Guarantee:** Prospect Studio **never** scrapes LinkedIn, auto-posts, auto-connects, or sends automated messages. AI prepares audience research criteria, post drafts, and personalized message sequences; a human reviews, edits, approves, copies, and executes every action manually on LinkedIn.

## Architecture

```text
Browser UI (Next.js App Router)
  -> Validated Server API Routes (Zod + IP/Global Rate Limiting)
  -> Supabase PostgreSQL (10 relational tables + atomic RPCs)
  -> Google Gemini (@google/genai, server-only, JSON schema + Zod validation)
```

## Database Schema

Defined in `supabase/migrations/`:
- `workspaces` & `workspace_members` — workspace container & optional multi-user membership
- `business_profiles` — active business context (Auraa Media Studio default + 5 other fictional demo businesses + custom profiles)
- `audience_strategies` & `audience_segments` — versioned strategy history & target segments
- `content_ideas` — saved post ideas linked to business profile & segment
- `prospects` — manually entered prospect records with `first_contacted_at`, `first_replied_at`, `first_meeting_booked_at`
- `drafts` — posts & outreach sequences with `revision`, `status`, `approved_revision`, `provider`, `model`
- `prospect_events` — append-only status & interaction event log
- `follow_up_tasks` — internal follow-up reminders

## Local Setup

1. **Supabase:** Create a dedicated project and run in the SQL Editor:
   - `supabase/migrations/202612220001_initial_schema.sql`
   - `supabase/migrations/202612220002_rpc_and_transitions.sql`
   - `supabase/migrations/202612220003_no_login_mode.sql`
   - `supabase/seed.sql` (seeds fictional Auraa Media Studio demo data)
2. **Environment:** Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `GEMINI_API_KEY` (server-only)
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `APP_TIMEZONE=Asia/Kolkata`
   - *(Optional)* `SUPABASE_SERVICE_ROLE_KEY`
3. **Run:**
   ```bash
   npm install
   npm run dev
   ```

## Step-by-Step Demo Walkthrough

1. **Overview (`/dashboard`)**: Inspect live KPIs, `Asia/Kolkata` daily activity chart, current stage pipeline, and follow-up reminders for **Auraa Media Studio**.
2. **Business Profile (`/business`)**: Review Auraa Media Studio's profile, switch to any of the 5 other pre-seeded fictional demo businesses, create a blank **New Custom Business**, or click **Reset Demo Data** (with confirmation) to restore a demo business.
3. **Audience Finder (`/audiences`)**: Generate 3 tailored segments with manual LinkedIn search queries and hypothesis-labeled pain points. Use the **Strategy History** selector to switch between past strategies.
4. **Content Studio (`/content`)**: Generate 5 post ideas, draft a full post (choosing length/tone), edit, approve (edits reset approval!), and copy once approved. Seeded examples and AI-generated drafts are badged separately in **Draft Library (`/drafts`)**.
5. **Outreach Assistant (`/outreach`)**: Add a fictional prospect manually (URLs are inert text references only), generate a 4-step sequence (`connection_note`, `opening_message`, `follow_up_1`, `follow_up_2`), monitor the connection-note `≤300` char guideline, and approve/copy each message independently.
6. **Prospects Pipeline (`/prospects`)**: Switch between **List** and **Kanban** views, advance stages (`New → Contacted → Replied → Meeting Booked → Closed`), log notes (backward corrections require a reason), schedule follow-ups, and reload to verify persistence.

## Deploy to Vercel

Push to GitHub and import into Vercel with the same environment variables listed above. All AI API routes set `export const maxDuration = 60` for serverless Gemini execution.

## Security & Demo Limitations

- **Public Demo Mode:** To keep evaluator onboarding friction-free, the current deployment uses no-login mode (`202612220003_no_login_mode.sql`). Active business selection is stored per browser via cookie, and API routes ignore any client-supplied `workspaceId`. For multi-tenant confidentiality with real customer data, re-enable Supabase Auth using migrations `0001` and `0002`.
- All sample prospects and metrics in the demo are explicitly **fictional**.
