$ErrorActionPreference = 'Stop'
$taskRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$checks = @()
$recordPath = Join-Path $taskRoot 'artifacts/bench-painted-art-review/helper-history.jsonl'
foreach ($line in Get-Content -LiteralPath $recordPath) {
  $record = $line | ConvertFrom-Json
  if ($record.owner -ne '01a18109-8bdd-73a2-b61a-3d2cd8f8fcb3') { throw 'Unexpected owner.' }
  $identities = @()
  foreach ($identity in @($record.process,$record.browser)) {
    $live = Get-Process -Id $identity.pid -ErrorAction SilentlyContinue
    $observed = $null
    if ($live) { $observed = $live.StartTime.ToUniversalTime().ToFileTimeUtc().ToString() }
    if ($observed -eq $identity.creationFiletime) { throw "Task helper still alive: $($identity.pid)." }
    $identities += [pscustomobject]@{pid=$identity.pid;creationFiletime=$identity.creationFiletime;observedCreation=$observed;sameLifetimeAlive=$false}
  }
  if (@(Get-NetTCPConnection -State Listen -LocalPort $record.port -ErrorAction SilentlyContinue).Count) { throw "Task port still listening: $($record.port)." }
  $checks += [pscustomobject]@{purpose=$record.purpose;started=$record.startedAt;port=$record.port;released=$true;identities=$identities}
}
$nativeReport = [pscustomobject]@{verifiedAt=(Get-Date).ToUniversalTime().ToString('o');method='Native PID plus creation-time and TCP listen checks; no process termination';runs=$checks;retainedHelpers=@();earlyFailure='Initial sandboxed Edge launch failed before lifetime publication. Playwright awaited browser exit; the enclosing server closed in finally. The task command exited. Subsequent unsandboxed runs are recorded above.'}
$nativeReport | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $taskRoot 'artifacts/bench-painted-art-review/native-cleanup-verification.json') -Encoding utf8
$publicSummary = [pscustomobject]@{nativeVerified=$true;recordedLifetimes=$checks.Count;allRecordedProcessesExited=$true;allRecordedPortsReleased=$true;retainedHelpers=0;method='Exact PID/creation checks and native TCP listener queries after supported browser/HTTP close; detailed nonsecret restart and identity records retained locally in artifacts/bench-painted-art-review';earlyFailure='One sandbox browser launch failed and exited before metadata. Review then used a bounded isolated browser outside the sandbox. One authoring preview retry corrected a missing favicon; one corrected the heading in the review-only native reference. No engine/runtime corrections or helpers remain.'}
$publicSummary | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $taskRoot 'docs/reviews/reusable-bench/art-correction/helper-verification.json') -Encoding utf8
Write-Output "Verified $($checks.Count) recorded browser/server lifetimes exited and ports released; no retained helpers."
