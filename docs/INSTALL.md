# Install, Build & Deploy

## Prerequisites
Node 20+ (22 tested), Git. Android: Android Studio + SDK 35, JDK 17. iOS: macOS, Xcode 16+, CocoaPods. Supabase CLI for the backend.

## 1. App
```bash
git clone https://github.com/devcognix23777/sursangam.git && cd sursangam
npm install --legacy-peer-deps
cp .env.example .env
```

## 2. Backend (free tier)
```bash
npm i -g supabase
supabase login
supabase link --project-ref <your-ref>
supabase db push                       # applies all migrations
supabase functions deploy media-url
```
Put the project URL and **anon** key in `.env`. The service-role key is only ever set as an Edge Function secret, never in the app.

Make yourself super admin once (SQL editor): `insert into user_roles (user_id, role) values ('<your auth uid>', 'super_admin');`

## 3. Run
SurSangam uses native modules (audio, camera, secure store), so use a **development build**, not Expo Go:
```bash
npx expo run:android      # device/emulator via USB
npx expo run:ios          # macOS only
```

## Android release build
```bash
npm i -g eas-cli && eas login
eas build:configure
eas build -p android --profile production   # produces .aab for Play Console
```
Local alternative: `npx expo prebuild -p android && cd android && ./gradlew bundleRelease` (configure a release keystore; never commit it).

## iOS release build
```bash
eas build -p ios --profile production        # needs Apple Developer account
eas submit -p ios
```

## Google & Apple sign-in
- Apple: enable "Sign in with Apple" for `com.sursangam.app`, add Apple provider in Supabase Auth.
- Google: create OAuth client IDs (iOS, Android, Web) and add the Google provider in Supabase Auth.

## Deployment checklist
Migrations pushed · Edge function deployed with secrets · Auth redirect `sursangam://reset-password` allowed · Storage buckets present and private · Rate limits set in Supabase Auth.
