# Architecture

```
┌──────────── Mobile (Expo dev build) ────────────┐      ┌──────────── Supabase ────────────┐
│ Expo Router screens                              │      │ Auth (email, Google, Apple)       │
│ src/features/*   domain logic (pure, tested)     │─────▶│ Postgres + RLS (authority)        │
│ src/lib/supabase client, keychain sessions       │      │ Storage: private media buckets    │
│ Native modules (planned):                        │      │ Edge Functions: media-url (signed)│
│   sursangam-audio  AVAudioEngine / Oboe DSP      │      │ Realtime: notifications, WebRTC   │
│   VideoProcessor   AVFoundation / Media3         │      │   signaling (broadcast channels)  │
│   react-native-webrtc (live duet, P2P + TURN)    │      └───────────────────────────────────┘
└──────────────────────────────────────────────────┘
```

## Principles
1. **The server is the authority.** Every privacy rule lives in Postgres (`can_view_recording`, RLS). The client mirror (`src/features/privacy/audience.ts`) only powers the audience preview, and both are tested against the same cases.
2. **Nothing fake.** A feature is either real, or shown with its honest build status. Audio effects are only exposed once native DSP processes the signal.
3. **Pure core, thin adapters.** State machines and rules are side-effect-free TypeScript; native/IO adapters subscribe to them.
4. **Replaceable media layer.** Video processing sits behind a `VideoProcessor` interface (FFmpegKit is retired) so AVFoundation/Media3 implementations can be swapped.

## Recording pipeline (Phase 2–3)
`RecState` machine → audio adapter (expo-audio now; native module for low-latency monitoring + DSP later) → segmented files in app sandbox (crash loses ≤1 segment) → finalize/concat → draft row + private upload → publish wizard.

## Live duet (Phase 5)
Two-person P2P WebRTC. Signaling over Supabase Realtime broadcast on a per-room channel authorized by `live_room_participants`. Media never goes through the database. TURN (self-hosted coturn) needed for NAT traversal. >2 singers → SFU (LiveKit OSS or mediasoup); `max_participants` constraint is lifted then.

## Song sync for duets
Each contribution stores its offset against the backing track's sample clock; mix happens server-side or on device from the separated vocal assets (`recording_assets.kind = vocal_raw`).
