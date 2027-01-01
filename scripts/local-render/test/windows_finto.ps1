# Runs avvia.ps1 on Linux: fake download and system information. Caso 'rotto' = the download arrives damaged.
param($Caso, $Dir, $Preset = '', $Disp = 'CPU')
function global:Invoke-WebRequest { param([switch]$UseBasicParsing,$Uri,$OutFile) Write-Host "    (download) $Uri"; & curl -s --noproxy '*' -o $OutFile $Uri; if ($Caso -eq 'rotto' -and $Uri -like '*.zip') { Set-Content -LiteralPath $OutFile 'xx' } }
function global:Get-CimInstance { [pscustomobject]@{FreePhysicalMemory=20000000} }
& "$Dir/motore/avvia.ps1" -SenzaPause -Dispositivo $Disp -Preset $Preset; exit $LASTEXITCODE
