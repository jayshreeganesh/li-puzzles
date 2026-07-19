# LI Puzzles — Firefox extension (offline)

A toolbar button opens a launcher; pick the Hub or any of the 8 games and it opens
full-screen in a new tab. **Runs 100% offline** — no network, no permissions, no
tracking.

This is a Manifest V3 add-on with a Gecko id (`li-puzzles@offline.games`) so Firefox
accepts it.

## Option A — Temporary install (fastest, no internet; clears on restart)

1. Open **`about:debugging`** in Firefox.
2. Click **This Firefox** (left sidebar).
3. Click **Load Temporary Add-on…**.
4. Browse to this folder and select the **`manifest.json`** file:
   `C:\claude-prj\li-puzzles\extensions\firefox\manifest.json`
5. The **🧩 LI Puzzles** icon appears in the toolbar. Click it to launch.

> Temporary add-ons are removed when Firefox restarts. Just repeat the steps to
> reload it, or use Option B for a permanent install.

## Option B — Permanent install (signed .xpi)

Firefox release/beta only run **signed** add-ons permanently. Signing is free via
Mozilla but **requires internet**:

1. Zip the **contents** of this folder (so `manifest.json` is at the zip root) and
   rename the `.zip` to **`li-puzzles.xpi`**, **or** use `web-ext`:
   ```powershell
   npm install -g web-ext
   cd C:\claude-prj\li-puzzles\extensions\firefox
   web-ext sign --api-key=<JWT_ISSUER> --api-secret=<JWT_SECRET>
   ```
   Get the API keys from **addons.mozilla.org → Developer Hub → Manage API Keys**.
2. `web-ext sign` produces a signed `.xpi`. Open **`about:addons`** → gear icon →
   **Install Add-on From File…** → pick the signed `.xpi`.

### No-signing permanent option: Firefox Developer Edition / Nightly / ESR

These builds let you disable the signing requirement:

1. Open **`about:config`**, set **`xpinstall.signatures.required`** to **`false`**.
2. Zip this folder's contents to `li-puzzles.xpi` and install via **`about:addons`
   → Install Add-on From File…**.

## Use

- Click the **🧩 LI Puzzles** toolbar icon → a popup menu opens.
- Click **🏠 Open the Hub** for all games, or any single game button.
- Plays entirely offline; stats/themes/streaks are saved locally.

## Update after changing the games

```powershell
pwsh -File C:\claude-prj\li-puzzles\extensions\build.ps1
```

Then in `about:debugging` click **Reload** on the LI Puzzles card (temporary), or
re-sign/re-install (permanent).

## Notes

- **Permissions:** none requested.
- **Publishing to addons.mozilla.org (AMO):** upload the zip at the Developer Hub;
  review + hosting are online.
