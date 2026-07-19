# LI Puzzles — Microsoft Edge extension (offline)

A toolbar button opens a launcher; pick the Hub or any of the 8 games and it opens
full-screen in a new tab. **Runs 100% offline** — no network, no permissions, no
tracking. (Edge is Chromium-based, so this is the same MV3 extension as Chrome.)

## Install (Developer Mode — no store, no internet needed)

1. Open **`edge://extensions`** (type it in the address bar and press Enter).
2. Turn on **Developer mode** — toggle on the **left sidebar**.
3. Click **Load unpacked**.
4. Select this folder:
   `C:\claude-prj\li-puzzles\extensions\edge`
   *(the `edge` folder itself — the one containing `manifest.json`)*
5. The **🧩 LI Puzzles** icon appears in your toolbar. Click the **Extensions**
   (puzzle-piece) button and **Show in toolbar** if it's hidden.

## Use

- Click the **🧩 LI Puzzles** toolbar icon → a popup menu opens.
- Click **🏠 Open the Hub** for all games, or any single game button.
- Plays entirely offline; stats/themes/streaks are saved locally.

## Update after changing the games

```powershell
pwsh -File C:\claude-prj\li-puzzles\extensions\build.ps1
```

Then on `edge://extensions`, click **Reload** on the LI Puzzles card.

## Notes

- **Removing it:** `edge://extensions` → **Remove**.
- **Permissions:** none requested.

## Packaging for the Microsoft Edge Add-ons store (optional, requires internet)

1. Zip the **contents** of this folder so `manifest.json` is at the zip root.
2. Register at **Microsoft Partner Center** (Edge program, free), upload the zip,
   complete the listing, and submit for certification.
