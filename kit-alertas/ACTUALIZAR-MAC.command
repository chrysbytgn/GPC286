#!/bin/bash
# Actualiza «Alertas Temáticas».  © 2026 Cb21.IA
# 1) Usa el .zip que te han pasado: lo busca en esta carpeta, la de arriba,
#    el Escritorio y Descargas (el más reciente que contenga la alerta).
# 2) Si no hay ninguno, lo descarga de internet (herramientas/actualizacion.txt).
# Tus ajustes, álbum, castigos, cumpleaños, sonidos, imágenes y la conexión con
# Twitch viven dentro de OBS, no en estos archivos: no se tocan.
# Todo va entre llaves: así el script se lee entero antes de sustituirse a sí mismo.
{
cd "$(dirname "$0")" || exit 1
leer() { grep -E "^$1=" herramientas/actualizacion.txt | head -1 | cut -d= -f2- | tr -d '\r'; }
es_actualizacion() { unzip -l "$1" 2>/dev/null | grep -qE '(^|/)js/temas\.js$'; }
TMP=$(mktemp -d)
LOCAL="$1"
if [ -z "$LOCAL" ]; then
  for z in $(ls -t ./*.zip ../*.zip ~/Desktop/*.zip ~/Downloads/*.zip ~/Escritorio/*.zip ~/Descargas/*.zip 2>/dev/null); do
    if es_actualizacion "$z"; then LOCAL="$z"; break; fi
  done
fi
echo ""
echo "  ALERTAS TEMÁTICAS · actualizar"
if [ -n "$LOCAL" ]; then
  es_actualizacion "$LOCAL" || { echo "  $LOCAL no es una actualización de «Alertas Temáticas»."; exit 1; }
  echo "  Usando la actualización: $LOCAL"
  cp "$LOCAL" "$TMP/nueva.zip"
else
  REPO=$(leer repositorio); RAMA=$(leer rama); TOKEN=$(leer token); ZIP=$(leer zip)
  if [ -n "$ZIP" ]; then
    curl -fsSL "$ZIP" -o "$TMP/nueva.zip" || { echo "  No se pudo descargar $ZIP"; exit 1; }
  else
    CAB=(-H "User-Agent: se-busca-actualizador")
    [ -n "$TOKEN" ] && CAB+=(-H "Authorization: Bearer $TOKEN")
    curl -fsSL "${CAB[@]}" "https://api.github.com/repos/${REPO:-chrysbytgn/GPC286}/zipball/${RAMA:-main}" -o "$TMP/nueva.zip" \
      || { echo "  No se encontró la actualización. Guarda el .zip que te han pasado en Descargas o en el Escritorio (sin descomprimir) y vuelve a abrir este archivo."; exit 1; }
  fi
fi
unzip -q "$TMP/nueva.zip" -d "$TMP/x"
ORIGEN=$(dirname "$(dirname "$(find "$TMP/x" -path '*/js/recompensa.js' | head -1)")")
[ -f "$ORIGEN/configurar.html" ] || { echo "  La descarga no contiene la alerta."; exit 1; }
cp herramientas/actualizacion.txt "$TMP/guardado.txt" 2>/dev/null
cp -R "$ORIGEN/." ./ || { echo "  No se pudieron copiar los archivos."; exit 1; }
[ -f "$TMP/guardado.txt" ] && cp "$TMP/guardado.txt" herramientas/actualizacion.txt
rm -rf "$TMP"
echo ""
echo "  ¡Actualizado! No se ha perdido nada: tus ajustes siguen en OBS."
echo "  En OBS: Propiedades de la fuente → «Actualizar la caché de la página actual»."
exit 0
}
