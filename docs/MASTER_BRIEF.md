# SurSangam — Master Brief (condensed from owner's build prompt, 2026-12-04)

**Product:** Global social karaoke, recording, live singing & creator platform (Android + iOS). Competes with Smule/StarMaker. India + international. English first; i18n architected for hi, kn, ta, te, ml, bn, mr, pa + more.
**Tagline (owner-updated 2026-12-04):** "Mile Sur Mera Tumhara" (replaces "Your Voice. Your Stage. Your World.")

## Brand
Colours: Obsidian Black #090B12, Deep Amethyst #6335A8, Electric Orchid #BD69E8, Sonic Teal #39D9C5, Rose Quartz #EF8FAF, Warm Platinum #D9D5E2, Pure White #FFFFFF.
Philosophy: premium music studio × cinematic entertainment × sophisticated social. NO generic gradients everywhere, no heavy glassmorphism, no floating circles, no glow on every button, no AI-template dashboards, no childish/excess neon.
Fonts: Sora / Inter / Manrope (open licence). Logo: 2D vector mark = musical expression + soundwave + flowing S. Simplified app icon; animated splash with dimensional lighting; no 3D logo as icon. Deliver SVG logo, app icon, splash, type system, colour tokens, component library, dark theme (+ optional light).

## Navigation
Tabs: HOME, DISCOVER, SING, STUDIO, PROFILE. Extra: Notifications, Friends, Messages, Live rooms, Challenges, Leaderboards, Settings, Premium, Creator studio.

## Onboarding/Auth
Splash, onboarding, register/login, email, Google, Apple, password recovery, profile creation, username, photo, language, music prefs, mic/camera/notification permissions (just-in-time, never unnecessary). Contacts optional + explicit consent.

## Home sections
Greeting; profile+notifications; cinematic hero; continue singing; trending karaoke; popular; recently played; recommended; regional; Bollywood; romantic; devotional; duet opportunities; popular singers; friends' performances; live rooms; weekly challenges; recommended creators. Song card: cover, title, singer, language, duration, recording modes, Sing action. Skeletons, empty states, transitions.

## Music library
Search licensed tracks; import personal audio (MP3/WAV/M4A) & video via system picker; favourites, playlists, recents, delete; metadata extraction; instrumental volume. NEVER extract/download YouTube audio/video — official embed only. Licensing metadata in backend.

## Karaoke engine (most important)
Playback, synced lyrics (word + line), instrumental vol, vocal monitoring, mic, countdown, pause/resume, timer, preview, pitch guide, tempo, lyric sync calibration. Settings: gain, vocal/music vol, echo, reverb, noise reduction, EQ, pitch correction, effects, monitoring, latency compensation. 44.1/48 kHz, interruptions, audio focus, no feedback, headphones, A/V sync, safe saving, no clipping. Effects must truly process audio — never fake. Modular native audio engine.

## Recording modes
Audio-only, video+voice, voice w/ camera off, solo, duet, live. Camera: front/rear, portrait/landscape, resolution, fps, flash, exposure, focus, timer, beauty, filters, background effects. State machine: Idle, Preparing, Recording, Paused, Finalizing, Saved, Error. Protect partial files.

## Video studio
Background replacement (real segmentation), stages/studio/romantic/nature/blur backgrounds, beauty/skin smoothing (adjustable, identity-preserving), lighting, grading, exposure/sat/contrast/brightness, vignette, framing, cinematic filters, preview, graceful fallback.

## Vocal studio
Studio/concert reverb, echo, delay, EQ, compression, NR, enhancement, pitch correction, clarity, stereo, normalisation. Presets: Studio Singer, Concert Hall, Romantic, Pop Star, Classic, Acoustic, Warm Voice, Bright Voice. Sliders. A/B compare. No placeholders claimed as working.

## Solo & duet
Async duet first (invite friend/search singer, accept/decline, part & lyric assignment, separate takes, mix, per-voice volume, preview, both approve, publish). Live duet = separate real-time module.

## Live
WebRTC, 2-person first: create room, invite, accept, cam/mic toggle, monitoring, live lyrics, song sync, connection quality, reconnection, leave/end. SFU plan for >2. Signaling server; DB realtime is NOT media transport.

## Social
Profiles (photo, cover, username, display name, bio, optional location, languages, fav music, followers/following/friends, recordings, achievements, badges). Friends: request/accept/reject/cancel/remove/block/report/search/suggest. Feed: public, friends, recommended, trending, live, challenges. Like/unlike/comment/reply/share/save/follow/report. Pagination, efficient media.

## Privacy (essential)
Audience: Public, Friends, Custom selected friends, Friends except…, Only me. Lists, exclusions, audience preview, change after publish, disable comments/sharing/downloads, delete, report. Server-side enforcement, private storage, short-lived signed URLs, no guessable URLs. Duets need both contributors' consent before public.

