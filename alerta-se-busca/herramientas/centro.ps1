# Centro de mando de «Se busca».  © 2026 Cb21.IA
# Programa pequeño que arranca con Windows (sin ventana) y:
#  1) sirve la carpeta en http://localhost:3999/ para abrir el Centro de mando
#     en el navegador aunque OBS esté cerrado;
#  2) guarda en el disco una copia de los datos de OBS (ajustes, álbum,
#     rankings, castigos, cumpleaños, sonidos, emotes…) y la mantiene igual en
#     OBS y en el Centro de mando. Si se reinstala OBS, la copia se recupera sola.
# Los datos van en %APPDATA%\SeBusca (no se borran al actualizar ni al desinstalar).
param([int]$Puerto = 3999, [switch]$Abrir)
$ErrorActionPreference = 'Stop'
$raiz = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot)).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
$carpetaDatos = if ($env:SEBUSCA_DATOS) { $env:SEBUSCA_DATOS } else { Join-Path $env:APPDATA 'SeBusca' }
New-Item -ItemType Directory -Force -Path $carpetaDatos | Out-Null
$archivoDatos = Join-Path $carpetaDatos 'datos.json'
$url = "http://localhost:$Puerto/"

# ¿Ya está funcionando? Entonces solo se abre el navegador (si se pide).
try {
  $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Uri ($url + 'api/estado')
  if ($r.StatusCode -eq 200) {
    if ($Abrir) { Start-Process ($url + 'centro.html') }
    exit 0
  }
} catch { }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
try { $listener.Start() } catch {
  Write-Host "No se pudo abrir el puerto $Puerto. ¿Hay otro Centro de mando abierto?"
  exit 1
}
if ($Abrir) { Start-Process ($url + 'centro.html') }

# Datos: { claves: { "seBusca.textos": { v: "...", t: 1700000000000 } } }
$datos = @{ claves = @{} }
if (Test-Path -LiteralPath $archivoDatos) {
  try {
    $leido = Get-Content -LiteralPath $archivoDatos -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($p in $leido.claves.PSObject.Properties) { $datos.claves[$p.Name] = @{ v = $p.Value.v; t = [double]$p.Value.t } }
  } catch {
    Copy-Item -LiteralPath $archivoDatos -Destination ($archivoDatos + '.danado') -Force
  }
}
function Guardar-Datos {
  $tmp = $archivoDatos + '.tmp'
  ($datos | ConvertTo-Json -Depth 5 -Compress) | Set-Content -LiteralPath $tmp -Encoding UTF8
  Move-Item -LiteralPath $tmp -Destination $archivoDatos -Force
  # Copia de seguridad diaria (se guardan las 7 últimas).
  $hoy = Join-Path $carpetaDatos ("copia-" + (Get-Date -Format 'yyyy-MM-dd') + '.json')
  if (-not (Test-Path -LiteralPath $hoy)) {
    Copy-Item -LiteralPath $archivoDatos -Destination $hoy
    Get-ChildItem -LiteralPath $carpetaDatos -Filter 'copia-*.json' | Sort-Object Name -Descending | Select-Object -Skip 7 | Remove-Item -Force
  }
}

# Órdenes rápidas (pausa, quitar cartel, probar cartel) del Centro a OBS: solo en memoria.
$ordenes = New-Object System.Collections.ArrayList
function Ahora-Ms { [double]([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) }

$tipos = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.gif' = 'image/gif'; '.svg' = 'image/svg+xml'; '.ico' = 'image/x-icon'
  '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'; '.ogg' = 'audio/ogg'; '.xlsx' = 'application/octet-stream'; '.csv' = 'text/csv; charset=utf-8'
}

