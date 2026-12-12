# Actualiza la alerta «Alertas Temáticas».  © 2026 Cb21.IA
# 1) Si le das un .zip (arrastrándolo encima de ACTUALIZAR-WINDOWS.bat), usa ese.
# 2) Si no, busca el .zip de la actualización en esta carpeta, la de arriba,
#    el Escritorio y Descargas (el más reciente que contenga la alerta).
# 3) Si no hay ninguno, la descarga de internet (herramientas\actualizacion.txt).
# Tus ajustes, álbum, castigos, cumpleaños, sonidos, imágenes y la conexión con
# Twitch viven dentro de OBS, no en estos archivos: no se tocan.
param([string]$Zip = '')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$raiz = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot)).TrimEnd('\', '/')
$ajustes = Join-Path $PSScriptRoot 'actualizacion.txt'

function Leer-Ajustes {
  $valores = @{}
  foreach ($linea in Get-Content -LiteralPath $ajustes -Encoding UTF8) {
    $l = $linea.Trim()
    if ($l -eq '' -or $l.StartsWith('#')) { continue }
    $partes = $l.Split('=', 2)
    if ($partes.Count -eq 2) { $valores[$partes[0].Trim()] = $partes[1].Trim() }
  }
  return $valores
}

Write-Host ""
Write-Host "  ALERTAS TEMÁTICAS · actualizar" -ForegroundColor Yellow
Write-Host "  ---------------------------------------------"

$cfg = Leer-Ajustes
$temporal = Join-Path ([IO.Path]::GetTempPath()) ("alertas-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $temporal | Out-Null
$zipTemporal = Join-Path $temporal 'nueva.zip'

function Es-Actualizacion([string]$ruta) {
  try {
    $z = [IO.Compression.ZipFile]::OpenRead($ruta)
    try { return [bool]($z.Entries | Where-Object { $_.FullName -replace '\\', '/' -match '(^|/)js/temas\.js$' } | Select-Object -First 1) }
    finally { $z.Dispose() }
  } catch { return $false }
}

if (-not $Zip) {
  $sitios = @($raiz, (Split-Path -Parent $raiz), [Environment]::GetFolderPath('Desktop'),
    (Join-Path $env:USERPROFILE 'Downloads'), (Join-Path $env:USERPROFILE 'Descargas')) |
    Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -Unique
  $candidato = $sitios | ForEach-Object { Get-ChildItem -LiteralPath $_ -Filter '*.zip' -File -ErrorAction SilentlyContinue } |
    Sort-Object LastWriteTime -Descending | Where-Object { Es-Actualizacion $_.FullName } | Select-Object -First 1
  if ($candidato) { $Zip = $candidato.FullName }
}

try {
  if ($Zip) {
    if (-not (Es-Actualizacion $Zip)) { throw "El archivo $Zip no es una actualización de «Alertas Temáticas»." }
    Write-Host "  Usando la actualización: $Zip"
    Copy-Item -LiteralPath $Zip -Destination $zipTemporal
  } elseif ($cfg['zip']) {
    Write-Host "  Descargando desde $($cfg['zip'])…"
    Invoke-WebRequest -UseBasicParsing -Uri $cfg['zip'] -OutFile $zipTemporal
  } else {
    $repo = if ($cfg['repositorio']) { $cfg['repositorio'] } else { 'chrysbytgn/GPC286' }
    $rama = if ($cfg['rama']) { $cfg['rama'] } else { 'main' }
    $cabeceras = @{ 'User-Agent' = 'se-busca-actualizador'; 'Accept' = 'application/vnd.github+json' }
    if ($cfg['token']) { $cabeceras['Authorization'] = "Bearer $($cfg['token'])" }
    Write-Host "  Descargando $repo ($rama)…"
    Invoke-WebRequest -UseBasicParsing -Uri "https://api.github.com/repos/$repo/zipball/$rama" -Headers $cabeceras -OutFile $zipTemporal
  }
} catch {
  Write-Host ""
  Write-Host "  No se encontró la actualización." -ForegroundColor Red
  Write-Host "  Lo más fácil: guarda el .zip que te han pasado en Descargas o en el"
  Write-Host "  Escritorio (sin descomprimirlo) y vuelve a hacer doble clic en"
  Write-Host "  ACTUALIZAR-WINDOWS. O arrastra el .zip encima de ACTUALIZAR-WINDOWS."
  Write-Host "  Detalle: $($_.Exception.Message)"
  Remove-Item -Recurse -Force $temporal
  Read-Host "Pulsa Intro para salir"
  exit 1
}

Expand-Archive -LiteralPath $zipTemporal -DestinationPath (Join-Path $temporal 'x') -Force
$origen = Get-ChildItem -Path (Join-Path $temporal 'x') -Recurse -Filter 'temas.js' |
  Where-Object { $_.Directory.Name -eq 'js' -and (Test-Path (Join-Path $_.Directory.Parent.FullName 'configurar.html')) } |
  Select-Object -First 1
if (-not $origen) {
  Write-Host "  La descarga no contiene la alerta." -ForegroundColor Red
  Remove-Item -Recurse -Force $temporal
  Read-Host "Pulsa Intro para salir"
  exit 1
}
$carpetaNueva = $origen.Directory.Parent.FullName

Get-ChildItem -LiteralPath $carpetaNueva -Recurse -File | ForEach-Object {
  $relativa = $_.FullName.Substring($carpetaNueva.Length).TrimStart('\', '/')
  if (($relativa -replace '/', '\') -eq 'herramientas\actualizacion.txt') { return }
  $destino = Join-Path $raiz $relativa
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destino) | Out-Null
  Copy-Item -LiteralPath $_.FullName -Destination $destino -Force
}
Remove-Item -Recurse -Force $temporal

Write-Host ""
Write-Host "  ¡Actualizado! No se ha perdido nada: tus ajustes siguen en OBS." -ForegroundColor Green
Write-Host "  En OBS: clic derecho en la fuente «Alertas Temáticas» → Propiedades →"
Write-Host "  «Actualizar la caché de la página actual» (o reinicia OBS)."
Write-Host ""
Read-Host "Pulsa Intro para cerrar"
