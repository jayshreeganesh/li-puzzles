# LI Puzzles — Safari extension (offline)

Safari runs web extensions, but they must be **wrapped in a small macOS/iOS app**
using Apple's tools. This folder holds the same MV3 web-extension files as the
Chrome build; the steps below turn it into a Safari extension.

> **Requires a Mac** with **Xcode** installed (free from the Mac App Store).
> Windows/Linux cannot build Safari extensions — copy this `safari/` folder to a Mac
> first. The conversion tool needs Xcode's command-line tools but the resulting
> extension runs **offline**.

## Step 1 — Copy this folder to a Mac

Copy `extensions/safari/` (containing `manifest.json`, `popup.*`, `icons/`, `app/`)
to your Mac, e.g. to `~/li-puzzles-safari`.

## Step 2 — Convert to a Safari App Extension

Open **Terminal** on the Mac and run:

```bash
xcrun safari-web-extension-converter ~/li-puzzles-safari \
  --project-location ~/li-puzzles-safari-xcode \
  --app-name "LI Puzzles" \
  --bundle-identifier com.example.lipuzzles \
  --macos-only --no-open
```

- `--macos-only` targets macOS Safari (drop it to also get an iOS target).
- This generates an Xcode project at `~/li-puzzles-safari-xcode`.

## Step 3 — Build & run in Xcode

1. `open ~/li-puzzles-safari-xcode/LI\ Puzzles.xcodeproj`
2. In Xcode, select the **LI Puzzles (macOS)** scheme and click **▶ Run**.
   A small container app launches confirming the extension is installed.

## Step 4 — Enable it in Safari

1. Safari → **Settings… → Extensions**.
2. Tick **LI Puzzles** to enable it.
3. First, allow unsigned extensions: Safari → **Settings… → Advanced** → tick
   **"Show features for web developers"**, then in the new **Developer** menu choose
   **Allow Unsigned Extensions** (this reset each time Safari restarts unless you
   sign the app with an Apple Developer account).
4. The **🧩 LI Puzzles** button appears in Safari's toolbar. Click it → pick a game.

## Use

- Click the **🧩 LI Puzzles** toolbar button → popup menu.
- Choose **🏠 Open the Hub** or a single game; it opens offline in a new tab.
- Stats/themes/streaks are saved locally.

## Notes

- **Offline:** the whole app is bundled (`app/`), loaded from local
  `safari-web-extension://…` URLs — no internet at play time.
- **Permanent install / distribution (requires internet):** sign the app with an
  **Apple Developer** account (\$99/yr) in Xcode (Signing & Capabilities), then
  either notarize it for direct distribution or submit to the **Mac App Store**.
- **Re-wrap after changing the games:** re-run `build.ps1` on Windows, recopy the
  `safari/` folder to the Mac, and repeat from Step 2 (or just replace the
  `app/` folder inside the generated Xcode project's Resources and rebuild).
