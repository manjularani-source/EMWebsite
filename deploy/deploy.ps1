<#
.SYNOPSIS
  Installs and looks after the ExtraMile website on the CRM's server, from this PC.

.EXAMPLE
  .\deploy\deploy.ps1 -Check             # Looks at the server's memory, disk and versions. Changes nothing.
  .\deploy\deploy.ps1 -Setup test        # Once: prepares the private test address. Asks for the root password.
  .\deploy\deploy.ps1                    # Installs the latest saved version of the website
  .\deploy\deploy.ps1 -FirstOwner        # Once: opens sign-up until you have made the owner account
  .\deploy\deploy.ps1 -ConnectCrm        # Connects the enquiry form to the CRM. Asks for the root password.
  .\deploy\deploy.ps1 -DisconnectCrm     # Switches that off again
  .\deploy\deploy.ps1 -SetupEmail        # Sets up email alerts. Asks for a Gmail app password, then the root password.
  .\deploy\deploy.ps1 -DownloadBackups   # Makes a backup and copies all of them to this PC
  .\deploy\deploy.ps1 -ListBackups       # Shows the backups on the server
  .\deploy\deploy.ps1 -Restore NAME      # Puts one of them back
  .\deploy\deploy.ps1 -Setup live        # Launch day only: prepares the public address
#>
param(
  [string]$Server = "185.176.254.85",
  [int]$Port = 22,
  [switch]$Check,
  [ValidateSet("test", "live")] [string]$Setup,
  [switch]$FirstOwner,
  [switch]$ConnectCrm,
  [switch]$DisconnectCrm,
  [switch]$SetupEmail,
  [switch]$DownloadBackups,
  [string]$BackupsTo = "D:\ExtraMileBackups\website",
  [switch]$ListBackups,
  [ValidatePattern('^website-\d{17}\.tgz$')] [string]$Restore
)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Key = Join-Path $env:USERPROFILE ".ssh\extramile-website"
$Web = "extramile-web@$Server"
$Scripts = "/opt/extramile-website/current/deploy"
$OutputEncoding = [Text.Encoding]::ASCII

function Step($text) { Write-Host "`n==> $text" -ForegroundColor Yellow }
function Assert-Ok($what) { if ($LASTEXITCODE -ne 0) { throw "$what did not work (code $LASTEXITCODE). See the lines above." } }
function Invoke-Web($command) {
  if (-not (Test-Path $Key)) { throw "The server is not set up for the website yet. Run: .\deploy\deploy.ps1 -Setup test" }
  & ssh -p $Port -i $Key -o IdentitiesOnly=yes -o BatchMode=yes -o ServerAliveInterval=30 $Web $command
}

# Sends scripts as text through one connection, so the root password is asked for once.
# $log keeps a copy of the result on this PC. Leave it out when the result shows a password.
# $secrets go through the connection only, one base64 line each, and are never saved on this PC.
function Invoke-Root([string[]]$files, $command, $log, [string[]]$secrets = @()) {
  $work = Join-Path $env:TEMP ("extramile-website-" + [Guid]::NewGuid().ToString("N"))
  New-Item -ItemType Directory $work | Out-Null
  try {
    Copy-Item $files $work -Recurse
    if (Test-Path "$Key.pub") { Copy-Item "$Key.pub" "$work\key.pub" }
    & tar -czf "$work.tgz" -C $work .
    Assert-Ok "Packing"
    $packed = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$work.tgz"))
    if ($log) { Set-Content $log (Get-Date) }
    while ($true) {
      # The server closes the connection if the password takes about two minutes, so start only when it is ready.
      Read-Host "Do NOT type the password here. Press Enter first; the next line asks for it" -AsSecureString | Out-Null
      @($packed) + $secrets |
        & ssh -p $Port -o ServerAliveInterval=30 "root@$Server" "d=`$(mktemp -d) && read -r p && echo `$p | tr -d '\r' | base64 -d | tar -xzf - -C `$d && bash `$d/$command 2>&1; code=`$?; rm -rf `$d; exit `$code" |
        ForEach-Object { Write-Host $_; if ($log) { Add-Content $log $_ } }
      if ($LASTEXITCODE -ne 255) { break }
      Write-Host "The server did not let us in, or the connection dropped. Check the password and try again (Ctrl+C stops)." -ForegroundColor Red
    }
    Assert-Ok "The server step"
  } finally {
    Remove-Item $work, "$work.tgz" -Recurse -Force -ErrorAction SilentlyContinue
  }
}

if ($Check) {
  Step "Looking at the server (type the extramile password when asked; nothing is changed)"
  & ssh -p $Port "extramile@$Server" "echo Memory:; free -m; echo; echo Disk:; df -h /; echo; echo Versions:; node -v; caddy version; echo; echo CRM:; curl -fsS http://127.0.0.1:3001/health; echo"
  Assert-Ok "The check"
  return
}

if ($Setup) {
  if ($Setup -eq "live") {
    Write-Host "This prepares the PUBLIC address, extramilepreschool.in." -ForegroundColor Red
    if ((Read-Host "Type GO LIVE to continue") -cne "GO LIVE") { Write-Host "Stopped. Nothing was changed."; return }
  }
  if (-not (Test-Path $Key)) {
    Step "Creating this PC's sign-in key for the website"
    New-Item -ItemType Directory -Force (Split-Path $Key) | Out-Null
    & ssh-keygen -q -t ed25519 -f $Key -N '""' -C "extramile-website-deploy"
    Assert-Ok "Creating the key"
  }
  Step "Preparing the server (type the root password when asked)"
  Invoke-Root @("$PSScriptRoot\common.sh", "$PSScriptRoot\server-setup.sh", "$PSScriptRoot\fallback") "server-setup.sh $Setup"
  return
}

