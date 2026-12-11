[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$manifest = Join-Path $PSScriptRoot 'manifest.xml'
if (-not (Test-Path -LiteralPath $manifest)) { throw 'Keep manifest.xml beside this script.' }
# Same per-user XML-manifest registration used by Microsoft's
# Office-Addin-Scripts dev-settings-windows.ts registerAddIn implementation.
[xml]$xml = Get-Content -LiteralPath $manifest -Raw
$namespace = New-Object System.Xml.XmlNamespaceManager($xml.NameTable)
$namespace.AddNamespace('o', 'http://schemas.microsoft.com/office/appforoffice/1.1')
$addinId = $xml.SelectSingleNode('/o:OfficeApp/o:Id', $namespace).InnerText
if ($addinId -ne 'c640db21-aec5-4bb0-b019-a96e6abf5636') { throw 'This is not the Braille Translator manifest.' }
$registrationKey = 'HKCU:\Software\Microsoft\Office\16.0\WEF\Developer'
New-Item -Path $registrationKey -Force | Out-Null
New-ItemProperty -LiteralPath $registrationKey -Name $addinId -PropertyType String -Value (Resolve-Path -LiteralPath $manifest).Path -Force | Out-Null
Write-Host 'Braille Translator registered. Keep this folder in its current location.'
Write-Host 'Restart Word if it was open during registration.'
Write-Host 'In Word, open Home > Add-ins > More Add-ins > Developer Add-ins (wording varies by Office version), then choose Braille Translator.'