function Responder($resp, [int]$codigo, [string]$tipo, [byte[]]$bytes) {
  $resp.StatusCode = $codigo
  if ($tipo) { $resp.ContentType = $tipo }
  if ($bytes) { $resp.OutputStream.Write($bytes, 0, $bytes.Length) }
}

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $req = $ctx.Request
  $resp = $ctx.Response
  try {
    # La alerta de OBS (file:// o la web) habla con este programa.
    $resp.Headers.Add('Access-Control-Allow-Origin', '*')
    $resp.Headers.Add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    $resp.Headers.Add('Access-Control-Allow-Headers', 'Content-Type')
    $resp.Headers.Add('Access-Control-Allow-Private-Network', 'true')
    $resp.Headers.Add('Cache-Control', 'no-store')
    $ruta = [uri]::UnescapeDataString($req.Url.AbsolutePath.TrimStart('/'))
    if ($req.HttpMethod -eq 'OPTIONS') { Responder $resp 204 $null $null }
    elseif ($ruta -eq 'api/estado') {
      Responder $resp 200 'application/json' ([Text.Encoding]::UTF8.GetBytes('{"ok":true}'))
    }
    elseif ($ruta -eq 'api/orden' -and $req.HttpMethod -eq 'POST') {
      $lector = New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)
      $o = $lector.ReadToEnd() | ConvertFrom-Json
      if ([string]$o.clave -like 'seBusca.*') {
        [void]$ordenes.Add(@{ id = (Ahora-Ms); clave = [string]$o.clave; valor = $o.valor })
        while ($ordenes.Count -gt 50) { $ordenes.RemoveAt(0) }
      }
      Responder $resp 200 'application/json' ([Text.Encoding]::UTF8.GetBytes('{"ok":true}'))
    }
    elseif ($ruta -eq 'api/ordenes') {
      $desde = [double]$req.QueryString['desde']
      $sel = @($ordenes | Where-Object { $_.id -gt $desde })
      $json = ConvertTo-Json -InputObject @{ ordenes = $sel; ahora = (Ahora-Ms) } -Depth 5 -Compress
      Responder $resp 200 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($json))
    }
    elseif ($ruta -eq 'api/datos' -and $req.HttpMethod -eq 'POST') {
      # Recibe { claves: { k: { v, t } }, desde: t } y devuelve lo que sea más nuevo que «desde».
      $lector = New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)
      $cuerpo = $lector.ReadToEnd() | ConvertFrom-Json
      $cambio = $false
      if ($cuerpo.claves) {
        foreach ($p in $cuerpo.claves.PSObject.Properties) {
          $t = [double]$p.Value.t
          $actual = $datos.claves[$p.Name]
          if (-not $actual -or $t -gt $actual.t) { $datos.claves[$p.Name] = @{ v = $p.Value.v; t = $t }; $cambio = $true }
        }
      }
      if ($cambio) { Guardar-Datos }
      $desde = [double]$cuerpo.desde
      $salida = @{}
      foreach ($k in $datos.claves.Keys) { if ($datos.claves[$k].t -gt $desde) { $salida[$k] = $datos.claves[$k] } }
      $ahora = [double]([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())
      $json = @{ claves = $salida; ahora = $ahora } | ConvertTo-Json -Depth 5 -Compress
      Responder $resp 200 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($json))
    }
    else {
      if ($ruta -eq '') { $ruta = 'centro.html' }
      $archivo = [IO.Path]::GetFullPath((Join-Path $raiz $ruta))
      if ($archivo.StartsWith($raiz) -and (Test-Path -LiteralPath $archivo -PathType Leaf)) {
        $ext = [IO.Path]::GetExtension($archivo).ToLower()
        $tipo = if ($tipos.ContainsKey($ext)) { $tipos[$ext] } else { 'application/octet-stream' }
        Responder $resp 200 $tipo ([IO.File]::ReadAllBytes($archivo))
      } else { Responder $resp 404 $null $null }
    }
  } catch {
    try { $resp.StatusCode = 500 } catch { }
  } finally {
    try { $resp.Close() } catch { }
  }
}
