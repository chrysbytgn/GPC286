// Diseño editable de los carteles (panel ajustes.html): colores de letras,
// papel o metal y marco de cada tipo, textura propia, tamaño y posición.
// Genera una hoja de estilos que se pone encima de estilos.css.
(function (global) {
  "use strict";

  // Tipos de cartel editables y el selector CSS de cada uno.
  const TIPOS = {
    papel: { nombre: "Tier 1 · papel", selector: ".cartel.papel:not(.prime):not(.follow):not(.bits)", metal: false },
    prime: { nombre: "Prime", selector: ".cartel.prime", metal: false },
    plata: { nombre: "Tier 2 · plata", selector: ".cartel.plata", metal: true },
    oro: { nombre: "Tier 3 · oro", selector: ".cartel.oro", metal: true },
    follow: { nombre: "Follow", selector: ".cartel.follow", metal: false },
    castigo: { nombre: "Castigado", selector: ".cartel.castigo", metal: false },
    novas: { nombre: "No vas", selector: ".cartel.novas", metal: false },
  };
  // Colores originales (para rellenar el selector de color del panel).
  const ORIGINALES = {
    papel: { tinta: "#3a2410", fondo: "#e2c68c", marco: "#3a2410" },
    prime: { tinta: "#4b1f8a", fondo: "#e2c68c", marco: "#4b1f8a" },
    plata: { tinta: "#22282e", fondo: "#c9ced3", marco: "#5d646b" },
    oro: { tinta: "#3d2603", fondo: "#e7c25a", marco: "#8a5a0c" },
    follow: { tinta: "#3a2410", fondo: "#e2c68c", marco: "#3a2410" },
    castigo: { tinta: "#3a2410", fondo: "#e2c68c", marco: "#3a2410" },
    novas: { tinta: "#3a2410", fondo: "#e2c68c", marco: "#3a2410" },
  };
  const PREFIJO_TEXTURA = "seBusca.textura.";
  const RUIDO = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.22 0 0 0 0 0.08 0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

  /** Aclara (f > 0) u oscurece (f < 0) un color #rrggbb. */
  function tono(hex, f) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
      Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))
    );
    return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  const valido = (v) => /^#[0-9a-f]{6}$/i.test(String(v || ""));

  function leerTextura(tipo) {
    try {
      return localStorage.getItem(PREFIJO_TEXTURA + tipo) || "";
    } catch (_e) {
      return "";
    }
  }
  function guardarTextura(tipo, dataUrl) {
    if (dataUrl) localStorage.setItem(PREFIJO_TEXTURA + tipo, dataUrl);
    else localStorage.removeItem(PREFIJO_TEXTURA + tipo);
  }

  /** Hoja de estilos con los cambios de diseño guardados en `ajustes`. */
  function cssDiseno(ajustes) {
    const a = ajustes || {};
    let css = "";
    for (const [k, t] of Object.entries(TIPOS)) {
      const s = t.selector;
      const tinta = a["tinta_" + k];
      const fondo = a["fondo_" + k];
      const marco = a["marco_" + k];
      const textura = a["textura_" + k] === "si" ? leerTextura(k) : "";
      if (valido(tinta)) {
        css += `${s} .cuerpo, ${s} .titulo, ${s} .nombre, ${s} .recompensa, ${s} .etiqueta-recompensa, ${s} .subtitulo, ${s} .rango, ${s} .delito, ${s} .pie { color: ${tinta} !important; }\n`;
      }
      if (textura) {
        css += `${s} .cuerpo { background: url("${textura}") center / cover !important; }\n`;
      } else if (valido(fondo)) {
        const fondoCss = t.metal
          ? `repeating-linear-gradient(90deg, rgba(255,255,255,0.07) 0 1px, transparent 1px 3px), linear-gradient(135deg, ${tono(fondo, -0.35)} 0%, ${tono(fondo, 0.55)} 18%, ${tono(fondo, -0.1)} 34%, ${tono(fondo, 0.75)} 50%, ${tono(fondo, -0.2)} 66%, ${tono(fondo, 0.45)} 82%, ${tono(fondo, -0.4)} 100%)`
          : `${RUIDO}, radial-gradient(ellipse at 50% 50%, ${tono(fondo, 0.4)} 0%, ${fondo} 55%, ${tono(fondo, -0.25)} 88%, ${tono(fondo, -0.55)} 100%)`;
        css += `${s} .cuerpo { background: ${fondoCss} !important; }\n`;
      }
      if (valido(marco)) {
        css += `${s} .marco { background: ${marco} !important; box-shadow: 0 0 0 3px ${tono(marco, 0.7)}, 0 0 0 6px ${marco} !important; }\n`;
      }
    }
    return css;
  }

  /** Pone (o cambia) la hoja de estilos del diseño en la página. */
  function aplicarDiseno(ajustes) {
    let hoja = document.getElementById("diseno-personalizado");
    if (!hoja) {
      hoja = document.createElement("style");
      hoja.id = "diseno-personalizado";
      document.head.appendChild(hoja);
    }
    hoja.textContent = cssDiseno(ajustes);
  }

  global.SeBusca = Object.assign(global.SeBusca || {}, {
    diseno: { TIPOS, ORIGINALES, cssDiseno, aplicarDiseno, leerTextura, guardarTextura, tono },
  });
})(globalThis);
