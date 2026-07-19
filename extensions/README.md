# LI Puzzles — Browser Extensions

Offline browser extensions that put all 8 puzzles one click away. Each extension
bundles the **entire app** locally, so it runs **100% offline** — no network, no
permissions, no tracking. A toolbar **🧩** button opens a launcher popup; pick the
Hub or any single game and it opens full-screen in a new tab.

## What's here

```
extensions/
  _shared/          source assets shared by every build:
    popup.html/.css/.js    the launcher menu
    icons/                 16 / 32 / 48 / 128 px PNG icons
    manifest.chrome.json   MV3 manifest (Chrome/Edge/Opera/Safari)
    manifest.firefox.json  MV3 manifest with Gecko id
  build.ps1         assembles each browser folder below
  chrome/   edge/   opera/   firefox/   safari/     ← ready-to-load builds
```

Each `chrome/ edge/ opera/ firefox/ safari/` folder is self-contained: it has its
own `manifest.json`, the launcher popup, icons, and a full copy of the app under
`app/`. **Open the folder's own `README.md` for exact install steps.**

## Which folder for which browser

| Browser | Folder | Install summary |
|---------|--------|-----------------|
| **Google Chrome** | `chrome/` | `chrome://extensions` → Developer mode → **Load unpacked** |
| **Microsoft Edge** | `edge/` | `edge://extensions` → Developer mode → **Load unpacked** |
| **Opera** | `opera/` | `opera:extensions` → Developer mode → **Load unpacked** |
| **Mozilla Firefox** | `firefox/` | `about:debugging` → **Load Temporary Add-on** → pick `manifest.json` |
| **Safari (macOS)** | `safari/` | Wrap with Xcode's `safari-web-extension-converter` (Mac required) |

> Chrome, Edge and Opera are all Chromium browsers and share an identical MV3
> extension — any one of those three folders will load in any of them. They're kept
> separate so each has its own tailored README and store-packaging notes.

## Quick start (Chrome, as an example)

1. `pwsh -File extensions\build.ps1` *(only needed if the folders are missing or you
   changed the games — they're pre-built and committed)*
2. Open `chrome://extensions`, turn on **Developer mode** (top-right).
3. **Load unpacked** → select `extensions\chrome`.
4. Click the **🧩 LI Puzzles** toolbar icon → pick a game. Enjoy offline!

## Rebuilding

Re-run the builder whenever you change the puzzles or shared assets:

```powershell
pwsh -File extensions\build.ps1
```

It rebuilds all five browser folders from `_shared/` + the app source, then you
reload the extension in your browser (each README says where the Reload button is).

## Offline & privacy

- The app is bundled inside the extension, loaded from local
  `chrome-extension://` / `moz-extension://` / `safari-web-extension://` URLs.
- **No host permissions, no network access, no analytics.** The manifest requests
  **zero** permissions — the popup only opens the extension's own bundled pages.
- Progress (stats, best times, streaks, theme) is saved by the browser in local
  storage, per browser profile.

## Store publishing (all require internet + an account)

| Store | Cost | Notes |
|-------|------|-------|
| Chrome Web Store | \$5 one-time | Zip `chrome/` contents, upload, review |
| Edge Add-ons | free | Partner Center, zip `edge/` contents |
| Opera Add-ons | free | addons.opera.com |
| Firefox AMO | free | Sign/upload via Developer Hub (`web-ext sign`) |
| Safari (Mac App Store) | \$99/yr Apple Dev | Sign & notarize the wrapped app in Xcode |

See each folder's README for the store-specific steps.