## Editor
Trim, split, merge, crop, rotate, resize, A/V sync, mix, volume, fades, filters, background, text, animated captions, lyrics overlay, stickers, watermark, cover, export. Text animations: typewriter, word reveal, karaoke highlight, fade, slide, pop, bounce, cinematic, glow, gradient, outline, shadow, letter spacing, rotating, animated subtitles. Timeline + preview.

## Export
Instagram Reels 9:16/1:1; YouTube Shorts 9:16 + 16:9; WhatsApp Status 9:16 compressed; Facebook Reels/Feed/Landscape; SurSangam portrait/square/landscape. Custom res/fps/bitrate/audio/video quality/cover/captions/branding/watermark. Native share sheets; no direct third-party posting without authorised integration; save to device.

## Publishing wizard
Review → audio → video → text → cover → caption → audience → comments/sharing → preview → SAVE DRAFT / PUBLISH NOW. Never auto-publish.

## Motion
Reanimated + Skia, GPU. Splash reveal, soundwave, cinematic transitions, waveform, music-reactive visuals, lyric highlight, press feedback, progress, countdown, record pulse, spotlight, subtle particles, score reveal, premium shimmer, duet sync, publish celebration. Respect reduced motion & battery.

## Premium
Free: basic karaoke/recording/limited publishing/basic edit & effects/social. Premium: advanced vocal, video filters, backgrounds, editing, exports, text animations, storage, analytics, tools. Configurable entitlement system (not hardcoded). Google Play / Apple IAP later.

## Admin (separate app)
Dashboard, users, songs, licensing, catalogue, recordings, reports, moderation, copyright complaints, live rooms, challenges, plans, subscriptions, analytics, notifications, config, audit logs. RBAC.

## Backend (Supabase)
Postgres, Auth, RLS, Realtime, private buckets, Edge Functions, migrations. Tables: profiles, user_settings, friendships, friend_requests, followers, blocks, songs, song_licenses, karaoke_tracks, user_music_files, lyrics, lyric_timestamps, recordings, recording_contributors, recording_assets, recording_audiences, audience_members, comments, comment_replies, likes, shares, saved_recordings, duet_invitations, live_rooms, live_room_participants, notifications, reports, challenges, subscriptions, entitlements, moderation_actions, audit_logs. RLS rules: own profile/drafts only; private stays private; friends-only needs accepted friendship; custom audience respects include+exclude; blocks prevent interaction; moderators/admins explicitly authorised.

## Stack
Expo + RN + TS, Expo Router, custom design system/NativeWind, Reanimated, Skia, Three.js only if needed, Supabase, WebRTC, native camera/audio/video, Git/GitHub, owner uses Antigravity IDE. Vet every library (maintained, Android+iOS, licence, dev build needed?). No Expo Go assumptions. No FFmpegKit. Replaceable VideoProcessor abstraction.

## Security, safety, analytics
Auth, validation, rate limits, private storage, signed URLs, sessions, RLS, upload validation & size limits, moderation, report, block, abuse & copyright reporting, account deletion, privacy policy/ToS, minor protection, data minimisation. Privacy-conscious event analytics (signup, song selected, recording started/completed/saved/published, friend request, duet accepted, live started, export, premium conversion); never raw mic/camera data.

## Phases (in order)
0 Audit · 1 Brand & UI foundation · 2 Music & karaoke · 3 Audio & video studio · 4 Social · 5 Duet & live · 6 Publishing & premium · 7 Admin & moderation · 8 Testing & release. Don't mark a phase complete until critical functionality tested.

## Quality bar
No broken nav, dead buttons, fake functionality, mock data shown as real users, fake effects, fake live, public storage, exposed secrets, unhandled permission failures. Demo data only in clearly flagged dev mode. Every incomplete feature gets a status + explanation. Automated tests for backend authorisation & recording workflows.

## Deliverables
Architecture doc, implementation plan, design system, schema, migrations, API docs, component library, mobile app, admin app, testing doc, .env.example, install guide, Android build guide, iOS build guide, deployment guide, security checklist, known limitations, scaling roadmap. Maintain PROJECT_STATUS.md (after every stage), TODO.md (prioritised), CHANGELOG.md. No secrets in code/Git.

## Owner's operating rules
Act autonomously; don't ask about minor technical decisions. Ask only for irreversible decisions, paid services, legal permissions, or missing business requirements.

## Hard constraint (owner, 2026-12-04): FREE TOOLS ONLY
Every library, service and tool must be free/open-source or a free tier (Expo + EAS free tier, Supabase free tier, self-hostable coturn, open fonts, MIT/Apache/BSD libs). No paid SDKs. Unavoidable store fees (Apple Developer $99/yr, Google Play $25 one-time) are flagged to the owner, never assumed.
