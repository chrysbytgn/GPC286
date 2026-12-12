// Vehículos del «!lurk», uno por tema: diligencia (Oeste), nave (espacio),
// dragón (fantasía), barco (piratas), moto (cyberpunk), fantasma (terror) y
// globo (básico). Todos miran a la derecha (cruzan de izquierda a derecha) y
// llevan la foto de quien se va. Si el streamer sube su propia imagen o GIF en
// Ajustes → Imágenes, se usa esa.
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
  function diligencia(foto) {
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

  /** Foto recortada (o silueta) dentro de un hueco. */
  function foto(url, n, forma, x, y, w, h) {
    return `<defs><clipPath id="hueco-${n}">${forma}</clipPath></defs>` + (url
      ? `<image href="${url}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#hueco-${n})"/>`
      : `<g clip-path="url(#hueco-${n})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c9c4b8"/><circle cx="${x + w / 2}" cy="${y + h * 0.42}" r="${w * 0.2}" fill="#3d3a35"/><ellipse cx="${x + w / 2}" cy="${y + h}" rx="${w * 0.38}" ry="${h * 0.34}" fill="#3d3a35"/></g>`);
  }
  const sombra = (n, cx, cy, rx) => `<defs><radialGradient id="sombra-${n}"><stop offset="0" stop-color="#000" stop-opacity="0.4"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="20" fill="url(#sombra-${n})"/>`;

  // Nave espacial con cúpula de cristal y llamas del motor.
  function nave(url) {
    const n = ++contador;
    return `<svg class="diligencia-svg" viewBox="0 -40 1000 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="casco-${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f1f7"/><stop offset=".5" stop-color="#9fb2c2"/><stop offset="1" stop-color="#4b5d6e"/></linearGradient>
        <radialGradient id="llama-${n}" cx="1" cy=".5" r="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#7fe7ff"/><stop offset="1" stop-color="#2a5cff" stop-opacity="0"/></radialGradient>
        <radialGradient id="cupula-${n}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e8fbff" stop-opacity=".9"/><stop offset="1" stop-color="#4fb6d8" stop-opacity=".35"/></radialGradient>
      </defs>
      <g class="llama"><ellipse cx="170" cy="190" rx="170" ry="46" fill="url(#llama-${n})"/></g>
      <g class="flota">
        <path d="M330 120 L250 40 L330 60 L420 130 Z" fill="#c3141b" stroke="#2b1a2a" stroke-width="5"/>
        <path d="M330 260 L250 340 L330 320 L420 250 Z" fill="#c3141b" stroke="#2b1a2a" stroke-width="5"/>
        <path d="M260 150 Q260 110 330 110 L720 120 Q930 150 960 190 Q930 230 720 260 L330 270 Q260 270 260 230 Z" fill="url(#casco-${n})" stroke="#2b3440" stroke-width="6"/>
        <path d="M300 200 H880" stroke="#2b3440" stroke-width="3" opacity=".5"/>
        <rect x="236" y="150" width="40" height="80" rx="10" fill="#4b5d6e" stroke="#2b3440" stroke-width="5"/>
        <circle cx="770" cy="190" r="9" fill="#ff5a5a"/><circle cx="800" cy="190" r="9" fill="#ffd34a"/><circle cx="830" cy="190" r="9" fill="#5aff9b"/>
        <ellipse cx="560" cy="130" rx="120" ry="92" fill="#1b2633" stroke="#2b3440" stroke-width="6"/>
        ${foto(url, n, '<ellipse cx="560" cy="130" rx="108" ry="80"/>', 452, 50, 216, 160)}
        <ellipse cx="560" cy="130" rx="108" ry="80" fill="url(#cupula-${n})"/>
        <path d="M480 90 Q520 62 570 60" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"/>
      </g>
    </svg>`;
  }

  // Dragón volando con alas que aletean y la foto en un escudo a su lomo.
  function dragon(url) {
    const n = ++contador;
    return `<svg class="diligencia-svg" viewBox="0 -40 1000 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="flota">
        <g class="ala ala-atras" style="transform-origin:470px 170px"><path d="M470 170 C420 40 330 -30 250 -20 C300 30 290 80 250 110 C320 100 360 130 380 170 Z" fill="#1f5a2a" stroke="#0f2e16" stroke-width="5"/></g>
        <path d="M120 230 C60 250 20 230 10 200 C40 220 80 214 120 196 Z" fill="#2f7a3a" stroke="#0f2e16" stroke-width="5"/>
        <path d="M120 200 C200 160 300 150 420 160 C540 150 620 160 700 120 C760 90 800 60 840 70 C890 80 920 110 930 140 C900 150 860 150 830 140 C780 170 740 230 640 250 C520 280 360 270 220 250 C180 245 140 235 120 230 Z" fill="#3b9a49" stroke="#0f2e16" stroke-width="6"/>
        <path d="M250 250 C300 270 420 280 560 262" stroke="#b9e6a0" stroke-width="14" fill="none" stroke-linecap="round" opacity=".7"/>
        <path d="M300 160 l14 -26 l14 26 M380 156 l14 -28 l14 28 M460 156 l14 -28 l14 28 M560 150 l14 -28 l14 28 M650 136 l14 -28 l14 28" fill="#e8b923" stroke="#0f2e16" stroke-width="3"/>
        <circle cx="868" cy="100" r="8" fill="#ffe14a" stroke="#0f2e16" stroke-width="3"/>
        <path d="M820 70 l-20 -40 l36 30 Z M850 70 l0 -44 l20 40 Z" fill="#e8b923" stroke="#0f2e16" stroke-width="3"/>
        <path d="M930 140 Q960 150 980 138" stroke="#ff7a1a" stroke-width="8" fill="none" class="fuego"/>
        <path d="M520 262 l-10 50 l26 -6 M640 246 l0 50 l24 -10" stroke="#0f2e16" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M470 90 L570 90 L570 160 Q570 210 520 228 Q470 210 470 160 Z" fill="#7a1d12" stroke="#e8b923" stroke-width="7"/>
        ${foto(url, n, '<path d="M482 102 L558 102 L558 158 Q558 198 520 214 Q482 198 482 158 Z"/>', 482, 102, 76, 112)}
        <g class="ala" style="transform-origin:520px 170px"><path d="M520 170 C500 20 420 -40 320 -40 C380 10 380 60 340 100 C420 90 470 120 470 170 Z" fill="#2f7a3a" stroke="#0f2e16" stroke-width="6"/><path d="M500 160 C470 80 430 30 360 -10 M480 160 C440 110 410 90 360 90" stroke="#0f2e16" stroke-width="4" fill="none"/></g>
      </g>
    </svg>`;
  }

  // Barco pirata sobre olas, con la foto en un ojo de buey.
  function barco(url) {
    const n = ++contador;
    return `<svg class="diligencia-svg" viewBox="0 -40 1000 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="balanceo" style="transform-origin:500px 300px">
        <path d="M470 -30 V250" stroke="#3a2410" stroke-width="12"/>
        <path d="M280 -10 Q470 20 470 30 L470 190 Q380 170 300 190 Q330 100 280 -10 Z" fill="#efe3c4" stroke="#3a2410" stroke-width="5"/>
        <path d="M480 0 Q660 20 700 40 Q660 130 690 200 Q560 180 480 200 Z" fill="#efe3c4" stroke="#3a2410" stroke-width="5"/>
        <circle cx="385" cy="90" r="30" fill="#1f2b33"/><circle cx="375" cy="85" r="7" fill="#efe3c4"/><circle cx="395" cy="85" r="7" fill="#efe3c4"/><path d="M360 125 L410 140 M410 125 L360 140" stroke="#1f2b33" stroke-width="7" stroke-linecap="round"/>
        <path d="M470 -30 L540 -20 L470 -6 Z" fill="#1f2b33"/>
        <path d="M120 230 L880 230 L800 330 Q500 350 200 330 Z" fill="#6b3d1c" stroke="#2b1609" stroke-width="7"/>
        <path d="M150 260 H860 M180 296 H830" stroke="#2b1609" stroke-width="4" opacity=".6"/>
        <path d="M800 230 L960 200 L950 214 L820 246 Z" fill="#6b3d1c" stroke="#2b1609" stroke-width="5"/>
        <circle cx="590" cy="280" r="40" fill="#c99a1a" stroke="#2b1609" stroke-width="6"/>
        ${foto(url, n, '<circle cx="590" cy="280" r="31"/>', 559, 249, 62, 62)}
        <circle cx="300" cy="282" r="14" fill="#1f2b33" stroke="#c99a1a" stroke-width="4"/><circle cx="420" cy="282" r="14" fill="#1f2b33" stroke="#c99a1a" stroke-width="4"/><circle cx="720" cy="282" r="14" fill="#1f2b33" stroke="#c99a1a" stroke-width="4"/>
      </g>
      <g class="olas"><path d="M0 340 Q60 310 120 340 T240 340 T360 340 T480 340 T600 340 T720 340 T840 340 T960 340 T1080 340 V400 H0 Z" fill="#1d5f8a" opacity=".9"/><path d="M0 352 Q60 330 120 352 T240 352 T360 352 T480 352 T600 352 T720 352 T840 352 T960 352 T1080 352" stroke="#e6f6ff" stroke-width="5" fill="none"/></g>
    </svg>`;
  }

  // Moto voladora de neón con el piloto (la foto en el casco).
  function moto(url) {
    const n = ++contador;
    return `<svg class="diligencia-svg" viewBox="0 -40 1000 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><filter id="neon-${n}"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <g class="llama"><path d="M0 250 L220 236 L220 270 Z" fill="#ff2bd6" opacity=".55"/><path d="M60 254 L220 246 L220 262 Z" fill="#fff" opacity=".7"/></g>
      <g class="flota">
        <path d="M220 230 Q260 180 400 176 L700 170 Q860 170 920 230 Q880 280 700 282 L330 282 Q240 280 220 230 Z" fill="#14082b" stroke="#20f0ff" stroke-width="7" filter="url(#neon-${n})"/>
        <path d="M300 250 H860" stroke="#ff2bd6" stroke-width="6" filter="url(#neon-${n})"/>
        <path d="M720 176 L800 110 L840 116 L780 182" fill="#14082b" stroke="#20f0ff" stroke-width="5"/>
        <path d="M470 176 Q490 100 560 92 L640 96 Q660 140 640 176 Z" fill="#2a1450" stroke="#ff2bd6" stroke-width="5"/>
        <circle cx="560" cy="40" r="62" fill="#14082b" stroke="#20f0ff" stroke-width="7" filter="url(#neon-${n})"/>
        ${foto(url, n, '<circle cx="560" cy="40" r="52"/>', 508, -12, 104, 104)}
        <path d="M520 20 H612" stroke="#ff2bd6" stroke-width="8" opacity=".75"/>
        <ellipse cx="360" cy="300" rx="90" ry="12" fill="#20f0ff" opacity=".5" filter="url(#neon-${n})"/>
        <ellipse cx="760" cy="300" rx="90" ry="12" fill="#20f0ff" opacity=".5" filter="url(#neon-${n})"/>
      </g>
    </svg>`;
  }

  // Fantasma de sábana que flota, con la foto en la cara.
  function fantasma(url) {
    const n = ++contador;
    return `<svg class="diligencia-svg" viewBox="0 -40 1000 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><radialGradient id="aura-${n}"><stop offset="0" stop-color="#b8ff9a" stop-opacity=".45"/><stop offset="1" stop-color="#b8ff9a" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="560" cy="170" rx="330" ry="220" fill="url(#aura-${n})"/>
      <g class="flota">
        <path d="M400 140 Q400 -20 560 -20 Q720 -20 720 140 L740 330 Q700 300 680 340 Q650 300 620 344 Q590 300 560 344 Q530 300 500 344 Q470 300 440 340 Q420 300 380 330 Z" fill="#f2f0ea" stroke="#3d3a35" stroke-width="6"/>
        <path d="M400 200 Q300 200 250 150 Q330 180 400 170 M720 200 Q800 190 840 140 Q790 190 720 172" fill="#f2f0ea" stroke="#3d3a35" stroke-width="5"/>
        <circle cx="560" cy="110" r="84" fill="#1a1410"/>
        ${foto(url, n, '<circle cx="560" cy="110" r="76"/>', 484, 34, 152, 152)}
        <circle cx="560" cy="110" r="76" fill="#b8ff9a" opacity=".18"/>
        <path d="M120 200 Q200 180 300 200" stroke="#f2f0ea" stroke-width="10" fill="none" stroke-linecap="round" opacity=".35"/>
        <path d="M60 260 Q180 240 330 262" stroke="#f2f0ea" stroke-width="10" fill="none" stroke-linecap="round" opacity=".2"/>
      </g>
    </svg>`;
  }

  // Globo aerostático con la foto en la cesta.
  function globo(url) {
    const n = ++contador;
    return `<svg class="diligencia-svg" viewBox="0 -40 1000 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="flota">
        <path d="M500 -36 C380 -36 330 60 360 140 C380 190 440 230 470 260 L530 260 C560 230 620 190 640 140 C670 60 620 -36 500 -36 Z" fill="#7c5cff" stroke="#2b1f66" stroke-width="6"/>
        <path d="M500 -36 C450 -36 430 60 450 140 C460 190 480 230 490 260 M500 -36 C550 -36 570 60 550 140 C540 190 520 230 510 260" fill="none" stroke="#fff" stroke-width="6" opacity=".6"/>
        <path d="M360 120 H640" stroke="#ffcf4a" stroke-width="16" opacity=".85"/>
        <path d="M470 260 L452 300 M530 260 L548 300" stroke="#2b1f66" stroke-width="4"/>
        <rect x="440" y="300" width="120" height="86" rx="14" fill="#c98a4a" stroke="#5a3410" stroke-width="6"/>
        <circle cx="500" cy="300" r="40" fill="#fff" stroke="#2b1f66" stroke-width="6"/>
        ${foto(url, n, '<circle cx="500" cy="300" r="33"/>', 467, 267, 66, 66)}
      </g>
    </svg>`;
  }

  const VEHICULOS = { diligencia, nave, dragon, barco, moto, fantasma, globo };
  const NOMBRES = { diligencia: "Diligencia", nave: "Nave espacial", dragon: "Dragón", barco: "Barco pirata", moto: "Moto de neón", fantasma: "Fantasma", globo: "Globo" };

  /** SVG del vehículo (si no existe, la diligencia). */
  function svg(tipo, url) {
    return (VEHICULOS[tipo] || diligencia)(url || "");
  }

  global.KitAlertas = global.KitAlertas || {};
  global.KitAlertas.vehiculos = { svg, NOMBRES };
})(globalThis);
