[CmdletBinding()]
param([switch]$LaunchWord)
$ErrorActionPreference = 'Stop'
$manifest = Join-Path $PSScriptRoot 'manifest.xml'
if (-not (Test-Path -LiteralPath $manifest)) { throw 'Keep manifest.xml beside this script.' }
if (-not (Get-Command npx.cmd -ErrorAction SilentlyContinue)) { throw 'Install Node.js 22 or later, then run this script again.' }
& npx.cmd --yes --package=office-addin-dev-settings@4.0.1 office-addin-dev-settings register $manifest
if ($LASTEXITCODE -ne 0) { throw 'Microsoft Office add-in registration failed.' }
Write-Host 'Braille Translator registered. Keep this folder in its current location.'
if ($LaunchWord) {
  & npx.cmd --yes --package=office-addin-dev-settings@4.0.1 office-addin-dev-settings sideload $manifest desktop --app Word
  if ($LASTEXITCODE -ne 0) { throw 'Word could not open the add-in. See INSTALL.md for manual installation.' }
}
Write-Host 'In Word, open Home > Add-ins > More Add-ins > Developer Add-ins (wording varies by Office version), then choose Braille Translator.'
