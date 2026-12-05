[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][ValidatePattern('^[a-f0-9]{40}$')][string]$Commit,
    [Parameter(Mandatory=$true)][string]$Salida,
    [Parameter(Mandatory=$true)][ValidatePattern('^[a-fA-F0-9]{64}$')][string]$CertificadoSHA256
)
Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'
function Assert-Exit([string]$Message) {
    if ($LASTEXITCODE -ne 0) { throw $Message }
}
$Producto = (& git rev-parse --show-toplevel | Select-Object -First 1)
Assert-Exit 'Abre PowerShell en el repositorio oficial.'
if ((& git -C $Producto rev-parse HEAD) -cne $Commit) { throw 'El checkout debe corresponder al candidato exacto.' }
$Android = Join-Path $Producto 'apps\android'
$Helper = Join-Path $Android 'scripts\production-archive.mjs'
$Salida = [IO.Path]::GetFullPath($Salida)
if (Test-Path -LiteralPath $Salida) { throw 'La salida debe ser una ruta nueva.' }
$RepoPath = [IO.Path]::GetFullPath($Producto).TrimEnd([char[]]@('\','/'))
if ($Salida -ieq $RepoPath -or $Salida.StartsWith($RepoPath + [IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) {
    throw 'La salida debe quedar fuera del repositorio.'
}
$Sdk = $env:ANDROID_SDK_ROOT
if (-not $Sdk) { $Sdk = $env:ANDROID_HOME }
if (-not $Sdk) { $Sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
$Tools = Join-Path $Sdk 'build-tools\36.0.0'
$Signer = Join-Path $Tools 'apksigner.bat'
$Aapt = Join-Path $Tools 'aapt2.exe'
if (-not (Test-Path -LiteralPath $Signer) -or -not (Test-Path -LiteralPath $Aapt)) { throw 'Faltan Build Tools 36.0.0.' }
if (-not $env:EXPO_PUBLIC_BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY -or
    $env:BT_ANDROID_CONFIRMED_EAS_PROJECT -cne '1c0e1527-edfe-47c4-a176-23907fb492bb') {
    throw 'Falta la clave publishable o la confirmacion del proyecto EAS en custodia.'
}

Push-Location $Android
try {
    & npx.cmd --no-install eas-cli@27.11.0 whoami
    Assert-Exit 'Inicia sesion en EAS con la cuenta autorizada.'
    & npm.cmd ci --no-audit --no-fund
    Assert-Exit 'No se instalaron las dependencias fijadas.'
} finally { Pop-Location }

New-Item -ItemType Directory -Path $Salida | Out-Null
$Staging = Join-Path $Salida 'staging'
$Archivo = Join-Path $Salida 'archive'
$OldVcs = $env:EAS_NO_VCS
$OldProfile = $env:BT_ANDROID_PRODUCTION
try {
    $env:BT_ANDROID_PRODUCTION = '1'
    & node $Helper preparar $Producto $Staging $Commit
    Assert-Exit 'Fallo el staging de fuentes.'
    $env:EAS_NO_VCS = '1'
    Push-Location (Join-Path $Staging 'apps\android')
    try {
        & npx.cmd --no-install eas-cli@27.11.0 project:info
        Assert-Exit 'No se pudo validar el proyecto EAS existente.'
        & npx.cmd --no-install eas-cli@27.11.0 build:inspect --platform android --profile production-apk --stage archive --output $Archivo
        Assert-Exit 'No se pudo inspeccionar el archivo de subida.'
        & node $Helper verificar $Producto $Staging $Commit $Archivo
        Assert-Exit 'El archivo de subida difiere del candidato.'
        $BuildOutput = & npx.cmd --no-install eas-cli@27.11.0 build --platform android --profile production-apk --non-interactive --freeze-credentials --wait --json
        $BuildCode = $LASTEXITCODE
        $BuildOutput | Set-Content -LiteralPath (Join-Path $Salida 'eas-build.json') -Encoding UTF8
        if ($BuildCode -ne 0) { throw 'Conciliar el mismo build en EAS antes de ejecutar otro.' }
    } finally { Pop-Location }
} finally {
    $env:EAS_NO_VCS = $OldVcs
    $env:BT_ANDROID_PRODUCTION = $OldProfile
}

$Result = ConvertFrom-Json -InputObject ($BuildOutput -join [Environment]::NewLine)
$Builds = @($Result)
if ($Builds.Count -ne 1 -or $Builds[0].status -ne 'FINISHED') { throw 'El build no esta confirmado.' }
$Build = $Builds[0]
$Uri = [uri]$Build.artifacts.buildUrl
if (-not $Uri.IsAbsoluteUri -or $Uri.Scheme -cne 'https') { throw 'URL de artefacto invalida.' }
$Unverified = Join-Path $Salida 'ByteTorque.unverified.apk'
Invoke-WebRequest -UseBasicParsing -Uri $Uri -OutFile $Unverified
$Sign = @(& $Signer verify --verbose --print-certs $Unverified)
Assert-Exit 'Firma APK invalida.'
$Signers = @($Sign | Select-String '^Signer #\d+ certificate SHA-256 digest: ([0-9A-Fa-f]{64})$')
if ($Signers.Count -ne 1 -or $Signers[0].Matches[0].Groups[1].Value -ine $CertificadoSHA256) {
    throw 'El certificado no corresponde a cl.bytetorque.app.'
}
$Badging = @(& $Aapt dump badging $Unverified) -join [Environment]::NewLine
Assert-Exit 'No se pudo leer la identidad de paquete.'
if ($Badging -cnotmatch "(?m)^package: name='cl\.bytetorque\.app'" -or $Badging -cnotmatch "(?m)^application-label:'ByteTorque'" -or $Badging -match '(?m)^application-debuggable') {
    throw 'Identidad o depuracion inesperada.'
}
$Manifest = @(& $Aapt dump xmltree --file AndroidManifest.xml $Unverified) -join [Environment]::NewLine
Assert-Exit 'No se pudo leer el manifest.'
if ($Manifest -match 'android:networkSecurityConfig' -or
    $Manifest -notmatch 'android:usesCleartextTraffic[^\r\n]*=(?:\(type 0x12\))?0x0+\b' -or
    $Manifest -notmatch 'android:allowBackup[^\r\n]*=(?:\(type 0x12\))?0x0+\b') {
    throw 'Controles Android de red o respaldo inesperados.'
}
$Apk = Join-Path $Salida 'ByteTorque.apk'
Move-Item -LiteralPath $Unverified -Destination $Apk
[pscustomobject]@{ BuildId=$Build.id; SHA256=(Get-FileHash -LiteralPath $Apk -Algorithm SHA256).Hash; Apk=$Apk }
