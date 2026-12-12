// Sonidos de los carteles: uno por tier (y Prime) con su volumen.
// Los sonidos incluidos se generan con Web Audio, sin archivos.
// Un sonido propio (MP3/WAV/OGG) se guarda en el almacenamiento de OBS.
(function (global) {
  "use strict";

  const SONIDOS = {
    campana: "🤠 Campana del saloon",
    monedas: "Lluvia de monedas",
    disparo: "🤠 Disparo de revólver",
    silbido: "🤠 Silbido del Oeste",
    espuelas: "🤠 Espuelas",
    cerrojo: "Puerta de la cárcel",
    cadenas: "Cadenas y candado",
    estampida: "🤠 Estampida de caballos",
    radar: "🚀 Radar",
    laser: "🚀 Disparo láser",
    teletransporte: "🚀 Teletransporte",
    despegue: "🚀 Despegue",
    alarma: "🚀 Alarma de la nave",
    fanfarria: "🐉 Fanfarria real",
    espada: "🐉 Choque de espadas",
    magia: "🐉 Hechizo mágico",
    cuerno: "🐉 Cuerno de guerra",
    campanaBarco: "🏴‍☠️ Campana del barco",
    canonazo: "🏴‍☠️ Cañonazo",
    cofre: "🏴‍☠️ Cofre del tesoro",
    olas: "🏴‍☠️ Olas",
    datos: "🌆 Pitidos de datos",
    sinte: "🌆 Sintetizador",
    bajo: "🌆 Bajo electrónico",
    glitch: "🌆 Glitch",
    campanada: "👻 Campanada de iglesia",
    latido: "👻 Latido",
    chirrido: "👻 Puerta que chirría",
    viento: "👻 Viento fantasma",
    trueno: "👻 Trueno",
    exito: "✨ Aviso alegre",
    pop: "✨ Pop",
    propio: "Mi propio sonido",
    ninguno: "Sin sonido",
  };
  const CLAVES = ["1", "2", "3", "Prime", "Follow", "Bits", "Castigo", "NoVas", "Raid", "Duelo", "Fianza", "Vip", "Primero", "Aniversario", "Apuesta", "Lurk"];
  const PREFIJO = "kitAlertas.sonido.";

  let ctx = null;
  function contexto() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tono(c, salida, { f, f2, tipo, inicio, dur, vol }) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tipo || "sine";
    o.frequency.setValueAtTime(f, inicio);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, inicio + dur);
    g.gain.setValueAtTime(0.0001, inicio);
    g.gain.exponentialRampToValueAtTime(vol, inicio + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
    o.connect(g).connect(salida);
    o.start(inicio);
    o.stop(inicio + dur + 0.05);
  }

  function ruido(c, salida, { inicio, dur, vol, filtro, frec }) {
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = c.createBufferSource();
    s.buffer = buf;
    const bq = c.createBiquadFilter();
    bq.type = filtro || "lowpass";
    bq.frequency.value = frec || 1200;
    const g = c.createGain();
    g.gain.value = vol;
    s.connect(bq).connect(g).connect(salida);
    s.start(inicio);
  }

  const SINTES = {
    campana(c, out, t) {
      [[880, 0.5, 2.4], [1760, 0.25, 1.6], [2420, 0.18, 1.1], [3300, 0.08, 0.7]].forEach(([f, v, d]) => {
        tono(c, out, { f, inicio: t, dur: d, vol: v });
        tono(c, out, { f, inicio: t + 0.45, dur: d, vol: v * 0.7 });
      });
    },
    monedas(c, out, t) {
      for (let i = 0; i < 14; i++) {
        const ti = t + i * 0.07 + Math.random() * 0.04;
        const f = 2200 + Math.random() * 1600;
        tono(c, out, { f, inicio: ti, dur: 0.18, vol: 0.25, tipo: "triangle" });
        tono(c, out, { f: f * 1.5, inicio: ti + 0.02, dur: 0.12, vol: 0.12 });
      }
    },
    disparo(c, out, t) {
      ruido(c, out, { inicio: t, dur: 0.5, vol: 1.6, frec: 1800 });
      tono(c, out, { f: 140, f2: 40, inicio: t, dur: 0.35, vol: 0.9 });
      // Eco del cañón
      ruido(c, out, { inicio: t + 0.32, dur: 0.6, vol: 0.45, frec: 700 });
      // Bala que rebota
      tono(c, out, { f: 2600, f2: 900, inicio: t + 0.12, dur: 0.6, vol: 0.12 });
    },
    silbido(c, out, t) {
      tono(c, out, { f: 1100, f2: 1900, inicio: t, dur: 0.35, vol: 0.35 });
      tono(c, out, { f: 1900, f2: 1300, inicio: t + 0.42, dur: 0.7, vol: 0.35 });
    },
    estampida(c, out, t) {
      // Galope: grupos de tres golpes graves que se acercan.
      for (let i = 0; i < 8; i++) {
        const base = t + i * 0.32;
        const vol = 0.3 + i * 0.09;
        [0, 0.08, 0.16].forEach((d) => {
          tono(c, out, { f: 70 + Math.random() * 20, f2: 40, inicio: base + d, dur: 0.12, vol });
          ruido(c, out, { inicio: base + d, dur: 0.06, vol: vol * 0.6, frec: 500 });
        });
      }
      tono(c, out, { f: 600, f2: 900, inicio: t + 2.4, dur: 0.5, vol: 0.2, tipo: "sawtooth" });
    },
    cerrojo(c, out, t) {
      // Rejas que caen y portazo metálico.
      ruido(c, out, { inicio: t, dur: 0.25, vol: 0.5, filtro: "bandpass", frec: 2500 });
      tono(c, out, { f: 90, f2: 55, inicio: t + 0.25, dur: 0.5, vol: 0.9, tipo: "square" });
      ruido(c, out, { inicio: t + 0.25, dur: 0.7, vol: 1.2, frec: 900 });
      [620, 935, 1410].forEach((f) => tono(c, out, { f, inicio: t + 0.27, dur: 0.9, vol: 0.12, tipo: "triangle" }));
      tono(c, out, { f: 2200, inicio: t + 0.9, dur: 0.08, vol: 0.2, tipo: "square" });
    },
    cadenas(c, out, t) {
      for (let i = 0; i < 9; i++) {
        const ti = t + i * 0.06 + Math.random() * 0.03;
        ruido(c, out, { inicio: ti, dur: 0.07, vol: 0.5, filtro: "bandpass", frec: 3000 + Math.random() * 2500 });
        tono(c, out, { f: 1800 + Math.random() * 1500, inicio: ti, dur: 0.12, vol: 0.06, tipo: "triangle" });
      }
      // Clic del candado
      ruido(c, out, { inicio: t + 0.75, dur: 0.05, vol: 1, filtro: "highpass", frec: 1500 });
      tono(c, out, { f: 1200, inicio: t + 0.75, dur: 0.06, vol: 0.3, tipo: "square" });
      ruido(c, out, { inicio: t + 0.83, dur: 0.05, vol: 0.8, filtro: "highpass", frec: 2500 });
    },
    // --- Espacio ---
    radar(c, out, t) {
      [0, 0.5].forEach((d) => { tono(c, out, { f: 1320, inicio: t + d, dur: 0.6, vol: 0.35 }); tono(c, out, { f: 2640, inicio: t + d, dur: 0.3, vol: 0.08 }); });
    },
    laser(c, out, t) {
      [0, 0.22, 0.44].forEach((d) => tono(c, out, { f: 2400, f2: 180, inicio: t + d, dur: 0.2, vol: 0.3, tipo: "sawtooth" }));
    },
    teletransporte(c, out, t) {
      for (let i = 0; i < 16; i++) tono(c, out, { f: 300 + i * 120, inicio: t + i * 0.05, dur: 0.18, vol: 0.12, tipo: "triangle" });
      tono(c, out, { f: 200, f2: 2400, inicio: t, dur: 0.9, vol: 0.12, tipo: "sine" });
    },
    despegue(c, out, t) {
      ruido(c, out, { inicio: t, dur: 2.4, vol: 0.9, frec: 500 });
      tono(c, out, { f: 60, f2: 220, inicio: t, dur: 2.2, vol: 0.4, tipo: "sawtooth" });
    },
    alarma(c, out, t) {
      for (let i = 0; i < 3; i++) tono(c, out, { f: 600, f2: 900, inicio: t + i * 0.42, dur: 0.38, vol: 0.25, tipo: "square" });
    },
    // --- Fantasía ---
    fanfarria(c, out, t) {
      [[523, 0, 0.18], [523, 0.2, 0.12], [659, 0.34, 0.18], [784, 0.54, 0.6]].forEach(([f, d, l]) => {
        tono(c, out, { f, inicio: t + d, dur: l, vol: 0.25, tipo: "sawtooth" });
        tono(c, out, { f: f * 2, inicio: t + d, dur: l, vol: 0.06, tipo: "square" });
      });
    },
    espada(c, out, t) {
      [0, 0.3].forEach((d) => {
        ruido(c, out, { inicio: t + d, dur: 0.08, vol: 0.8, filtro: "highpass", frec: 3000 });
        [2100, 3170, 4400].forEach((f) => tono(c, out, { f, inicio: t + d, dur: 0.9, vol: 0.07, tipo: "triangle" }));
      });
    },
    magia(c, out, t) {
      [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => tono(c, out, { f, inicio: t + i * 0.08, dur: 0.9, vol: 0.12 }));
    },
    cuerno(c, out, t) {
      tono(c, out, { f: 146, f2: 164, inicio: t, dur: 1.4, vol: 0.4, tipo: "sawtooth" });
      tono(c, out, { f: 220, f2: 246, inicio: t + 0.05, dur: 1.3, vol: 0.15, tipo: "sawtooth" });
    },
    // --- Piratas ---
    campanaBarco(c, out, t) {
      [0, 0.32, 1.0, 1.32].forEach((d) => [[1200, 0.35, 1.2], [2650, 0.12, 0.8]].forEach(([f, v, l]) => tono(c, out, { f, inicio: t + d, dur: l, vol: v })));
    },
    canonazo(c, out, t) {
      tono(c, out, { f: 90, f2: 30, inicio: t, dur: 0.8, vol: 1 });
      ruido(c, out, { inicio: t, dur: 1.4, vol: 1.6, frec: 600 });
    },
    cofre(c, out, t) {
      tono(c, out, { f: 180, f2: 260, inicio: t, dur: 0.5, vol: 0.2, tipo: "sawtooth" });
      SINTES.monedas(c, out, t + 0.45);
    },
    olas(c, out, t) {
      [0, 1.1].forEach((d) => ruido(c, out, { inicio: t + d, dur: 1.6, vol: 0.7, frec: 900 }));
    },
    // --- Cyberpunk ---
    datos(c, out, t) {
      for (let i = 0; i < 10; i++) tono(c, out, { f: 800 + Math.round(Math.random() * 6) * 300, inicio: t + i * 0.06, dur: 0.05, vol: 0.18, tipo: "square" });
    },
    sinte(c, out, t) {
      [220, 277, 330, 440, 554, 659, 880].forEach((f, i) => tono(c, out, { f, inicio: t + i * 0.09, dur: 0.3, vol: 0.14, tipo: "sawtooth" }));
    },
    bajo(c, out, t) {
      tono(c, out, { f: 110, f2: 40, inicio: t, dur: 1.2, vol: 0.8, tipo: "sawtooth" });
      tono(c, out, { f: 55, inicio: t, dur: 1.2, vol: 0.6 });
    },
    glitch(c, out, t) {
      for (let i = 0; i < 8; i++) {
        const ti = t + i * 0.07;
        if (i % 2) ruido(c, out, { inicio: ti, dur: 0.05, vol: 0.6, filtro: "bandpass", frec: 1500 + Math.random() * 3000 });
        else tono(c, out, { f: 200 + Math.random() * 2000, inicio: ti, dur: 0.05, vol: 0.2, tipo: "square" });
      }
    },
    // --- Terror ---
    campanada(c, out, t) {
      [[110, 0.6, 3], [220, 0.3, 2.4], [262, 0.2, 2], [440, 0.1, 1.4]].forEach(([f, v, l]) => tono(c, out, { f, inicio: t, dur: l, vol: v }));
    },
    latido(c, out, t) {
      [0, 0.22, 0.9, 1.12].forEach((d, i) => tono(c, out, { f: i % 2 ? 50 : 65, f2: 35, inicio: t + d, dur: 0.18, vol: 0.9 }));
    },
    chirrido(c, out, t) {
      tono(c, out, { f: 420, f2: 900, inicio: t, dur: 1.1, vol: 0.15, tipo: "sawtooth" });
      tono(c, out, { f: 600, f2: 380, inicio: t + 0.5, dur: 0.8, vol: 0.12, tipo: "sawtooth" });
    },
    viento(c, out, t) {
      ruido(c, out, { inicio: t, dur: 2.2, vol: 0.5, filtro: "bandpass", frec: 700 });
      tono(c, out, { f: 300, f2: 500, inicio: t, dur: 2, vol: 0.06 });
    },
    trueno(c, out, t) {
      ruido(c, out, { inicio: t, dur: 0.15, vol: 1.6, filtro: "highpass", frec: 2000 });
      ruido(c, out, { inicio: t + 0.1, dur: 2.4, vol: 1.4, frec: 300 });
    },
    // --- Básico ---
    exito(c, out, t) {
      [659, 784, 1047].forEach((f, i) => tono(c, out, { f, inicio: t + i * 0.1, dur: 0.5, vol: 0.25, tipo: "triangle" }));
    },
    pop(c, out, t) {
      tono(c, out, { f: 300, f2: 900, inicio: t, dur: 0.12, vol: 0.4 });
    },
    espuelas(c, out, t) {
      for (let i = 0; i < 4; i++) {
        const ti = t + i * 0.32;
        ruido(c, out, { inicio: ti, dur: 0.12, vol: 0.6, filtro: "highpass", frec: 5000 });
        tono(c, out, { f: 3800, inicio: ti, dur: 0.25, vol: 0.12, tipo: "triangle" });
        tono(c, out, { f: 5200, inicio: ti + 0.03, dur: 0.2, vol: 0.08 });
      }
    },
  };

  function claveDe(cartel) {
    if (cartel && cartel.tipo === "follow") return "Follow";
    if (cartel && cartel.tipo === "bits") return "Bits";
    if (cartel && cartel.tipo === "castigo") return "Castigo";
    if (cartel && cartel.tipo === "raid") return "Raid";
    if (cartel && cartel.tipo === "duelo") return "Duelo";
    if (cartel && cartel.tipo === "fianza") return "Fianza";
    if (cartel && (cartel.tipo === "vip" || cartel.tipo === "vipnuevo")) return "Vip";
    if (cartel && cartel.tipo === "novas") return "NoVas";
    if (cartel && cartel.tipo === "primero") return "Primero";
    if (cartel && cartel.tipo === "aniversario") return "Aniversario";
    if (cartel && (cartel.tipo === "apuesta" || cartel.tipo === "apuestainicio")) return "Apuesta";
    if (cartel && cartel.tipo === "lurk") return "Lurk";
    if (cartel && cartel.estilo && cartel.estilo.includes("prime")) return "Prime";
    return String((cartel && cartel.tier) || 1);
  }

  function leerArchivo(clave) {
    try {
      return localStorage.getItem(PREFIJO + clave) || "";
    } catch (_e) {
      return "";
    }
  }
  function guardarArchivo(clave, dataUrl) {
    if (dataUrl) localStorage.setItem(PREFIJO + clave, dataUrl);
    else localStorage.removeItem(PREFIJO + clave);
  }

  /** Reproduce un sonido por nombre (o URL) con volumen de 0 a 1. */
  function reproducir(nombre, volumen, clave) {
    const v = Math.max(0, Math.min(1, Number(volumen)));
    if (!nombre || nombre === "ninguno" || v === 0) return;
    if (SINTES[nombre]) {
      const c = contexto();
      if (!c) return;
      const g = c.createGain();
      g.gain.value = v * 0.8;
      g.connect(c.destination);
      SINTES[nombre](c, g, c.currentTime + 0.03);
      return;
    }
    const src = nombre === "propio" ? leerArchivo(clave) : nombre;
    if (!src) return;
    try {
      const audio = new Audio(src);
      audio.volume = v;
      audio.play().catch(() => {});
    } catch (_e) { /* sin sonido */ }
  }

  /** Sonido del cartel según los ajustes guardados. */
  function sonarCartel(cartel, textos) {
    const t = global.KitAlertas.mezclarTextos(textos);
    const clave = claveDe(cartel);
    reproducir(t["sonido" + clave], Number(t["volumen" + clave]) / 100, clave);
  }

  global.KitAlertas = Object.assign(global.KitAlertas || {}, {
    sonidos: { SONIDOS, CLAVES, reproducir, sonarCartel, leerArchivo, guardarArchivo, claveDe },
  });
})(globalThis);
