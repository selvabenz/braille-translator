[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$manifest = Join-Path $PSScriptRoot 'manifest.xml'
if (-not (Test-Path -LiteralPath $manifest)) { throw 'Keep manifest.xml beside this script.' }
& npx.cmd --yes --package=office-addin-dev-settings@4.0.1 office-addin-dev-settings unregister $manifest
if ($LASTEXITCODE -ne 0) { throw 'Microsoft Office add-in unregistration failed.' }
Write-Host 'Braille Translator development registration removed. Close its task pane and restart Word.'
