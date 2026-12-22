# Prospect Studio — LinkedIn Growth Assistant

A manual-first B2B LinkedIn positioning, content drafting, personalized outreach, and prospect tracking workspace built with Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL, and Ollama / Gemini.

> **Important:** Prospect Studio does **not** scrape LinkedIn, automate connection requests, auto-send messages, or auto-post. All LinkedIn searches, posts, and messages are performed manually by the user after reviewing and approving drafts.

## Features

1. **Business Profile**: Persistent business description, services, target customer, tone, and CTA that ground every AI generation.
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
   - `supabase/seed.sql` (adds fictional BrightBridge Automation data + demo account `demo@brightbridge.example` / `DemoPass123!`)
   - `supabase/tests/01_schema_and_rls.sql` (verifies constraints, RLS isolation, and atomic transitions inside a rolled-back transaction)

### 2. Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase URL and Publishable Key:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...

# Choose 'ollama' (local) or 'gemini' (cloud)
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b
# Or: OLLAMA_MODEL=llama3.1:8b

# If AI_PROVIDER=gemini:
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

### 3. Install & Run

```bash
npm install
npm run dev
```

### 4. Verification Commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Limitations & Hosting Notes
- Local Ollama (`http://127.0.0.1:11434`) is only reachable in local development. For a hosted Vercel deployment, set `AI_PROVIDER=gemini` with a server-only `GEMINI_API_KEY`.
- All seeded records (`BrightBridge Automation` and sample prospects) are 100% fictional.
