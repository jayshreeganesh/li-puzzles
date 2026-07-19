<#
  LI Puzzles — automated per-game regression suite
  -------------------------------------------------
  For each of the 8 games this:
    1. loads the real game page (offline, file://) in headless Chrome
    2. asserts the board renders
    3. drives it to a win  (repeated Hint, or answer-submit for Pinpoint)
    4. asserts the win modal + solve time appear
    5. exercises Undo (where supported) and the Results reopen button
    6. asserts ZERO console / runtime errors

  Usage:   pwsh -File test\regression.ps1
  Exit code 0 = all games PASS, 1 = one or more FAIL.
  No dependencies beyond a local Chrome/Edge install. Nothing is left behind.
#>
$ErrorActionPreference = 'Stop'
$root  = Split-Path -Parent $PSScriptRoot          # repo root
$games = 'wend','patches','zip','sudoku','tango','queens','crossclimb','pinpoint'

# --- locate a Chromium browser ---
$candidates = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$browser = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { Write-Error 'No Chrome/Edge found — install one to run the suite.'; exit 2 }

# --- work dir (temp; auto-cleaned) ---
$work = Join-Path $env:TEMP ('lipuz-regression-' + [guid]::NewGuid().ToString('N').Substring(0,8))
New-Item -ItemType Directory -Path $work | Out-Null

$driver = @'
<script>
(function(){
  var errs=[];
  window.addEventListener('error', function(e){ errs.push('err:'+(e.message||e.error)); });
  window.addEventListener('unhandledrejection', function(e){ errs.push('rej:'+e.reason); });
  var _ce=console.error; console.error=function(){ errs.push('console:'+Array.prototype.join.call(arguments,' ')); _ce.apply(console,arguments); };
  function shown(){ return document.querySelector('.modal-backdrop.show'); }
  function report(status, extra){
    document.title='RESULT '+status+' | '+(extra||'')+' | errs='+errs.length+(errs.length?(' :: '+errs.slice(0,3).join(' ;; ')):'');
  }
  function run(){
    try{
      var id=(window.Game&&Game.id)||'unknown';
      var board=document.getElementById('board'), clues=document.getElementById('clues');
      var rendered=board?board.children.length:(clues?clues.children.length:0);
      var hint=document.getElementById('btn-hint');
      var undoTested='n/a', undoBtn=document.getElementById('btn-undo');
      if(id!=='pinpoint' && undoBtn && !undoBtn.classList.contains('hidden')){
        hint.click();
        if(!undoBtn.disabled){ undoBtn.click(); undoTested=undoBtn.disabled?'ok':'clicked'; }
        else undoTested='empty';
        var rst=document.getElementById('btn-reset'); if(rst) rst.click();
      }
      if(id==='pinpoint'){
        var ans=window.PINPOINT||[], input=document.getElementById('guess'), gb=document.getElementById('btn-guess');
        for(var i=0;i<ans.length && !shown();i++){ input.value=ans[i].answer; gb.click(); }
      } else {
        for(var k=0;k<500 && !shown();k++){ hint.click(); }
      }
      var m=shown();
      if(!m){ return report('FAIL','id='+id+' NOT-SOLVED rendered='+rendered+' undo='+undoTested); }
      var time=(m.querySelector('.big-time')||{}).textContent||'';
      var rb=document.getElementById('btn-results');
      var resultsVis=!!(rb && !rb.classList.contains('hidden'));
      m.classList.remove('show'); if(rb) rb.click();
      var reopened=!!shown();
      var ok=rendered>0 && !!time && resultsVis && reopened && errs.length===0 && undoTested!=='clicked';
      report(ok?'PASS':'FAIL','id='+id+' rendered='+rendered+' time='+time+' resultsVis='+resultsVis+' reopen='+reopened+' undo='+undoTested);
    }catch(e){ report('FAIL','EXCEPTION '+e.message); }
  }
  if(document.readyState==='loading') window.addEventListener('DOMContentLoaded',function(){setTimeout(run,60);}); else setTimeout(run,60);
})();
</script>
'@

$rootUri = ($root -replace '\\','/')
$fail = 0
foreach ($g in $games) {
  $h = Get-Content (Join-Path $root "games\$g.html") -Raw
  $h = [regex]::Replace($h, '(href|src)="\.\./',        ('$1="file:///' + $rootUri + '/'))
  $h = [regex]::Replace($h, '(href|src)="(css/|js/|data/)', ('$1="file:///' + $rootUri + '/games/$2'))
  $h = $h -replace '</body>', ($driver + "`n</body>")
  $file = Join-Path $work "harness_$g.html"
  Set-Content -Path $file -Value $h -NoNewline -Encoding utf8

  $uri  = 'file:///' + ($file -replace '\\','/')
  $dom  = Join-Path $work "dom_$g.html"
  $err  = Join-Path $work "err_$g.txt"
  $prof = Join-Path $work "prof_$g"
  # Chrome's --dump-dom is captured reliably only via a file redirect on Windows PowerShell.
  $p = Start-Process -FilePath $browser -PassThru -NoNewWindow -Wait `
        -ArgumentList @('--headless=new','--disable-gpu','--no-first-run',"--user-data-dir=$prof",'--virtual-time-budget=8000','--dump-dom',$uri) `
        -RedirectStandardOutput $dom -RedirectStandardError $err
  if (Test-Path $dom) {
    $m = [regex]::Match((Get-Content $dom -Raw), '<title>(RESULT[^<]*)')
    $res = if ($m.Success) { $m.Groups[1].Value } else { 'RESULT FAIL | no title emitted' }
  } else { $res = 'RESULT FAIL | no DOM output' }

  if ($res -like 'RESULT PASS*') { Write-Host ("PASS  {0,-11} {1}" -f $g, ($res -replace '^RESULT PASS \| ','')) -ForegroundColor Green }
  else { Write-Host ("FAIL  {0,-11} {1}" -f $g, $res) -ForegroundColor Red; $fail++ }
}

Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
Write-Host ''
if ($fail) { Write-Host "$fail game(s) FAILED" -ForegroundColor Red; exit 1 }
Write-Host 'All 8 games PASS' -ForegroundColor Green; exit 0
