#!/usr/bin/env python3
"""Genera la guía en un solo archivo HTML (doble clic, sin instalar nada).

Uso: python3 guia_suelta.py CARPETA_SALIDA
Mete dentro la alerta de ejemplo (scripts, estilos e imágenes en base64) para
que las demos y el chat de práctica funcionen sin el resto de archivos.
© 2026 Cb21.IA
"""
import base64
import io
import json
import pathlib
import re
import sys

from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[2]


def leer(ruta):
    return (RAIZ / ruta).read_text(encoding="utf-8")


def png64(ruta, max_ancho=None, jpeg=False):
    im = Image.open(RAIZ / ruta)
    if max_ancho and im.width > max_ancho:
        im = im.resize((max_ancho, round(im.height * max_ancho / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    if jpeg:
        im.convert("RGB").save(buf, "JPEG", quality=82)
        tipo = "jpeg"
    else:
        im.save(buf, "PNG", optimize=True)
        tipo = "png"
    return f"data:image/{tipo};base64," + base64.b64encode(buf.getvalue()).decode()


def script(codigo):
    assert "</script" not in codigo.lower()
    return "<script>\n" + codigo + "\n</script>"


def alerta_suelta():
    html = leer("index.html")
    temas = "\n".join(leer(f"temas/{f.name}") for f in sorted((RAIZ / "temas").glob("*.css")))
    html = html.replace('<link rel="stylesheet" href="estilos.css">', "<style>\n" + leer("estilos.css") + "\n" + temas + "\n</style>")
    html = html.replace('<link rel="stylesheet" href="ambientes.css">', "<style>\n" + leer("ambientes.css") + "\n</style>")
    html = re.sub(r'<script src="([^"]+)"></script>', lambda m: script(leer(m.group(1))), html)
    return html


def main(salida):
    guia = leer("guia.html")
    guia = guia.replace('<link rel="icon" href="herramientas/icono.ico">', "")
    guia = re.sub(r'<script src="([^"]+)"></script>', lambda m: script(leer(m.group(1))), guia)
    guia = guia.replace('src="ejemplos/temas.png"', f'src="{png64("ejemplos/temas.png", 1400, True)}"')
    # Las demos cargan la alerta desde un blob (con #demo=1 para el modo de ejemplo).
    cargar = (
        "var GUIA_SUELTA = true;\n"
        "(function () {\n"
        "  var html = " + json.dumps(alerta_suelta()).replace("</", "<\\/") + ";\n"
        "  var url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));\n"
        "  document.addEventListener('DOMContentLoaded', function () {\n"
        "    document.querySelectorAll('iframe.demo').forEach(function (f) { f.src = url + '#demo=1&mudo=1'; });\n"
        "  });\n"
        "})();"
    )
    guia = guia.replace('src="index.html?demo=1&amp;mudo=1"', 'src="about:blank"')
    guia = guia.replace("<body>", "<body>\n" + script(cargar), 1)
    destino = pathlib.Path(salida) / "Guia-Alertas-Tematicas.html"
    destino.write_text(guia, encoding="utf-8")
    print(destino, destino.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