if ($FirstOwner) {
  Step "Opening sign-up for the owner account (type the root password when asked)"
  Invoke-Root @("$PSScriptRoot\common.sh", "$PSScriptRoot\server-first-owner.sh") "server-first-owner.sh"
  return
}

if ($ConnectCrm -or $DisconnectCrm) {
  $mode = if ($ConnectCrm) { "on" } else { "off" }
  Step "Switching the CRM connection $mode (type the root password when asked)"
  Invoke-Root @("$PSScriptRoot\common.sh", "$PSScriptRoot\server-connect-crm.sh") "server-connect-crm.sh $mode" "$env:TEMP\extramile-connect-crm.log"
  return
}

if ($SetupEmail) {
  # The addresses stay in .env.local on this PC, because they are private and do not belong in Git.
  $local = @{}
  Get-Content (Join-Path $Root ".env.local") | Where-Object { $_ -match '^(ALERT_EMAIL_TO|SMTP_USER)=(.+)$' } | ForEach-Object { $local[$Matches[1]] = $Matches[2].Trim() }
  if (-not $local.ALERT_EMAIL_TO -or -not $local.SMTP_USER) { throw "Fill in ALERT_EMAIL_TO and SMTP_USER in .env.local first." }
  Step "Email alerts"
  Write-Host "Sent from: $($local.SMTP_USER)"
  Write-Host "Sent to:   $($local.ALERT_EMAIL_TO)"
  while ($true) {
    $typed = Read-Host "Gmail APP password for $($local.SMTP_USER), 16 letters (hidden)" -AsSecureString
    $pass = [Net.NetworkCredential]::new("", $typed).Password -replace '\s', ''
    if ($pass -cmatch '^[a-z]{16}$') { break }
    Write-Host "That is not an app password. It has 16 small letters and no numbers. Try again (Ctrl+C stops)." -ForegroundColor Red
  }
  $secrets = $local.ALERT_EMAIL_TO, $local.SMTP_USER, $pass | ForEach-Object { [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($_)) }
  Write-Host "Now the server." -ForegroundColor Yellow
  Invoke-Root @("$PSScriptRoot\common.sh", "$PSScriptRoot\server-email.sh") "server-email.sh" "$env:TEMP\extramile-email.log" $secrets
  return
}

if ($ListBackups) { Invoke-Web "bash $Scripts/server-restore.sh"; Assert-Ok "Listing"; return }

if ($Restore) {
  Write-Host "This replaces the website's present text and photos with $Restore." -ForegroundColor Red
  if ((Read-Host "Type RESTORE to continue") -cne "RESTORE") { Write-Host "Stopped. Nothing was changed."; return }
  Invoke-Web "bash $Scripts/server-restore.sh $Restore"
  Assert-Ok "Restoring"
  return
}

if ($DownloadBackups) {
  Step "Making a backup"
  $data = "/var/lib/extramile-website"
  Invoke-Web "node $Scripts/backup.mjs $data/website.db $data/media $data/backups 30"
  Assert-Ok "The backup"
  Step "Copying the backups to $BackupsTo"
  New-Item -ItemType Directory -Force $BackupsTo | Out-Null
  & scp -P $Port -i $Key -o IdentitiesOnly=yes -o BatchMode=yes "${Web}:$data/backups/website-*.tgz" $BackupsTo
  Assert-Ok "Copying"
  Write-Host "Done." -ForegroundColor Green
  return
}

# Install the latest saved version.
Push-Location $Root
try {
  if (& git status --porcelain) { throw "Some changes are not saved in Git. Commit them first, so what goes online is always on record." }
  $version = (& git rev-parse --short=12 HEAD).Trim()
  Step "Checking version $version"
  & npm run --silent typecheck; Assert-Ok "The type check"
  & npm test --silent; Assert-Ok "The tests"

  Step "Sending it to the server"
  $package = Join-Path $env:TEMP "extramile-website-$version.tgz"
  # Only files saved in Git, so passwords, databases and business documents can never be included.
  & git -c core.autocrlf=false archive --format=tar.gz -o $package HEAD package.json package-lock.json next.config.ts tsconfig.json src public scripts deploy
  Assert-Ok "Packing"
  Invoke-Web "mkdir -p ~/incoming/$version"
  Assert-Ok "Connecting"
  & scp -P $Port -i $Key -o IdentitiesOnly=yes -o BatchMode=yes $package "$PSScriptRoot\common.sh" "$PSScriptRoot\server-update.sh" "${Web}:incoming/$version/"
  Assert-Ok "Sending"
  Remove-Item $package

  Step "Installing"
  Invoke-Web "bash ~/incoming/$version/server-update.sh ~/incoming/$version/extramile-website-$version.tgz $version; code=`$?; rm -rf ~/incoming/$version; exit `$code"
  Assert-Ok "Installing"
  Write-Host "Done." -ForegroundColor Green
} finally {
  Pop-Location
}
