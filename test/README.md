# Regression suite

Automated end-to-end check for all 8 games, run offline through headless Chrome/Edge.

```powershell
pwsh -File test\regression.ps1
```

For each game (`wend, patches, zip, sudoku, tango, queens, crossclimb, pinpoint`) it:

1. Loads the real game page from `file://` (no server, no build).
2. Asserts the board renders.
3. Drives it to a win — repeated **Hint** for the grid/word games, or submitting
   each bank answer for **Pinpoint**.
4. Asserts the win modal appears with a solve time.
5. Exercises **Undo** (where supported) and the **🏆 Results** reopen button.
6. Asserts **zero** console / runtime errors.

Exit code `0` = all games pass, `1` = one or more failed, `2` = no browser found.
The suite copies each page into a temp dir (rewriting relative asset paths to
absolute `file:///` URLs and injecting a driver), runs it, and cleans up after
itself — nothing is left behind and the source pages are untouched.

Requires a local Chrome or Edge install; no other dependencies.
