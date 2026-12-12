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
    html = html.replace('<link rel="stylesheet" href="estilos.css">', "<style>\n" + leer("estilos.css") + "\n</style>")
    html = html.replace('<link rel="stylesheet" href="temporada.css">', "<style>\n" + leer("temporada.css") + "\n</style>")
    imagenes = {f"img/sheriff/{j}-{p}.png": png64(f"img/sheriff/{j}-{p}.png")
                for j in ("chaleco", "clasica") for p in ("castigo", "raid", "vip", "duelo")}
    imagenes["img/diligencia-coche.png"] = png64("img/diligencia-coche.png")
    imagenes["img/diligencia-caballos.png"] = png64("img/diligencia-caballos.png")

    def incrustar(m):
        codigo = leer(m.group(1))
        if m.group(1) == "js/alerta.js":
            codigo = codigo.replace("`img/sheriff/${juego}-${pose}.png`",
                                    "IMAGENES_GUIA[`img/sheriff/${juego}-${pose}.png`]")
            for ruta in ("img/diligencia-coche.png", "img/diligencia-caballos.png"):
                codigo = codigo.replace(f'"{ruta}"', f'IMAGENES_GUIA["{ruta}"]')
        return script(codigo)

    html = re.sub(r'<script src="([^"]+)"></script>', incrustar, html)
    html = html.replace("<body>", "<body>\n" + script("var IMAGENES_GUIA = " + json.dumps(imagenes) + ";"), 1)
    return html


def main(salida):
    guia = leer("guia.html")
    guia = guia.replace('<link rel="icon" href="herramientas/icono.ico">', "")
    guia = re.sub(r'<script src="([^"]+)"></script>', lambda m: script(leer(m.group(1))), guia)
    for ruta, ancho, jpeg in (("ejemplos/tres-tiers.png", 1100, True), ("ejemplos/sheriff.png", None, False),
                              ("ejemplos/diligencia.png", None, False),
                              ("ejemplos/ambientaciones.jpg", None, True)):
        guia = guia.replace(f'src="{ruta}"', f'src="{png64(ruta, ancho, jpeg)}"')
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
    destino = pathlib.Path(salida) / "Guia-Se-busca-v1.1.html"
    destino.write_text(guia, encoding="utf-8")
    print(destino, destino.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
