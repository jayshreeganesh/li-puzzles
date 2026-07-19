# LI Puzzles — Chrome extension (offline)

A toolbar button opens a launcher; pick the Hub or any of the 8 games and it opens
full-screen in a new tab. **Runs 100% offline** — no network, no permissions, no
tracking.

> This same folder also works in **Microsoft Edge** and **Opera** (both are
> Chromium-based). Dedicated `edge/` and `opera/` folders exist with identical
> contents and their own READMEs, but any of them will load in any Chromium browser.

## Install (Developer Mode — no store, no internet needed)

1. Open **`chrome://extensions`** (type it in the address bar and press Enter).
2. Turn on **Developer mode** — toggle at the **top-right**.
3. Click **Load unpacked** (top-left).
4. Select this folder:
   `C:\claude-prj\li-puzzles\extensions\chrome`
   *(choose the `chrome` folder itself — the one containing `manifest.json`)*
5. The **🧩 LI Puzzles** icon appears in your toolbar. If you don't see it, click the
   puzzle-piece **Extensions** button and **pin** it.

## Use

- Click the **🧩 LI Puzzles** toolbar icon → a popup menu opens.
- Click **🏠 Open the Hub** for all games, or any single game button.
- The game opens in a new tab and plays entirely offline. Your stats, best times,
  theme, and daily streaks are saved locally by the browser.

## Update after changing the games

If you edit the puzzles/app, re-run the builder and then reload the extension:

```powershell
pwsh -File C:\claude-prj\li-puzzles\extensions\build.ps1
```

Then on `chrome://extensions`, click the **↻ reload** icon on the LI Puzzles card.

## Notes

- **Removing it:** `chrome://extensions` → **Remove** on the LI Puzzles card.
- **Why it's offline:** the whole app is bundled inside the extension (`app/`), so
  the browser loads it from local `chrome-extension://…` URLs — never the internet.
- **Permissions:** none requested. It only opens its own bundled pages in a tab.

## Packaging for the Chrome Web Store (optional, requires internet)

1. Zip the **contents** of this folder (not the folder itself) so `manifest.json`
   is at the zip root.
2. Go to the **Chrome Web Store Developer Dashboard**, pay the one-time \$5 fee,
   upload the zip, fill in listing details, and submit for review.
