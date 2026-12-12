#!/bin/bash
# Actualiza «Se busca» con la última versión (ajustes en herramientas/actualizacion.txt).
cd "$(dirname "$0")" || exit 1
leer() { grep -E "^$1=" herramientas/actualizacion.txt | head -1 | cut -d= -f2- | tr -d '\r'; }
REPO=$(leer repositorio); RAMA=$(leer rama); TOKEN=$(leer token); ZIP=$(leer zip)
TMP=$(mktemp -d)
if [ -n "$ZIP" ]; then
  curl -fsSL "$ZIP" -o "$TMP/nueva.zip" || { echo "No se pudo descargar $ZIP"; exit 1; }
else
  CAB=(-H "User-Agent: se-busca-actualizador")
  [ -n "$TOKEN" ] && CAB+=(-H "Authorization: Bearer $TOKEN")
  curl -fsSL "${CAB[@]}" "https://api.github.com/repos/${REPO:-chrysbytgn/GPC286}/zipball/${RAMA:-main}" -o "$TMP/nueva.zip" \
    || { echo "No se pudo descargar. Si el repositorio es privado, pon tu token en herramientas/actualizacion.txt"; exit 1; }
fi
unzip -q "$TMP/nueva.zip" -d "$TMP/x"
ORIGEN=$(dirname "$(dirname "$(find "$TMP/x" -path '*/js/alerta.js' | head -1)")")
[ -f "$ORIGEN/index.html" ] || { echo "La descarga no contiene la alerta."; exit 1; }
rsync -a --exclude 'herramientas/actualizacion.txt' "$ORIGEN/" ./
rm -rf "$TMP"
echo ""
echo "  ¡Actualizado! En OBS: Propiedades de la fuente → «Actualizar la caché de la página actual»."
