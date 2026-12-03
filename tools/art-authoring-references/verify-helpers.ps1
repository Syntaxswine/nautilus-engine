$ErrorActionPreference = 'Stop'
$referenceRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$checks = @()
foreach ($line in Get-Content -LiteralPath (Join-Path $referenceRoot 'artifacts/art-authoring-reference-review/helper-history.jsonl')) {
  $record = $line | ConvertFrom-Json
  if ($record.owner -ne '01a18109-8bdd-73a2-b61a-3d2cd8f8fcb3') { throw 'Unexpected helper owner.' }
  $identities = @()
  foreach ($identity in @($record.process,$record.browser)) {
    $live = Get-Process -Id $identity.pid -ErrorAction SilentlyContinue
    $creation = $null
    if ($live) { $creation = $live.StartTime.ToUniversalTime().ToFileTimeUtc().ToString() }
    if ($creation -eq $identity.creationFiletime) { throw "Task helper is still running: $($identity.pid)." }
    $identities += [pscustomobject]@{pid=$identity.pid;creationFiletime=$identity.creationFiletime;observedCreation=$creation;sameLifetimeAlive=$false}
  }
  if (@(Get-NetTCPConnection -State Listen -LocalPort $record.port -ErrorAction SilentlyContinue).Count) { throw "Task port is still listening: $($record.port)." }
  $checks += [pscustomobject]@{purpose=$record.purpose;started=$record.startedAt;port=$record.port;released=$true;identities=$identities}
}
$detail = [pscustomobject]@{verifiedAt=(Get-Date).ToUniversalTime().ToString('o');method='Exact native PID/creation-time and TCP listen checks after supported browser/HTTP close; no process termination';runs=$checks;retainedHelpers=@()}
$detailPath = Join-Path $referenceRoot 'artifacts/art-authoring-reference-review/native-cleanup-verification.json'
[IO.File]::WriteAllText($detailPath,($detail|ConvertTo-Json -Depth 8).Replace("`r`n","`n")+"`n")
$summary = [pscustomobject]@{nativeVerified=$true;recordedLifetimes=$checks.Count;allRecordedProcessLifetimesExited=$true;allRecordedPortsReleased=$true;retainedHelpers=0;method='Native exact process identity/creation and TCP checks. Nonsecret identity/restart detail remains local in artifacts/art-authoring-reference-review.';limits='Only task-owned isolated review helpers were checked. No user/app-managed browser or runtime was stopped.'}
$summaryPath = Join-Path $referenceRoot 'docs/reviews/art-authoring-references/helper-verification.json'
[IO.File]::WriteAllText($summaryPath,($summary|ConvertTo-Json -Depth 4).Replace("`r`n","`n")+"`n")
Write-Output "Verified $($checks.Count) review lifetimes exited and ports released. No retained helper."
