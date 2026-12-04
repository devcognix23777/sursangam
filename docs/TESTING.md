# Testing

| Suite | Command | Covers |
|---|---|---|
| Types | `npm run typecheck` | Whole app |
| Unit | `npm test` | Recording state machine (interruptions, pause accounting, invalid transitions), audience rules, validation, query sanitising |
| Database | `npm run test:db` | 24 RLS/authorization scenarios on real Postgres (PGlite) with every migration applied |

The DB harness (`supabase/tests/harness.mjs`) recreates the Supabase pieces the schema relies on — `auth.users`, `auth.uid()` from JWT claims, `anon`/`authenticated` roles, storage tables — and runs each test inside a transaction as a specific user.

## Manual device QA (Phase 1)
- Splash → welcome → sign-up → onboarding (all 4 steps) → Home
- "Explore first" guest mode; Profile shows sign-in prompt
- Permission denial paths (deny mic/camera: app continues, status shows "Not now")
- Dynamic Type at largest size; VoiceOver/TalkBack labels on tabs, buttons, song cards
- Reduced motion: splash and skeletons stop animating
- Small (iPhone SE / 360dp) and large screens
