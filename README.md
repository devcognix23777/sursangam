<p align="center"><img src="docs/logo.svg" width="96" alt="SurSangam"/></p>
<h1 align="center">SurSangam</h1>
<p align="center"><b>Your Voice. Your Stage. Your World.</b><br/>Social karaoke, studio recording, duets and creator video for Android and iOS.</p>

---

## Status
Phase 0 (audit) ✅ · Phase 1 (brand & UI foundation) ✅ in code, pending on-device QA · Backend schema + RLS ✅ tested. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Stack
Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router · Reanimated 4 · react-native-svg · Supabase (Postgres, Auth, RLS, Storage, Edge Functions) · Zustand · Jest + PGlite.

## Quick start
```bash
npm install --legacy-peer-deps
cp .env.example .env          # add your Supabase URL + anon key
npx expo start                # UI only; native modules need a dev build:
npx expo run:android          # or: npx expo run:ios
```

## Tests
```bash
npm run typecheck   # TypeScript
npm test            # unit tests (recording state machine, privacy rules, validation)
npm run test:db     # 24 authorization tests against real Postgres (PGlite) with all migrations
```

## Layout
```
app/                 Expo Router screens: (auth) (onboarding) (tabs) + modals
src/theme            Design tokens, ThemeProvider
src/components       Component library (Button, Text, Icon set, Logo, SongCard, EmptyState…)
src/features         catalog · recording · privacy · onboarding · auth
src/lib              Supabase client (keychain sessions), auth, validation, env
src/i18n             Locale registry (en shipped; 8 Indic locales scaffolded)
supabase/            migrations, edge functions, RLS test suite
docs/                Architecture, design system, database, security, limitations, roadmap
```

## Docs
[Architecture](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Database & API](docs/DATABASE.md) · [Install & builds](docs/INSTALL.md) · [Testing](docs/TESTING.md) · [Security checklist](docs/SECURITY_CHECKLIST.md) · [Known limitations](docs/KNOWN_LIMITATIONS.md) · [Roadmap](docs/ROADMAP.md)

Copyright © 2026 SurSangam. All rights reserved.
