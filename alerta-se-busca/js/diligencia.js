// Diligencia del Oeste para «!lurk»: dos caballos al galope, ruedas que giran,
// cochero, equipaje, polvo y sombra. Mira hacia la derecha (cruza de izquierda
// a derecha). Si Lapoblet sube su propia imagen o GIF en Ajustes, se usa esa.
(function (global) {
  "use strict";
  let contador = 0;

  function rueda(cx, cy, r, radios) {
    let s = `<g class="rueda" style="transform-origin:${cx}px ${cy}px">`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#3a2410" stroke-width="${r * 0.16}"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.92}" fill="none" stroke="#c99a1a" stroke-width="3"/>`;
    for (let i = 0; i < radios; i++) {
      const a = (i / radios) * Math.PI * 2;
      s += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * r * 0.86).toFixed(1)}" y2="${(cy + Math.sin(a) * r * 0.86).toFixed(1)}" stroke="#7a1d12" stroke-width="${r * 0.07}" stroke-linecap="round"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.2}" fill="#c99a1a" stroke="#3a2410" stroke-width="3"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.07}" fill="#3a2410"/></g>`;
    return s;
  }

  // Un caballo de perfil. dx/dy = desplazamiento; tono = color del pelo; fase = retraso del galope.
  function caballo(dx, dy, tono, oscuro, fase) {
    const pata = (x, y, retraso, delantera) => `
      <g class="pata" style="transform-origin:${x}px ${y}px;animation-delay:${retraso}s">
        <path d="M${x - 7} ${y} Q${x - 9} ${y + 34} ${x - 5} ${y + 52} L${x - 6} ${y + 78} L${x + 4} ${y + 78} L${x + 6} ${y + 52} Q${x + 9} ${y + 30} ${x + 8} ${y}" fill="${delantera ? tono : oscuro}"/>
        <rect x="${x - 8}" y="${y + 76}" width="14" height="8" rx="2" fill="#1d120a"/>
      </g>`;
    return `<g transform="translate(${dx} ${dy}) scale(1.22)">
      <g class="galope" style="animation-delay:${fase}s">
        ${pata(60, 205, fase + 0.18, false)}${pata(178, 200, fase + 0.0, false)}
        <path d="M28 160 C10 170 4 205 14 238 C18 214 24 196 40 186 Z" fill="${oscuro}"/>
        <ellipse cx="118" cy="182" rx="92" ry="40" fill="${tono}"/>
        <path d="M180 170 C196 140 206 112 226 92 L252 106 C236 128 222 160 212 196 Z" fill="${tono}"/>
        <path d="M226 92 C236 76 258 70 276 80 L300 118 C304 128 296 136 286 132 L254 120 Z" fill="${tono}"/>
        <ellipse cx="290" cy="124" rx="13" ry="10" fill="${oscuro}"/>
        <path d="M232 82 L236 62 L246 80 Z" fill="${oscuro}"/>
        <circle cx="258" cy="92" r="4" fill="#1d120a"/>
        <path d="M216 90 C206 104 196 128 186 156 C198 132 210 112 228 96 Z" fill="#2b1a0c"/>
        <path d="M200 100 C214 92 230 86 240 82" stroke="#2b1a0c" stroke-width="7" fill="none" stroke-linecap="round"/>
        ${pata(80, 210, fase + 0.3, true)}${pata(196, 204, fase + 0.12, true)}
        <path d="M150 146 L156 218 M70 150 L66 214" stroke="#5c3519" stroke-width="6"/>
        <path d="M60 150 C110 140 160 140 200 150" stroke="#5c3519" stroke-width="8" fill="none"/>
        <path d="M250 104 L290 118" stroke="#5c3519" stroke-width="4"/>
        <path d="M248 100 C200 110 130 120 40 150" stroke="#3a2410" stroke-width="2.5" fill="none"/>
      </g>
    </g>`;
  }

  /** SVG de la diligencia; foto = dirección del avatar (sale en la ventana). */
  function svg(foto) {
    const n = ++contador;
    return `<svg class="diligencia-svg" viewBox="0 -40 1000 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <clipPath id="ventana-lurk-${n}"><rect x="172" y="122" width="96" height="84" rx="10"/></clipPath>
        <linearGradient id="caja-lurk-${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3321f"/><stop offset="1" stop-color="#6e170e"/></linearGradient>
        <radialGradient id="sombra-lurk-${n}"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="480" cy="352" rx="470" ry="22" fill="url(#sombra-lurk-${n})"/>
      ${caballo(590, -6, "#6b3d1c", "#4a2a12", 0.12)}
      <path d="M432 240 L600 236" stroke="#3a2410" stroke-width="9" stroke-linecap="round"/>
      <g class="caja-lurk">
        <rect x="70" y="38" width="250" height="14" rx="5" fill="#3a2410"/>
        <rect x="92" y="10" width="92" height="32" rx="5" fill="#8a5a2b" stroke="#3a2410" stroke-width="3"/>
        <rect x="190" y="18" width="70" height="24" rx="4" fill="#6b4a24" stroke="#3a2410" stroke-width="3"/>
        <path d="M110 10v32M150 10v32M206 18v24M244 18v24" stroke="#c9a15a" stroke-width="3"/>
        <path d="M60 52 Q52 150 72 262 L380 262 Q400 150 388 52 Z" fill="url(#caja-lurk-${n})" stroke="#3a1a0a" stroke-width="6"/>
        <path d="M76 72 Q70 150 86 246 L366 246 Q382 150 374 72 Z" fill="none" stroke="#e8b923" stroke-width="4"/>
        <rect x="160" y="110" width="120" height="108" rx="12" fill="#2b1a0c" stroke="#e8b923" stroke-width="4"/>
        <rect x="172" y="122" width="96" height="84" rx="10" fill="#e9d3a1"/>
        ${foto ? `<image href="${foto}" x="172" y="122" width="96" height="84" preserveAspectRatio="xMidYMid slice" clip-path="url(#ventana-lurk-${n})"/>` : `<g clip-path="url(#ventana-lurk-${n})"><circle cx="220" cy="156" r="20" fill="#3a2410"/><path d="M182 210 C186 180 254 180 258 210 Z" fill="#3a2410"/></g>`}
        <path d="M172 164 h96" stroke="#2b1a0c" stroke-width="3" opacity="0.35"/>
        <rect x="92" y="120" width="44" height="80" rx="6" fill="none" stroke="#e8b923" stroke-width="3"/>
        <rect x="302" y="120" width="44" height="80" rx="6" fill="none" stroke="#e8b923" stroke-width="3"/>
        <circle cx="214" cy="232" r="5" fill="#e8b923"/>
        <path d="M44 268 h360" stroke="#3a2410" stroke-width="10" stroke-linecap="round"/>
        <path d="M20 120 Q34 210 70 262" stroke="#3a2410" stroke-width="7" fill="none"/>
        <rect x="18" y="110" width="40" height="120" rx="8" fill="#5c3519" stroke="#3a2410" stroke-width="4"/>
        <path d="M388 70 L462 70 L452 150 L390 150" fill="#5c3519" stroke="#3a2410" stroke-width="5"/>
        <g>
          <path d="M412 70 C404 40 410 20 424 14 C440 20 446 40 440 70 Z" fill="#2b1a0c"/>
          <circle cx="426" cy="6" r="13" fill="#2b1a0c"/>
          <path d="M404 -2 L448 -2 L442 -10 Q426 -24 410 -10 Z" fill="#1d120a"/>
          <path d="M440 40 C470 30 520 40 600 150" stroke="#2b1a0c" stroke-width="4" fill="none"/>
          <path class="latigo" d="M420 30 C460 -20 520 -30 560 -10" stroke="#2b1a0c" stroke-width="3" fill="none" stroke-linecap="round"/>
        </g>
        <circle cx="398" cy="96" r="12" fill="#e8b923" stroke="#3a2410" stroke-width="4"/>
      </g>
      ${rueda(140, 282, 74, 14)}
      ${rueda(352, 296, 58, 12)}
      ${caballo(480, 8, "#8a5228", "#5e3518", 0)}
    </svg>`;
  }

  global.SeBusca = global.SeBusca || {};
  global.SeBusca.diligencia = { svg };
})(globalThis);
