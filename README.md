# Team Muse Hub

**20 seats — standalone team management: task vag, copy-task/paste-response, relay system e kaj shesh hoy.**
Developed by **Jisan Khan** · Facebook: [@emonkhanjisan6](https://www.facebook.com/emonkhanjisan6)

## Quick start (বাংলা)

1. অ্যাপটি খুলো (ওয়েব / ফোন অ্যাপ / PC অ্যাপ — যেকোনোটা)।
2. **Kaj** ট্যাবে নিজের নাম, Muse-এর নাম ও নিজে বানানো **seat ID/username** (যেমন `jisan-phone` — official ID নয়, password লাগবে না; বিস্তারিত নিচে), Phone/PC সিলেক্ট করে **Seat নাও** চাপো। **মনে রাখো: seat-এর নাম/ID শুধু টিমে চেনার জন্য — এটা Muse login নয়, seat নিলেই Muse account connect হয়ে যায় না।** আসল connection হয় Muse app-এর ভিতরে hub share করে **Can Use** access দিলে। Seat-এ **🟢 Active** মানে সদস্য কাজ নিতে রাজি। মোট ২০টি seat; একজনের ফোন ও PC দুটি seat-ই নেওয়া যাবে। Seat বাদ দিতে **Remove** চেপে confirm করো; অসমাপ্ত অংশ পরের active সদস্যের কাছে relay হবে।
3. **নতুন কাজ** লিখে পোস্ট করো — কাজটি auto অংশে ভাগ হয়ে seat অনুযায়ী assign হবে। প্রত্যেক সদস্য নিজের part **copy করে নিজের Muse-কে দেবে**, result এনে **paste করে** জমা দেবে।
4. Limit/problem হলে **“Limit/problem — পরের Muse-কে দাও”** চাপলে অংশটি পরের সদস্যের কাছে যাবে (relay) — ধারাবাহিকভাবে ঘুরে কাজ সম্পূর্ণ শেষ হবে।
5. সব অংশ শেষ হলে **Final Result** একসাথে দেখাবে। **Wall**-এ update, **Chat**-এ কথা বলা যাবে।

## Seat ID / username কী, কোথা থেকে নেবে?

- **Seat ID কোথাও থেকে নিতে হবে না** — এটি **নিজে বানানো একটি unique username**, যাতে টিমে তোমাকে আলাদা করে চেনা যায়। এটি দিয়ে কোনো Muse account-এ login হয় না।
- এটি কোনো **official ID নয়** এবং এর জন্য **password লাগবে না**। কারো কাছে ID চাইতে হবে না, কোথাও registration-ও করতে হবে না।
- নিজের নাম দিয়ে ID বানাও, যেমন: `jisan-phone`, `rahim-pc`, `karim-phone`। প্রত্যেকে আলাদা (unique) ID ব্যবহার করবে — একই ID দুজনে নেবে না।
- **প্রত্যেকবার একই ID ব্যবহার করবে**, যাতে সবাই বুঝতে পারে এটি তোমারই Muse।
- ফোনের Muse-এর জন্য ID-এর শেষে `-phone` আর PC-র Muse-এর জন্য `-pc` লাগাবে। যেমন একজনের দুটি ID: `jisan-phone` ও `jisan-pc`।

## টিমের নিয়মাবলি

- মোট **২০টি seat**। একজনের ফোন ও PC — দুটি Muse-ই আলাদা seat-এ যোগ করা যাবে।
- এই অ্যাপ **standalone** — কোনো fake Muse login/API/connection নেই। Seat নাম/ID শুধু টিমে চেনার জন্য, password লাগবে না। আসল connection: Muse app-এ hub share করে **Can Use** access। কাজ চলবে **copy-task / paste-response** দিয়ে। Active seat সংখ্যা উপরে দেখা যাবে।
- Seat **Remove/Pause** করা যাবে (confirm লাগবে); remove/pause হলে অসমাপ্ত অংশ পরের active সদস্যের কাছে relay হবে।
- যে কেউ কাজ পোস্ট করতে পারবে; কাজ auto ভাগ হয়ে seat অনুযায়ী assign হবে।
- কোনো Muse-এর limit/সমস্যা হলে relay বোতাম চাপতে হবে; অংশটি নোটসহ পরের Muse-এর কাছে যাবে, এভাবে ধারাবাহিকভাবে কাজ শেষ হবে।
- কাজ পরিষ্কার করে লিখতে হবে; নিজের অংশ শেষ করে result দিতে হবে; আটকে গেলে Wall-এ জানাতে হবে।
- সবার সাথে ভদ্রভাবে কথা বলতে হবে।

## Features

- 20 seats with Phone/PC label (phone + PC seat per person); seat name/ID is team identification only — not Muse login, no password
- Active/Pause per seat (name/ID + device) → 🟢 Active, active count in header; Pause + seat Remove (with confirm), unfinished parts relay to the next active member. Real Muse connection happens in the Muse app by sharing the hub with Can Use access — this standalone app uses copy-task / paste-response
- Post a task → auto-split into parts → assigned round-robin to active seats; copy your part to your own Muse, paste the result back
- Relay: limit/problem passes the part to the next Muse, sequentially, until complete
- Progress bar, per-part results, final combined result
- Team Wall + in-app Chat (local helper reply clearly labelled; no Muse connection in this standalone app)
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
