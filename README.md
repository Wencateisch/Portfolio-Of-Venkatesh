# Portfolio of Venkatesh

A one-page portfolio for Venkatesh, a full-stack developer in Hyderabad. It is a static site with a glass interface, real project screenshots, a mobile dock, offline support and a native Android shell.

Live: https://wencateisch.github.io/Portfolio-Of-Venkatesh/

## What is here

```
index.html                 the page
assets/css/                tokens, base rules, page styles
assets/js/site.js          tilt, touch sheen, reveal, dock state, install prompt
assets/img/                real screenshots from the running projects
manifest.webmanifest       installable web app
sw.js                      offline shell
android/                   native Android WebView app (Gradle)
scripts/sync-android.mjs   copies the site into the app before a build
scripts/make-icons.ps1     regenerates the PNG icons
legacy/                    the previous carousel site, kept
```

## Run locally

```bash
python -m http.server 8080
```

Open http://localhost:8080. A server is needed for the service worker; opening `index.html` directly still shows the page.

## Deploy the site

GitHub Pages serves `main` from the repository root. Push to `main` and the site rebuilds at the URL above. The `.nojekyll` file keeps every asset path intact.

## Build the Android app

```bash
node scripts/sync-android.mjs
cd android
./gradlew assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions runs the same build on every push that touches the site or the shell. Pushing a `v*` tag attaches the APK to a GitHub release.

The app is a WebView around the same files, so the site and the app cannot drift apart. It opens project links inside GitHub Pages, sends other links to the browser, keeps the back button working and uses the device vibrator for the touch response.

## Credits

Screenshots come from the running projects: Stockify Pro, the YouTube clone and the Breaking Bad character encyclopedia. Type is Wix Madefor, served by Google Fonts.