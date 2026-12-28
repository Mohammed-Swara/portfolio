# Mohammed Swara — Editable Personal Portfolio (Web + Android APK Ready)

Minimal, kinetic personal portfolio with a 3D obsidian/alabaster sphere, theme-aware orange & black particle field, and a full **Content Admin Studio (`admin.html`)** for editing every word, photo, project, job role, and social link without touching animation code.

## Features
- **Live Portfolio (`index.html`)** — High-contrast Dark & Light themes, 3D sphere + orbital gimbal rings + two-tone particles, and featured **Trendly** showcase.
- **Full Content Admin Studio (`admin.html`)** — Open `/admin.html` (or press `Shift + E` on desktop, or tap `✎ Edit` in the footer) to:
  - Upload your portrait photo & CV PDF
  - Edit Hero, About Me, and Capability columns
  - Add, reorder, feature, or edit Projects & upload project thumbnails/videos
  - Edit Experience timeline, Education, Languages, Certifications, and Contact/Social links
  - Save live immediately or click **`↓ Download config.js`** to save permanently into `js/config.js`
- **Android `.APK` Ready (Capacitor 6 + GitHub Actions)** — Every push to `main` automatically builds **`Mohammed-Swara-Portfolio.apk`** via `.github/workflows/build-apk.yml` and publishes it under **GitHub Releases (`latest-apk`)** and **Actions Artifacts** for instant Android download.

## Self-Hosting Web
Upload the repository files directly to **Vercel**, **Netlify**, **Cloudflare Pages**, **GitHub Pages**, or any static web server (no build step required for web hosting). Locally on Windows, double-click `index.html` or run `start-local-server.bat`.

## Building the Android APK Locally (Optional)
If Node.js & Android Studio SDK are installed locally:
```bash
npm install
npm run apk:init
cd android && ./gradlew assembleDebug
```
Otherwise, push to GitHub and download the compiled `Mohammed-Swara-Portfolio.apk` straight from the **Releases** sidebar.
