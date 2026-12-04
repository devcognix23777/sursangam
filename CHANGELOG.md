# Changelog

## 0.1.2 — 2026-12-04 — Design refinement pass

- Empty states redrawn as liner notes: an open staff line ending on a notation mark (rest, fermata, double bar) instead of repeated boxed cards.
- Sing tab is now a numbered set list with honest status ("In production", "Planned") replacing internal "Phase n" labels.
- Home: stacked "coming soon" cards replaced by a single ruled "Coming up" programme.
- Welcome: ghost "Explore first" button replaced by a quiet "Look around first" text link.
- Discover search gets a placeholder; offline search uses the fermata state.
- Fixed literal "\u2019" showing in Studio and Notifications copy.
- Removed developer notes (docs paths, OAuth setup) from user-facing screens.
- Auth redirect fix (c9cecf5): confirmation and reset links return to the live preview instead of localhost.

## 0.1.0 — 2026-12-04
### Added
- Expo SDK 58 + TypeScript + Expo Router app scaffold.
- SurSangam brand mark (SVG), app icon, adaptive icons, native + animated splash.
- Design tokens, theme provider, custom icon set and component library.
- Auth (email sign-up/in, password reset) with keychain-backed sessions.
- Onboarding: profile, languages, music styles, explained permission requests.
- Home, Discover, Sing, Studio, Profile, Notifications, Settings screens.
- Recording state machine with interruption handling + tests.
- Client audience-rule mirror + tests.
- Supabase migrations: 36 tables, enums, helper functions, triggers, RLS on every table, private storage buckets, entitlement config seed.
- `media-url` edge function for short-lived signed media URLs.
- 24 authorization tests on real Postgres (PGlite).
### Fixed (found by the RLS suite)
- INSERT…RETURNING on recordings blocked by STABLE visibility helper → owner short-circuit.
- Duet-invite policy couldn't read invitee settings → SECURITY DEFINER helper.
- Licensed catalogue hidden from users because licence table is admin-only → `song_is_licensed()`.

## 0.0.1 — 2026-12-04
- Phase 0 audit, project status, TODO.

## 0.1.1 — 2026-12-04
- Web preview (react-native-web) published at /preview via GitHub Pages.
- Database schema, RLS and storage applied to the live Supabase project.
