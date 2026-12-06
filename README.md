# list-dt-site-dbk

Aplikasi web dan Android untuk daftar armada DT — SITE DBK.

## Build APK Android

Workflow GitHub Actions tersedia untuk membangun APK debug secara otomatis.

1. Buka tab **Actions** pada repository.
2. Jalankan workflow **Build Android APK**.
3. Unduh APK dari bagian **Artifacts** setelah workflow selesai.

Anda juga dapat membangun secara lokal:

```bash
npm install
mkdir -p www
cp index.html manifest.webmanifest sw.js icon-192.png icon-512.png www/
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

APK hasil debug berada di:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```
