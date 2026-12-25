# QA Audit — Prospect Studio (LinkedIn Growth Assistant)

**Date:** 2026-12-25  
**Scope:** Full audit of database schema, API routes, AI prompts, frontend components, security boundaries, and Vercel deployment configuration.

## Findings

| # | Area | Severity | Finding | Fix Phase |
|---|---|---|---|---|
| 1 | Header / Active Business | High | Top header in earlier deployment displayed `BrightBridge Automation` (from `workspaces.name`) instead of the active business profile (`Auraa Media Studio`). | Phase 2 |
| 2 | Security / Isolation | High | `GET/POST /api/business-profiles` and `GET/PATCH /api/business-profiles/[id]` accepted a client-supplied `workspaceId` query/body param and passed it to `requireWorkspaceContext()`. | Phase 7 |
| 3 | Data Isolation | Medium | `GET /api/prospects`, `GET /api/drafts`, and `GET /api/audiences` did not default to the active `business_profile_id`, allowing mixed records if called without query params. | Phase 2 / 6 |
| 4 | Input Validation | Medium | `createProspectSchema.profileUrl` accepted arbitrary strings without blocking non-HTTP schemes like `javascript:`. | Phase 5 |
| 5 | Audience Finder UX | Medium | `components/audiences/audience-finder.tsx` persisted previous strategies in Postgres but only rendered `strategies[0]`, hiding strategy history. | Phase 3 |
| 6 | Content Studio Clarity | Low | Drafts did not visually distinguish `seed` demo examples from live `gemini` generated drafts. | Phase 4 |
| 7 | Outreach UX | Low | `connection_note` showed character count without highlighting when edited past the 300-character manual workflow guideline. | Phase 5 |
| 8 | AI Prompt Hygiene | Medium | System prompts needed consistent anti-fabrication rules forbidding invented stats, ROI claims, testimonials, case studies, and guaranteed outcomes. | Phase 3 / 4 / 5 |
| 9 | Rate Limiting | High | In no-login mode `userId` is `null`, so the original limiter key collapsed all visitors into one bucket. | Phase 7 |
| 10 | Demo Reset | Medium | No safe reset route existed for restoring a fictional demo business without risking custom user profiles. | Phase 7 |
| 11 | Metrics Safety | Low | `formatRate` should explicitly guard non-finite numbers (`NaN` / `Infinity`). | Phase 6 |
| 12 | Automated Tests | Medium | Needed broader deterministic tests covering mocked Gemini responses, provider errors, approval invalidation, workspace scoping, URL validation, and rate limits. | Phase 9 |

## Implementation Phases

1. **Phase 1:** Audit codebase & create `QA_AUDIT.md` (done).
2. **Phase 2:** Business profile single-source-of-truth & removal of hardcoded names.
3. **Phase 3:** Audience Finder strategy history selector & prompt hardening.
4. **Phase 4:** Content Studio seeded vs. AI-generated badges & approval gating.
5. **Phase 5:** Outreach Assistant safe URL validation & connection-note character guidance.
6. **Phase 6:** Prospect API scoping, validation & `formatRate` safety.
7. **Phase 7:** Remove client-supplied `workspaceId` trust, enforce IP-based AI rate limits, verify safe demo reset.
8. **Phase 8:** UX clarity, error preservation, and accessibility polish.
9. **Phase 9:** Expand deterministic Vitest suite (mocked AI, provider errors, isolation, revisions, metrics, rate limits).
10. **Phase 10:** Update `README.md`, create `FINAL_QA_REPORT.md`, run `typecheck`, `test`, and `next build`.
