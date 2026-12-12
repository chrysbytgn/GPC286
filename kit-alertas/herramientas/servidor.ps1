# Servidor local del instalador «Alertas Temáticas». Solo hace falta mientras usas el asistente.
param([int]$Puerto = 3000)
$ErrorActionPreference = 'Stop'
$raiz = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot)).TrimEnd('\') + '\'

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Puerto/")
try {
  $listener.Start()
} catch {
  Write-Host ""
  Write-Host "No se pudo abrir el puerto $Puerto." -ForegroundColor Red
  Write-Host "¿Tienes ya abierta otra ventana del instalador? Ciérrala y vuelve a probar."
  Read-Host "Pulsa Intro para salir"
  exit 1
}

$carpeta = [uri]::EscapeDataString($raiz.TrimEnd('\'))
$url = "http://localhost:$Puerto/configurar.html?carpeta=$carpeta"
Start-Process $url

Write-Host ""
Write-Host "  ALERTAS TEMÁTICAS · instalador local" -ForegroundColor Yellow
Write-Host "  ---------------------------------------------"
Write-Host "  Se ha abierto el asistente en tu navegador."
Write-Host "  Si no aparece, abre esta dirección:"
Write-Host "  $url" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Deja esta ventana abierta hasta terminar el asistente."
Write-Host "  Después puedes cerrarla: OBS no la necesita."
Write-Host ""

$tipos = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.svg' = 'image/svg+xml'
  '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'; '.ogg' = 'audio/ogg'
}

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $resp = $ctx.Response
  try {
    $ruta = [uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($ruta -eq '') { $ruta = 'configurar.html' }
    $archivo = [IO.Path]::GetFullPath((Join-Path $raiz $ruta))
    if ($archivo.StartsWith($raiz) -and (Test-Path -LiteralPath $archivo -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($archivo)
      $ext = [IO.Path]::GetExtension($archivo).ToLower()
      $resp.ContentType = if ($tipos.ContainsKey($ext)) { $tipos[$ext] } else { 'application/octet-stream' }
      $resp.Headers.Add('Cache-Control', 'no-store')
      $resp.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $resp.StatusCode = 404
    }
  } catch {
    $resp.StatusCode = 500
  } finally {
    $resp.Close()
  }
}
