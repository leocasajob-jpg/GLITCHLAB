# GLITCHLAB Local Render. Lavora solo dentro la propria cartella, senza privilegi di amministratore e senza modifiche permanenti al PC.
param([ValidateSet('', 'preview', 'standard', 'cinematic')][string]$Preset = '', [string]$Dispositivo = 'HIP', [switch]$SenzaPause)
$ErrorActionPreference = 'Stop'
$Versione = '5.3.1'; $Sito = 'https://download.blender.org/release/Blender5.3'; $Nome = "blender-$Versione-windows-x64"
$Motore = Split-Path -Parent $MyInvocation.MyCommand.Path; $Radice = Split-Path -Parent $Motore
$Strumenti = Join-Path $Radice 'strumenti'; $Lavoro = Join-Path $Radice 'lavoro'; $Video = Join-Path $Radice 'VIDEO'; $Elenco = Join-Path $Strumenti 'impronte-blender.txt'
$Codice = 4; $Errore = ''; $Firmatario = ''

function Dire($t, $c = 'Gray') { Write-Host $t -ForegroundColor $c }
function Pulisci([string]$t) {
    foreach ($q in @(@($Radice, '<cartella>'), @($env:USERPROFILE, '<utente>'))) { if ($q[0]) { foreach ($z in @($q[0], $q[0].Replace('\', '\\'), $q[0].Replace('\', '/'))) { $t = [regex]::Replace($t, [regex]::Escape($z), $q[1], 'IgnoreCase') } } }
    $t = [regex]::Replace($t, '[A-Za-z]:(\\\\|\\|/)Users(\\\\|\\|/)[^\\/"<>|\r\n]+', '<utente>', 'IgnoreCase')
    foreach ($n in @($env:USERNAME, $env:COMPUTERNAME)) { if ($n -and $n.Length -ge 3) { $t = [regex]::Replace($t, '(?<![A-Za-z0-9])' + [regex]::Escape($n) + '(?![A-Za-z0-9])', '<nascosto>', 'IgnoreCase') } }
    return $t
}
function Impronta($f) { return (Get-FileHash -LiteralPath $f -Algorithm SHA256).Hash.ToLower() }

function Controlla-Motore {
    # Prima di eseguire qualsiasi cosa: FFmpeg, le sue DLL e gli script devono essere quelli del pacchetto, senza file in più.
    $l = [IO.File]::ReadAllText((Join-Path $Motore 'impronte.json')) | ConvertFrom-Json; $male = @(); $noti = @{}
    foreach ($p in $l.PSObject.Properties) { $noti[$p.Name] = 1; $f = Join-Path $Motore $p.Name; if (-not (Test-Path -LiteralPath $f) -or (Impronta $f) -ne $p.Value) { $male += $p.Name } }
    foreach ($f in @(Get-ChildItem -LiteralPath $Motore -Recurse -File -Force)) { $n = $f.FullName.Substring($Motore.Length + 1).Replace('\', '/'); if (-not $noti.ContainsKey($n) -and $n -ne 'impronte.json') { $male += "$n (in più)" } }
    if ($male.Count) { throw "File del motore mancanti, modificati o in più: $($male -join ', '). Non eseguo nulla: cancella la cartella motore ed estrai di nuovo lo ZIP." }
}

function Scarica($url, $dst) {
    $curl = "$env:SystemRoot\System32\curl.exe"
    if ($env:SystemRoot -and (Test-Path -LiteralPath $curl)) { & $curl -L --fail --retry 5 --retry-delay 3 -C - --proto '=https' --progress-bar -o $dst $url; if ($LASTEXITCODE -ne 0) { throw "Download non riuscito (codice $LASTEXITCODE): $url" } }
    else { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $dst }
}

function Firma-Buona($exe) {
    if ($env:OS -ne 'Windows_NT') { return $true }  # solo nei collaudi fuori da Windows
    $f = Get-AuthenticodeSignature -LiteralPath $exe; $script:Firmatario = if ($f.SignerCertificate) { $f.SignerCertificate.GetNameInfo('SimpleName', $false) } else { 'nessuno' }
    return "$($f.Status)" -eq 'Valid'
}

function Cerca-Prova {
    # Il Blender scaricato e verificato durante la prova della scheda video.
    $basi = @((Split-Path -Parent $Radice)); if ($env:USERPROFILE) { $basi += @("$env:USERPROFILE\Downloads", "$env:USERPROFILE\Desktop", "$env:USERPROFILE\Documents") }; if ($env:OneDrive) { $basi += "$env:OneDrive\Desktop" }
    foreach ($b in ($basi | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -Unique)) {
        foreach ($d in @(Get-ChildItem -LiteralPath $b -Directory -Filter 'strumenti' -Recurse -Depth 3 -ErrorAction SilentlyContinue)) {
            if ($d.FullName -eq $Strumenti) { continue }
            $e = Join-Path $d.FullName "b/$Nome/blender.exe"; if (Test-Path -LiteralPath $e) { return (Split-Path -Parent $e) }
        }
    }
    return $null
}

function Scarica-Blender {
    $zip = Join-Path $Strumenti "$Nome.zip"; $sha = Join-Path $Strumenti "blender-$Versione.sha256"; if (Test-Path -LiteralPath $sha) { Remove-Item -LiteralPath $sha }
    Scarica "$Sito/blender-$Versione.sha256" $sha; $riga = @(Get-Content -LiteralPath $sha | Where-Object { $_ -match ('^\s*[0-9a-fA-F]{64}\s+\*?' + [regex]::Escape("$Nome.zip") + '\s*$') }); if ($riga.Count -ne 1) { throw "Il file ufficiale delle impronte non contiene $Nome.zip" }
    $atteso = ([regex]::Match($riga[0], '[0-9a-fA-F]{64}')).Value.ToLower(); $buono = $false
    foreach ($giro in 1, 2) {
        $buono = (Test-Path -LiteralPath $zip) -and ((Impronta $zip) -eq $atteso); if ($buono) { break }
        Dire '  Scarico Blender dal sito ufficiale (circa 400 MB, riprende se interrotto)...'
        try { Scarica "$Sito/$Nome.zip" $zip } catch { if ($giro -eq 1 -and "$_" -match 'codice (22|33|36)\)' -and (Test-Path -LiteralPath $zip)) { Remove-Item -LiteralPath $zip; continue } else { throw } }
        $buono = (Impronta $zip) -eq $atteso; if ($buono) { break }; Remove-Item -LiteralPath $zip
    }
    if (-not $buono) { throw 'Blender scaricato con impronta SHA-256 sbagliata: non lo uso.' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem; $tmp = Join-Path $Strumenti 'b.tmp'; if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, $tmp); Move-Item -LiteralPath $tmp -Destination (Join-Path $Strumenti 'b'); Remove-Item -LiteralPath $zip
}

function Buono($cartella, $voci, $fonte) {
    # Legge i file e basta: Blender non viene mai avviato prima che questo controllo sia superato.
    $exe = Join-Path $cartella 'blender.exe'; if (-not (Test-Path -LiteralPath $exe)) { return $false }
    $male = [GlVerifica]::Controlla($cartella, $voci); Dire "  Blender, prima di avviarlo: $($voci.Count) file confrontati con $fonte, $($male.Count) non conformi."
    if ($male.Count) { Dire "  $(($male | Select-Object -First 3) -join ', ')" 'Yellow'; return $false }
    if (-not (Firma-Buona $exe)) { Dire '  La firma digitale di blender.exe non è valida.' 'Yellow'; return $false }
    if ($script:Firmatario) { Dire "  Firma digitale valida: $script:Firmatario." }
    return $true
}

function Svuota($d) { if (Test-Path -LiteralPath $d) { Remove-Item -LiteralPath $d -Recurse -Force } }

function Prepara-Blender {
    $b = Join-Path $Strumenti 'b'; $cartella = Join-Path $b $Nome; $exe = Join-Path $cartella 'blender.exe'; $tmp = Join-Path $Strumenti 'b.tmp'
    $voci = [GlVerifica]::Leggi($Elenco)
    if ($voci) { if (Buono $cartella $voci 'le impronte SHA-256 salvate') { return $exe }; Dire '  Questa copia di Blender non è integra: la sostituisco.' 'Yellow'; Svuota $b }
    if (Test-Path -LiteralPath $Elenco) { Remove-Item -LiteralPath $Elenco }
    Dire '  Prima verifica: leggo dal sito ufficiale di Blender l''elenco dei suoi file...'
    try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $voci = [GlVerifica]::Indice("$Sito/$Nome.zip", $Nome) }
    catch { $x = $_.Exception; while ($x.InnerException) { $x = $x.InnerException }; throw "Non posso verificare Blender, quindi non lo avvio. La prima verifica ha bisogno di internet e del sito download.blender.org. Controlla la connessione e fai di nuovo doppio clic. Dettaglio: $($x.Message)" }
    $fonte = 'l''elenco ufficiale'; $ok = $false
    if (Test-Path -LiteralPath $cartella) { $ok = Buono $cartella $voci $fonte }
    if (-not $ok) {
        Svuota $b; Svuota $tmp; $prova = Cerca-Prova
        if ($prova) { Dire '  Riuso il Blender della prova: ne copio qui solo i file ufficiali.'; [GlVerifica]::Copia($prova, (Join-Path $tmp $Nome), $voci); $ok = Buono (Join-Path $tmp $Nome) $voci $fonte; if ($ok) { Move-Item -LiteralPath $tmp -Destination $b } else { Dire '  La copia della prova non è integra: non la uso.' 'Yellow'; Svuota $tmp } }
    }
    if (-not $ok) { Scarica-Blender; $ok = Buono $cartella $voci $fonte }
    if (-not $ok) { Svuota $b; throw 'Il Blender scaricato non supera la verifica: non lo avvio. Riprova più tardi e, se succede ancora, mandami DA-INVIARE.txt.' }
    [GlVerifica]::Scrivi($Elenco, $voci); return $exe
}

$vecchie = @{}; foreach ($v in 'TEMP', 'TMP', 'BLENDER_USER_RESOURCES', 'PYTHONPATH', 'PYTHONHOME') { $vecchie[$v] = [Environment]::GetEnvironmentVariable($v) }
$unico = New-Object Threading.Mutex $false, 'GLITCHLAB-Local-Render'; $mio = $false
try {
    try { $mio = $unico.WaitOne(0) } catch [Threading.AbandonedMutexException] { $mio = $true }
    if (-not $mio) { throw 'GLITCHLAB Local Render è già aperto in un''altra finestra.' }
    try { [Console]::OutputEncoding = New-Object Text.UTF8Encoding $false } catch { }
    Dire ''; Dire '  GLITCHLAB LOCAL RENDER' 'Cyan'; Dire '  Puoi chiudere questa finestra quando vuoi: al prossimo doppio clic riprende da dove era rimasto.'; Dire ''
    if ($Radice.Length -gt 100) { throw 'Il percorso della cartella è troppo lungo: spostala per esempio in C:\GLITCHLAB e riavvia.' }
    if ($Radice -match 'OneDrive' -and -not $SenzaPause) { Dire '  La cartella è dentro OneDrive: verrebbero sincronizzati molti GB. Meglio spostarla in Download.' 'Yellow'; [void](Read-Host '  Premi INVIO per continuare comunque, oppure chiudi la finestra') }
    foreach ($d in $Strumenti, $Lavoro, $Video) { if (-not (Test-Path -LiteralPath $d)) { [void](New-Item -ItemType Directory -Path $d) } }
    Dire '1/2  Controllo gli strumenti' 'Cyan'; Controlla-Motore
    Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path $Motore 'Verifica.cs'))) -IgnoreWarnings
    $env:TEMP = $Lavoro; $env:TMP = $Lavoro; $env:BLENDER_USER_RESOURCES = Join-Path $Lavoro 'profilo'; $env:PYTHONPATH = $null; $env:PYTHONHOME = $null
    $exe = Prepara-Blender; Dire '  Strumenti verificati: ora posso avviarli.' 'Green'
    try {  # il PC non va in sospensione finché questa finestra è aperta; nessuna impostazione cambiata
        Add-Type -Name Veglia -Namespace Glitchlab -MemberDefinition '[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'; [void][Glitchlab.Veglia]::SetThreadExecutionState([uint32]2147483649)
    } catch { }
    $ram = 0; try { $ram = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB, 1) } catch { }
    Dire '2/2  Produzioni' 'Cyan'
    $arg = @('-b', '--factory-startup', '--python-exit-code', '4', '--python', (Join-Path $Motore 'regista.py'), '--', '--root', $Radice, '--blender', $exe, '--device', $Dispositivo, '--ram', $ram.ToString([Globalization.CultureInfo]::InvariantCulture)); if ($Preset) { $arg += @('--preset', $Preset) }
    & $exe @arg; $Codice = $LASTEXITCODE
} catch { $Errore = $_.Exception.Message; Dire ''; Dire "  FERMO: $Errore" 'Yellow' }
finally {
    foreach ($v in $vecchie.Keys) { [Environment]::SetEnvironmentVariable($v, $vecchie[$v]) }
    if ($mio) { $unico.ReleaseMutex() }
    Dire ''
    if ($Codice -eq 0) { Dire '  TUTTO PRONTO. I video sono nella cartella VIDEO.' 'Green' }
    elseif ($mio) {
        $r = @("GLITCHLAB Local Render, $(Get-Date -Format 'dd/MM/yyyy HH:mm'), codice $Codice", $Errore)
        try { foreach ($f in @(Get-ChildItem -LiteralPath $Lavoro -Recurse -Include '*.log', '*.jsonl' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 8)) { $r += @('', "--- $($f.Name)"); $r += @(Get-Content -LiteralPath $f.FullName -Encoding UTF8 -Tail 25) } } catch { }
        try { foreach ($f in @(Get-ChildItem -LiteralPath $Video -Filter '*-RAPPORTO.txt' -ErrorAction SilentlyContinue)) { $r += @('', "--- $($f.Name)"); $r += @(Get-Content -LiteralPath $f.FullName -Encoding UTF8) } } catch { }
        $i = Join-Path $Radice 'DA-INVIARE.txt'; try { [IO.File]::WriteAllText($i, (Pulisci ($r -join "`r`n")), (New-Object Text.UTF8Encoding $true)); Dire '  Qualcosa è da guardare: inviami il file DA-INVIARE.txt che trovi in questa cartella.' 'Yellow' } catch { }
    }
    if (-not $SenzaPause -and (Test-Path -LiteralPath $Video) -and $Codice -in 0, 2) { try { Start-Process explorer.exe -ArgumentList ('"' + $Video + '"') } catch { } }
}
exit $Codice
