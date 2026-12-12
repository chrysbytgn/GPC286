// Moneda de la recompensa: símbolo propio de Lapoblet, puntos del canal, bits
// o cualquier texto (€, $, 🪙…). Todos los iconos son SVG propios.
(function (global) {
  "use strict";

  const svg = (cuerpo) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${cuerpo}</svg>`,
    );

  // Moneda propia: «poblet» de oro con estrella de sheriff y una P.
  const POBLET = svg(`
    <defs>
      <radialGradient id="o" cx="35%" cy="30%" r="75%">
        <stop offset="0" stop-color="#fff4c2"/><stop offset=".45" stop-color="#f1c84b"/>
        <stop offset=".8" stop-color="#b9831d"/><stop offset="1" stop-color="#7a4f0c"/>
      </radialGradient>
      <linearGradient id="e" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff1b0"/><stop offset="1" stop-color="#a8721a"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="#6b450a"/>
    <circle cx="50" cy="50" r="46" fill="url(#o)" stroke="#8a5d10" stroke-width="2"
      stroke-dasharray="3 2.2"/>
    <circle cx="50" cy="50" r="41" fill="none" stroke="#8a5d10" stroke-width="1.6"/>
    <g fill="url(#e)" stroke="#6b450a" stroke-width="1.8" stroke-linejoin="round">
      <path d="M50 19L58.5 35.3L76.8 34.5L67 50L76.8 65.5L58.5 64.7L50 81L41.5 64.7L23.2 65.5L33 50L23.2 34.5L41.5 35.3z"/>
      <circle cx="50" cy="17" r="3.6"/><circle cx="78.6" cy="33.5" r="3.6"/>
      <circle cx="78.6" cy="66.5" r="3.6"/><circle cx="50" cy="83" r="3.6"/>
      <circle cx="21.4" cy="66.5" r="3.6"/><circle cx="21.4" cy="33.5" r="3.6"/>
      <circle cx="50" cy="50" r="12"/>
    </g>
    <text x="50" y="57.5" text-anchor="middle" font-family="Georgia,serif" font-weight="700"
      font-size="20" fill="#5a3608">P</text>`);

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

  const PREDEFINIDAS = {
    propia: { icono: POBLET, nombre: "poblets" },
    puntos: { icono: PUNTOS, nombre: "puntos" },
    bits: { icono: BITS, nombre: "bits" },
  };

  /**
   * Normaliza la configuración de moneda.
   * moneda: "propia" | "puntos" | "bits" | texto libre ("€", "$"…)
   * icono: URL de imagen opcional (por ejemplo, el icono de tus puntos de canal)
   * nombre: texto tras la cifra (vacío = el de por defecto; "-" = ninguno)
   */
  function resolverMoneda(moneda, icono, nombre) {
    const clave = moneda || "propia";
    const base = PREDEFINIDAS[clave];
    const nombreFinal = nombre === "-" ? "" : (nombre || (base ? base.nombre : ""));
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

  global.SeBusca = Object.assign(global.SeBusca || {}, {
    resolverMoneda,
    crearIconoMoneda,
    crearCifra,
    ICONOS_MONEDA: { propia: POBLET, puntos: PUNTOS, bits: BITS },
  });
})(globalThis);
