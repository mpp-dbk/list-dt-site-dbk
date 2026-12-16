# list-dt-site-dbk

Aplikasi web, Android, dan iOS untuk daftar armada DT — SITE DBK.

## Build iOS

Persyaratan: macOS dengan Xcode terpasang.

```bash
npm ci
npm run build:ios
```

Proyek Xcode tersedia di `ios/App/App.xcworkspace`. Build lokal menghasilkan aplikasi simulator di:

```text
build/ios/Build/Products/Debug-iphonesimulator/App.app
```

Workflow GitHub Actions **Build iOS App** juga membangun aplikasi simulator dan menyediakan hasilnya sebagai artifact. Untuk memasang aplikasi di iPhone atau mendistribusikannya, buka workspace di Xcode dan atur signing dengan akun Apple Developer.

## Build APK Android

Workflow GitHub Actions tersedia untuk membangun APK debug secara otomatis.

1. Buka tab **Actions** pada repository.
2. Jalankan workflow **Build Android APK**.
3. Unduh APK dari bagian **Artifacts** setelah workflow selesai.

Anda juga dapat membangun APK secara lokal:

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
