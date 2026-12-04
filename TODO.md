# TODO

## P0 — owner actions (unblock next phases)
- [ ] Create a free Supabase project; run `supabase link` + `supabase db push`; put URL + anon key in `.env`
- [ ] Run the app on one Android and one iOS device (dev build) and report visual/UX issues
- [ ] Decide karaoke licensing source (catalogue stays empty until licences are recorded in `song_licenses`)

## P1 — Phase 2 (next)
- [ ] Music library: system file picker import (MP3/WAV/M4A/MP4), rights attestation, metadata, delete
- [ ] Lyrics engine: timed-word rendering, line scroll, calibration offset
- [ ] Karaoke screen: backing playback (expo-audio), mic capture 48 kHz, countdown, timer, pause/resume via state machine
- [ ] Video capture (expo-camera) front/rear, audio-only path
- [ ] Local draft storage with crash-safe segments
- [ ] Wire Google (expo-auth-session) and Apple (expo-apple-authentication) sign-in

## P2
- [ ] `modules/sursangam-audio` native module (AVAudioEngine / Oboe): monitoring, reverb, EQ, compression, pitch correction
- [ ] Social UI (profiles, friends, feed, comments) on the existing schema
- [ ] Publishing wizard + audience picker (uses `canView` preview)
- [ ] Admin web app (Next.js) on the existing role system
- [ ] Privacy policy, terms, in-app account deletion
- [ ] CI (GitHub Actions): typecheck + jest + test:db
