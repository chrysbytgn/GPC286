// Moneda de la recompensa: la del tema (cada tema trae su icono y su nombre),
// puntos del canal, bits o cualquier texto (€, $, 🪙…). Iconos SVG propios.
(function (global) {
  "use strict";

  const svg = (cuerpo) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${cuerpo}</svg>`,
    );

  // Puntos del canal (icono genérico).
  const PUNTOS = svg(`
    <circle cx="50" cy="50" r="44" fill="#7c3aed"/>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#c4b5fd" stroke-width="5"/>
    <circle cx="50" cy="50" r="22" fill="none" stroke="#fff" stroke-width="9"/>
    <path d="M73 20l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/>`);

  // Bits (gema genérica).
  const BITS = svg(`
    <path d="M50 6L84 40 50 94 16 40z" fill="#9b5cf6"/>
    <path d="M50 6L84 40 50 52z" fill="#c4a5ff"/>
    <path d="M50 6L16 40 50 52z" fill="#7c3aed"/>
    <path d="M16 40L50 52 50 94z" fill="#5b21b6"/>
    <path d="M50 6L84 40 50 94 16 40z" fill="none" stroke="#2e1065" stroke-width="3"
      stroke-linejoin="round"/>`);

  /** Moneda del tema activo (icono SVG del tema). */
  function monedaTema() {
    const T = global.KitAlertas && global.KitAlertas.temas;
    const tema = T ? T.activo() : null;
    const subida = T ? T.imagen("moneda") : "";
    return { icono: subida || (tema && tema.moneda) || PUNTOS, nombre: "" };
  }

  const PREDEFINIDAS = {
    get propia() { return monedaTema(); },
    puntos: { icono: PUNTOS, nombre: "puntos" },
    bits: { icono: BITS, nombre: "bits" },
  };

  /**
   * Normaliza la configuración de moneda.
   * moneda: "propia" | "puntos" | "bits" | texto libre ("€", "$"…)
   * icono: URL de imagen opcional (por ejemplo, el icono de tus puntos de canal)
   * nombre: texto tras la cifra (vacío = el de por defecto; "-" = ninguno)
   * nombreTema: nombre de la moneda del tema (Ajustes), para la moneda «propia»
   */
  function resolverMoneda(moneda, icono, nombre, nombreTema) {
    const clave = moneda || "propia";
    const base = PREDEFINIDAS[clave];
    const porDefecto = clave === "propia" ? (nombreTema || "") : (base ? base.nombre : "");
    const nombreFinal = nombre === "-" ? "" : (nombre || porDefecto);
    if (icono) return { clave, icono, texto: "", nombre: nombreFinal };
    if (base) return { clave, icono: base.icono, texto: "", nombre: nombreFinal };
    return { clave, icono: null, texto: clave, nombre: nombreFinal };
  }

  /** Elemento <span class="moneda"> con el icono (o el símbolo de texto). */
  function crearIconoMoneda(m) {
    const span = document.createElement("span");
    span.className = "moneda";
    if (m.icono) {
      const img = document.createElement("img");
      img.src = m.icono;
      img.alt = m.nombre || "";
      span.appendChild(img);
    } else {
      span.textContent = m.texto;
    }
    return span;
  }

  /** Cifra completa: icono + número + nombre. Devuelve { el, numero }. */
  function crearCifra(m, valorTexto) {
    const el = document.createElement("span");
    el.className = "cifra-moneda";
    el.appendChild(crearIconoMoneda(m));
    const numero = document.createElement("span");
    numero.className = "numero";
    numero.textContent = valorTexto;
    el.appendChild(numero);
    if (m.nombre) {
      const n = document.createElement("span");
      n.className = "nombre-moneda";
      n.textContent = m.nombre;
      el.appendChild(n);
    }
    return { el, numero };
  }

  global.KitAlertas = Object.assign(global.KitAlertas || {}, {
    resolverMoneda,
    crearIconoMoneda,
    crearCifra,
    ICONOS_MONEDA: { get propia() { return monedaTema().icono; }, puntos: PUNTOS, bits: BITS },
  });
})(globalThis);
