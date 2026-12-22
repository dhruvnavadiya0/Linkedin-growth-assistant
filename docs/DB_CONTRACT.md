# Database Contract — Prospect Studio

**Authoritative Schema:** `supabase/migrations/202612220001_initial_schema.sql` and `supabase/migrations/202612220002_rpc_and_transitions.sql`
**TypeScript Contract:** `lib/db/database.types.ts`

## 1. Core Invariants

1. **Workspace Isolation:** Every domain table carries `workspace_id` and composite foreign keys (`(business_profile_id, workspace_id)`, `(prospect_id, workspace_id, business_profile_id)`, etc.) so cross-workspace or cross-profile references are rejected at the PostgreSQL constraint layer.
2. **Row-Level Security (RLS):**
   - `anon` has zero table privileges.
   - `authenticated` users can only read/write rows in workspaces where they appear in `workspace_members`.
   - Only `owner` role can update workspace metadata or mutate `workspace_members`.
3. **Draft Revision & Approval Invariants:**
   - `revision` starts at `1`, `status` starts at `'draft'`.
   - `update_draft_body(p_draft_id, p_expected_revision, p_title, p_body)` enforces optimistic concurrency (`40001` on mismatch), increments `revision`, sets `status = 'draft'`, and clears `approved_revision`, `approved_by`, and `approved_at`.
   - `approve_draft(p_draft_id, p_expected_revision)` sets `status = 'approved'`, `approved_revision = revision`, `approved_by = auth.uid()`, `approved_at = now()`.
   - Copy-to-clipboard in UI is permitted **only** when `status === 'approved' && approved_revision === revision`.
4. **Prospect Status & First-Reached Policy:**
   - Valid statuses: `new`, `contacted`, `replied`, `meeting_booked`, `closed`.
   - Forward progression (`new -> contacted -> replied -> meeting_booked`, or any stage `-> closed`) is allowed via `transition_prospect_status(...)`.
   - Backward transitions require `p_is_correction = true` and a non-empty `p_note` (logged as `status_corrected`).
   - `first_contacted_at`, `first_replied_at`, and `first_meeting_booked_at` are set on the first transition reaching that stage (or higher) if null, and never overwritten by subsequent transitions.
   - `prospect_events` is append-only (`UPDATE` and `DELETE` revoked from `authenticated`).

## 2. Hosted Supabase Setup (No Docker Required)

1. Create a **new, dedicated** Supabase project (do not reuse any existing project).
2. Open **SQL Editor** in the Supabase Dashboard and run in order:
   1. `supabase/migrations/202612220001_initial_schema.sql`
   2. `supabase/migrations/202612220002_rpc_and_transitions.sql`
   3. `supabase/seed.sql` (inserts fictional BrightBridge Automation data + `demo@brightbridge.example` / `DemoPass123!`)
   4. `supabase/tests/01_schema_and_rls.sql` (runs inside a rolled-back transaction and prints `PASS:` notices)
3. Copy Project URL and Publishable (anon) Key into `.env.local` (see `.env.example`).
