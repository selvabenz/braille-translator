[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$manifest = Join-Path $PSScriptRoot 'manifest.xml'
if (-not (Test-Path -LiteralPath $manifest)) { throw 'Keep manifest.xml beside this script.' }
$registrationKey = 'HKCU:\Software\Microsoft\Office\16.0\WEF\Developer'
$addinId = 'c640db21-aec5-4bb0-b019-a96e6abf5636'
if (Test-Path -LiteralPath $registrationKey) {
  Remove-ItemProperty -LiteralPath $registrationKey -Name $addinId -ErrorAction SilentlyContinue
}
Write-Host 'Braille Translator development registration removed. Close its task pane and restart Word.'
