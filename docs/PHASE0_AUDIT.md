# Phase 0 — Workspace Audit (2026-12-04)

| Item | Finding |
|---|---|
| Existing source code | None. Greenfield project. |
| Logo reference | None found in workspace. New mark to be designed (Phase 1). |
| Configuration | None. |
| Dependencies | None installed. npm registry reachable (expo 58.x current). |
| Backend | No Supabase project exists or is connected. |
| Database | None. Migrations will be authored locally; applied once a Supabase project is created by the owner. |
| Environment | Linux build sandbox, Node 22, git 2.47. No Android SDK / Xcode / devices. |
| Git | Fresh repo initialised on `main`. No remote (GitHub not connected). |

## Constraints that shape the plan
1. **No device testing in this sandbox.** Code is typechecked, linted and unit-tested here. Native features (audio engine, camera, segmentation, WebRTC) must be verified on real devices via Expo development builds on the owner's machine. Nothing is marked "done" until that happens.
2. **Supabase needs the owner's account** (free tier is fine). Until then, schema + RLS are written as migrations and tested against a local Postgres if available.
3. **Licensed karaoke catalogue is a business/legal requirement**, not code. The app ships with personal-file import and an empty, admin-managed licensed catalogue.
4. **Native audio DSP** (reverb, pitch correction, real-time monitoring) needs a custom Expo native module (Swift/AVAudioEngine, Kotlin/Oboe). Planned as `modules/sursangam-audio`; UI never advertises an effect until the native processing exists.
5. **Video processing**: FFmpegKit is retired. Plan: platform-native (AVFoundation / Media3 Transformer) behind a `VideoProcessor` interface.
6. **Live duet**: WebRTC P2P via `react-native-webrtc` + Supabase-hosted signaling; TURN server needed for production (free option: self-hosted coturn).

## Decisions taken (no approval needed)
Expo SDK (latest) + TypeScript + Expo Router, custom design system (no NativeWind), Reanimated + Skia, Supabase, Zustand for client state, TanStack Query for server state, Jest + RNTL for tests, pgTAP-style SQL tests for RLS.

## Needs owner input (blocking later phases, not Phase 1)
- Supabase project (free) — Phase 4.
- GitHub repo to push to — any time.
- Licensing source for karaoke tracks — Phase 2 catalogue content.
- Apple Developer / Google Play accounts — Phase 8 release & IAP.
