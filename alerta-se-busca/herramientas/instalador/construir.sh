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
makensis -V2 -DVERSION="$VERSION" -DSALIDA="$SALIDA/SeBusca-Instalador.exe" sebusca.nsi
cd ../../..
rm -f "$SALIDA/alerta-se-busca.zip"
zip -qr "$SALIDA/alerta-se-busca.zip" alerta-se-busca -x 'alerta-se-busca/herramientas/instalador/*' -x '*_test.js'
python3 alerta-se-busca/herramientas/instalador/guia_suelta.py "$SALIDA"
echo "Hecho ($FECHA): $SALIDA/SeBusca-Instalador.exe y $SALIDA/alerta-se-busca.zip"
