# LI Puzzles — Opera extension (offline)

A toolbar button opens a launcher; pick the Hub or any of the 8 games and it opens
full-screen in a new tab. **Runs 100% offline** — no network, no permissions, no
tracking. (Opera is Chromium-based, so this is the same MV3 extension as Chrome.)

## Install (Developer Mode — no store, no internet needed)

1. Open **`opera:extensions`** (type it in the address bar and press Enter).
2. Turn on **Developer mode** — toggle at the **top-right**.
3. Click **Load unpacked**.
4. Select this folder:
   `C:\claude-prj\li-puzzles\extensions\opera`
   *(the `opera` folder itself — the one containing `manifest.json`)*
5. The **🧩 LI Puzzles** icon appears near the address bar / extensions area. Pin it
   if needed.

## Use

- Click the **🧩 LI Puzzles** toolbar icon → a popup menu opens.
- Click **🏠 Open the Hub** for all games, or any single game button.
- Plays entirely offline; stats/themes/streaks are saved locally.

## Update after changing the games

```powershell
pwsh -File C:\claude-prj\li-puzzles\extensions\build.ps1
```

Then on `opera:extensions`, click **Reload** on the LI Puzzles card.

## Notes

- **Removing it:** `opera:extensions` → **Remove**.
- **Permissions:** none requested.
- Opera can also install directly from the Chrome Web Store via the *"Install Chrome
  Extensions"* Opera add-on, if you prefer the store version.

## Packaging for the Opera add-ons store (optional, requires internet)

1. Zip the **contents** of this folder so `manifest.json` is at the zip root.
2. Register at **addons.opera.com** (developer account, free), upload, and submit
   for moderation.
