# Actualiza la alerta «Se busca» descargando la última versión.
# La configuración vive en la dirección de OBS y el álbum en OBS: no se tocan.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$raiz = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot)).TrimEnd('\')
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
Write-Host "  SE BUSCA · actualizar" -ForegroundColor Yellow
Write-Host "  ---------------------------------------------"

$cfg = Leer-Ajustes
$temporal = Join-Path ([IO.Path]::GetTempPath()) ("sebusca-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $temporal | Out-Null
$zip = Join-Path $temporal 'nueva.zip'

try {
  if ($cfg['zip']) {
    Write-Host "  Descargando desde $($cfg['zip'])…"
    Invoke-WebRequest -UseBasicParsing -Uri $cfg['zip'] -OutFile $zip
  } else {
    $repo = if ($cfg['repositorio']) { $cfg['repositorio'] } else { 'chrysbytgn/GPC286' }
    $rama = if ($cfg['rama']) { $cfg['rama'] } else { 'main' }
    $cabeceras = @{ 'User-Agent' = 'se-busca-actualizador'; 'Accept' = 'application/vnd.github+json' }
    if ($cfg['token']) { $cabeceras['Authorization'] = "Bearer $($cfg['token'])" }
    Write-Host "  Descargando $repo ($rama)…"
    Invoke-WebRequest -UseBasicParsing -Uri "https://api.github.com/repos/$repo/zipball/$rama" -Headers $cabeceras -OutFile $zip
  }
} catch {
  Write-Host ""
  Write-Host "  No se pudo descargar la actualización." -ForegroundColor Red
  Write-Host "  Si el repositorio es privado, abre herramientas\actualizacion.txt"
  Write-Host "  y sigue las instrucciones para poner tu token."
  Write-Host "  Detalle: $($_.Exception.Message)"
  Remove-Item -Recurse -Force $temporal
  Read-Host "Pulsa Intro para salir"
  exit 1
}

Expand-Archive -LiteralPath $zip -DestinationPath (Join-Path $temporal 'x') -Force
$origen = Get-ChildItem -Path (Join-Path $temporal 'x') -Recurse -Filter 'alerta.js' |
  Where-Object { $_.Directory.Name -eq 'js' -and (Test-Path (Join-Path $_.Directory.Parent.FullName 'index.html')) } |
  Select-Object -First 1
if (-not $origen) {
  Write-Host "  La descarga no contiene la alerta." -ForegroundColor Red
  Remove-Item -Recurse -Force $temporal
  Read-Host "Pulsa Intro para salir"
  exit 1
}
$carpetaNueva = $origen.Directory.Parent.FullName

Get-ChildItem -LiteralPath $carpetaNueva -Recurse -File | ForEach-Object {
  $relativa = $_.FullName.Substring($carpetaNueva.Length).TrimStart('\')
  if ($relativa -eq 'herramientas\actualizacion.txt') { return }
  $destino = Join-Path $raiz $relativa
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destino) | Out-Null
  Copy-Item -LiteralPath $_.FullName -Destination $destino -Force
}
Remove-Item -Recurse -Force $temporal

Write-Host ""
Write-Host "  ¡Actualizado!" -ForegroundColor Green
Write-Host "  En OBS: clic derecho en la fuente «Se busca» → Propiedades →"
Write-Host "  «Actualizar la caché de la página actual» (o reinicia OBS)."
Write-Host ""
Read-Host "Pulsa Intro para cerrar"
