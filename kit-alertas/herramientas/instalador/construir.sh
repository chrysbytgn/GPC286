#!/bin/bash
# Construye las dos entregas: el ZIP y el instalador .exe de Windows.
# Uso: herramientas/instalador/construir.sh [carpeta_de_salida]
# Necesita: zip y makensis (sudo apt-get install nsis).
set -e
cd "$(dirname "$0")"
SALIDA=$(realpath -m "${1:-../../../dist}")
mkdir -p "$SALIDA"
FECHA=$(date +%Y.%m.%d)
VERSION="$(date +%Y).$(date +%-m).$(date +%-d).$(date +%-H)"
# La versión que enseñan la pestaña «En directo» y la hoja para mods.
echo "globalThis.KitAlertas = globalThis.KitAlertas || {}; globalThis.KitAlertas.version = \"$VERSION\";" > ../../js/version.js
makensis -V2 -DVERSION="$VERSION" -DSALIDA="$SALIDA/AlertasTematicas-Instalador.exe" alertas.nsi
cd ../../..
rm -f "$SALIDA/kit-alertas.zip"
zip -qr "$SALIDA/kit-alertas.zip" kit-alertas -x 'kit-alertas/herramientas/instalador/*' -x '*_test.js'
python3 kit-alertas/herramientas/instalador/guia_suelta.py "$SALIDA"
echo "Hecho ($FECHA): $SALIDA/AlertasTematicas-Instalador.exe y $SALIDA/kit-alertas.zip"
