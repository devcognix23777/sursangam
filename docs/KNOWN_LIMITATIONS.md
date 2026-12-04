# Known Limitations (honest status)

- **No on-device verification yet.** The build environment has no Android/iOS devices or simulators. Code is typechecked, unit/DB-tested, and the Android JS bundle exports cleanly; visual and native behaviour must be checked on devices.
- **Catalogue is empty by design** until licences are entered. No copyrighted tracks are bundled.
- **YouTube:** only official embedded playback will ever be supported. No extraction, download or stem separation.
- **Audio effects** (reverb, pitch correction, monitoring) need a custom native module; until then they are not offered.
- **Background replacement / beauty filters** need on-device segmentation (Vision on iOS, ML Kit on Android) via a native module; graceful fallback planned for unsupported devices.
- **Video editing/export** will use AVFoundation / Media3 Transformer behind an interface (FFmpegKit is retired).
- **Live duet** requires a TURN server for reliable connectivity; P2P limits rooms to 2 until an SFU is added.
- **Google/Apple sign-in** need OAuth credentials from the owner.
- **In-app purchases** wait for Play/App Store accounts; entitlements are already configurable.
- `npm install` currently needs `--legacy-peer-deps` due to an upstream peer range in the Expo 58 ecosystem.
