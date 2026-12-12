#!/bin/bash
# Instalador local de «Alertas Temáticas» para Mac. Deja la ventana abierta hasta terminar el asistente.
cd "$(dirname "$0")" || exit 1
CARPETA=$(python3 -c 'import os,urllib.parse;print(urllib.parse.quote(os.getcwd(), safe=""))')
URL="http://localhost:3000/configurar.html?carpeta=$CARPETA"
echo ""
echo "  ALERTAS TEMÁTICAS · instalador local"
echo "  Abriendo $URL"
echo "  Deja esta ventana abierta hasta terminar el asistente; luego ciérrala."
(sleep 1; open "$URL") &
python3 -m http.server 3000 --bind 127.0.0.1
