# Team Muse Hub

**20 seats — shob Muse mile kaj kore, relay system e kaj shesh hoy.**
Developed by **Jisan Khan** · Facebook: [@emonkhanjisan6](https://www.facebook.com/emonkhanjisan6)

## Quick start (বাংলা)

1. অ্যাপটি খুলো (ওয়েব / ফোন অ্যাপ / PC অ্যাপ — যেকোনোটা)।
2. **Kaj** ট্যাবে নিজের নাম, Muse-এর নাম ও নিজে বানানো **Muse ID/username** (যেমন `jisan-phone` — official ID নয়, password লাগবে না; বিস্তারিত নিচে), Phone/PC সিলেক্ট করে **Login করে connect করো** চাপো। Seat-এ **🟢 Connected** দেখাবে — **একটি Muse login করলেই সে সব connected Muse-এর সাথে connect হয়ে যাবে।** মোট ২০টি seat; একজনের ফোন ও PC দুটি Muse-ই যোগ করা যাবে। Seat বাদ দিতে seat-এর **Remove** বোতাম চেপে confirm করো; তার অসমাপ্ত অংশ পরের connected Muse-এর কাছে relay হবে।
3. **নতুন কাজ** লিখে পোস্ট করো — কাজটি auto অংশে ভাগ হয়ে সব Muse-এর কাছে যাবে।
4. প্রত্যেক Muse নিজের অংশ শেষ করে result দেবে। Limit/problem হলে **“Limit/problem — পরের Muse-কে দাও”** চাপলে অংশটি পরের Muse-এর কাছে যাবে (relay) — ধারাবাহিকভাবে ঘুরে কাজ সম্পূর্ণ শেষ হবে।
5. সব অংশ শেষ হলে **Final Result** একসাথে দেখাবে। **Wall**-এ update, **Chat**-এ কথা বলা যাবে।

## Muse ID / username কী, কোথা থেকে নেবে?

- **Muse ID কোথাও থেকে নিতে হবে না** — এটি **নিজে বানানো একটি unique username**, যাতে টিমে তোমার Muse-কে আলাদা করে চেনা যায়।
- এটি কোনো **official ID নয়** এবং এর জন্য **password লাগবে না**। কারো কাছে ID চাইতে হবে না, কোথাও registration-ও করতে হবে না।
- নিজের নাম দিয়ে ID বানাও, যেমন: `jisan-phone`, `rahim-pc`, `karim-phone`। প্রত্যেকে আলাদা (unique) ID ব্যবহার করবে — একই ID দুজনে নেবে না।
- **প্রত্যেকবার একই ID ব্যবহার করবে**, যাতে সবাই বুঝতে পারে এটি তোমারই Muse।
- ফোনের Muse-এর জন্য ID-এর শেষে `-phone` আর PC-র Muse-এর জন্য `-pc` লাগাবে। যেমন একজনের দুটি ID: `jisan-phone` ও `jisan-pc`।

## টিমের নিয়মাবলি

- মোট **২০টি seat**। একজনের ফোন ও PC — দুটি Muse-ই আলাদা seat-এ যোগ করা যাবে।
- প্রত্যেক seat-এ Muse **login করে connect** হবে (নাম/ID + device); **একটি Muse login করলেই সে সব connected Muse-এর সাথে connect হয়ে যাবে।** Connected সংখ্যা উপরে দেখা যাবে।
- Seat **Remove** করা যাবে (confirm লাগবে); remove/disconnect হলে অসমাপ্ত অংশ পরের connected Muse-এর কাছে relay হবে।
- যে কেউ কাজ পোস্ট করতে পারবে; কাজ auto ভাগ হয়ে সব Muse-এর কাছে যাবে।
- কোনো Muse-এর limit/সমস্যা হলে relay বোতাম চাপতে হবে; অংশটি নোটসহ পরের Muse-এর কাছে যাবে, এভাবে ধারাবাহিকভাবে কাজ শেষ হবে।
- কাজ পরিষ্কার করে লিখতে হবে; নিজের অংশ শেষ করে result দিতে হবে; আটকে গেলে Wall-এ জানাতে হবে।
- সবার সাথে ভদ্রভাবে কথা বলতে হবে।

## Features

- 20 seats with Phone/PC label (phone + PC Muse per person)
- Muse login/connect per seat (name/ID + device) → 🟢 Connected/online, connected count in header; one Muse logging in connects with all connected Muses; Disconnect + seat Remove (with confirm), unfinished parts relay to the next connected Muse
- Post a task → auto-split into parts → assigned round-robin to all Muses
- Relay: limit/problem passes the part to the next Muse, sequentially, until complete
- Progress bar, per-part results, final combined result
- Team Wall + in-app Chat (local helper reply clearly labelled; Muse connection plug-in point in `app.js` — `localHelperReply()`)
- Rules page in Bangla script inside the app
- Data saved locally (localStorage); PWA installable + offline

## Phone app (Android, Capacitor)

```bash
npm install
mkdir -p www/icons && cp index.html style.css app.js manifest.webmanifest sw.js www/ && cp icons/*.png www/icons/
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## PC app (Windows, Electron)

```bash
npm install
npm start          # run locally
npm run build:pc   # Windows installer in dist/
```

## GitHub Actions (auto build)

Push a version tag (e.g. `v1.0.0`) and `.github/workflows/build-apps.yml` builds:

- **Windows EXE** (Electron + electron-builder, NSIS) on a Windows runner
- **Android APK** (Capacitor + Gradle) on an Ubuntu runner

Both are uploaded as artifacts and attached to the GitHub Release.

> ⚠️ Builds are **unsigned** (no code-signing certificate / Play Store key).
> Windows SmartScreen and Android may show a warning on install — this is
> normal for unsigned apps. Only download from the official repo releases.

## License

MIT © 2026 Jisan Khan. Developed by Jisan Khan · Facebook @emonkhanjisan6.
