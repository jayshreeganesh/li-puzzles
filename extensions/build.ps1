<#
  LI Puzzles — extension builder
  ------------------------------
  Assembles a ready-to-load, fully-offline browser extension for each target by
  copying the app (games) + shared launcher assets + the right manifest into a
  self-contained folder under extensions/<browser>/.

  Targets: chrome, edge, opera (MV3, identical) · firefox (MV3 + gecko id) ·
           safari (Chrome build, to be wrapped with Xcode — see safari/README).

  Usage:   pwsh -File extensions\build.ps1
  Re-run any time you change the games or shared assets. Nothing outside
  extensions/ is touched; each <browser> folder is rebuilt from scratch.
#>
$ErrorActionPreference = 'Stop'
$ext  = $PSScriptRoot                       # ...\extensions
$root = Split-Path -Parent $ext             # repo root
$shared = Join-Path $ext '_shared'

# Files/dirs of the actual app to bundle (relative to repo root).
$appItems = @('index.html', 'css', 'js', 'games', 'data')

# Targets → which manifest source to use.
$targets = @(
  @{ name = 'chrome';  manifest = 'manifest.chrome.json'  },
  @{ name = 'edge';    manifest = 'manifest.chrome.json'  },
  @{ name = 'opera';   manifest = 'manifest.chrome.json'  },
  @{ name = 'firefox'; manifest = 'manifest.firefox.json' },
  @{ name = 'safari';  manifest = 'manifest.chrome.json'  }
)

function Copy-App($destAppDir) {
  New-Item -ItemType Directory -Force -Path $destAppDir | Out-Null
  foreach ($item in $appItems) {
    $src = Join-Path $root $item
    if (-not (Test-Path $src)) { throw "Missing app item: $src" }
    Copy-Item $src -Destination $destAppDir -Recurse -Force
  }
}

foreach ($t in $targets) {
  $dir = Join-Path $ext $t.name
  if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  # 1) shared launcher assets
  Copy-Item (Join-Path $shared 'popup.html') $dir -Force
  Copy-Item (Join-Path $shared 'popup.css')  $dir -Force
  Copy-Item (Join-Path $shared 'popup.js')   $dir -Force
  Copy-Item (Join-Path $shared 'icons')      $dir -Recurse -Force

  # 2) manifest (always written as manifest.json)
  Copy-Item (Join-Path $shared $t.manifest) (Join-Path $dir 'manifest.json') -Force

  # 3) the app itself, under app/
  Copy-App (Join-Path $dir 'app')

  # 4) count files for a quick sanity line
  $n = (Get-ChildItem $dir -Recurse -File | Measure-Object).Count
  Write-Host ("built  {0,-8} -> {1}  ({2} files)" -f $t.name, $dir, $n) -ForegroundColor Green
}

Write-Host ''
Write-Host 'Done. Load an unpacked extension from the folder for your browser:' -ForegroundColor Cyan
Write-Host '  Chrome/Edge/Opera : chrome\  edge\  opera\   (see each README.md)'
Write-Host '  Firefox           : firefox\'
Write-Host '  Safari            : safari\  (wrap with Xcode — see safari\README.md)'
