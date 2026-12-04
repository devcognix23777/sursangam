# SurSangam — Project Status
_Last updated: 2026-12-04_

| Phase | Status | Verified by |
|---|---|---|
| 0 Workspace audit | ✅ Complete | docs/PHASE0_AUDIT.md |
| 1 Brand & UI foundation | 🟡 Code complete, awaiting device QA | typecheck ✅, unit tests ✅, Android JS bundle export ✅ |
| Backend schema, RLS, storage (pulled forward from Phases 4/6/7) | ✅ Complete | 24/24 RLS tests on real Postgres ✅ |
| 2 Music & karaoke | ⏳ Next | |
| 3 Audio & video studio | ⏳ | Needs native audio module |
| 4 Social network (UI) | ⏳ | Schema ready |
| 5 Duet & live | ⏳ | Needs TURN server |
| 6 Publishing & premium | ⏳ | Entitlement system in DB ✅ |
| 7 Admin & moderation (app) | ⏳ | Roles/policies in DB ✅ |
| 8 Testing & release | ⏳ | Needs devices + store accounts |

## Phase 1 — what exists
- **Brand:** SVG mark (flowing S + three-bar soundwave), app icon, Android adaptive icons (fg/bg/monochrome), native splash, animated spotlight splash (respects reduced motion).
- **Design system:** colour tokens (dark default + light), 4pt spacing, radii, Sora/Inter type scale, motion tokens; custom 20-glyph icon set.
- **Components:** Text, Button (spring press + haptic), TextField, Chip, Screen, SectionHeader, EmptyState, Skeleton, SongCard (generated covers), Logo/Wordmark.
- **Navigation:** 5 tabs with custom tab bar (Home, Discover, Sing, Studio, Profile) + Notifications, Settings.
- **Auth:** email sign-up / sign-in / password reset via Supabase; sessions stored in Keychain/Keystore; no account enumeration on reset.
- **Onboarding:** username + photo, languages, music styles, per-permission explained requests (mic, camera, notifications). Contacts never requested; READ_CONTACTS blocked in manifest.
- **Home / Discover:** real catalogue queries (licensed-only view), skeletons, empty and error states. No fake data; dev samples only with `EXPO_PUBLIC_DEV_SAMPLE_DATA=true` in dev builds and badged "DEV SAMPLE".
- **Sing / Studio:** honest mode list with phase labels (no dead buttons pretending to record).
- **Recording state machine** (idle → preparing → recording ⇄ paused → finalizing → saved / error) with interruption auto-pause and segment tracking — unit tested.

## Not yet verified
Visual QA and interaction testing on physical Android/iOS devices (no devices in the build environment). Google/Apple sign-in need OAuth client IDs.

## Update 2026-12-04 (15:55 IST)
- Web preview live on GitHub Pages: https://devcognix23777.github.io/sursangam/preview/ (export in `/preview`, root `.nojekyll`).
- Supabase project `hhmtxftuddapkdbwrbyt` (Mumbai) provisioned. Migrations 0100–0400 applied via Management API SQL; recorded in `supabase_migrations.schema_migrations`. Verified: 36 public tables, RLS on all 36, 90 policies, buckets recordings/user-music/catalogue/avatars.
- Pending: `media-url` edge function deploy (token lacks Edge Functions write), auth URL config, publishable key in app env, preview rebuild with live backend.
