// Ambientaciones de temporada: adornos y partículas que se ponen ENCIMA del
// estilo del Oeste sin cambiarlo (primavera, verano, otoño, invierno y fiestas).
// Ajustes: temporadaModo ("auto", "no" o el nombre de un tema), temporadaFechas,
// temporadaIntensidad (baja/media/alta), temporadaParticulas y temporadaCreditos.
(function (global) {
  "use strict";

  const TEMAS = {
    anonuevo: { nombre: "Año Nuevo", particulas: ["✨", "🎉", "🎊", "⭐"], mov: "caer", esquinas: ["🎆", "🥂"], extra: "confeti" },
    navidad: { nombre: "Navidad", particulas: ["❄️", "❄", "✦"], mov: "caer", esquinas: ["🎄", "🎁"], extra: "luces gorro" },
    halloween: { nombre: "Halloween", particulas: ["🦇", "🍂", "👻"], mov: "flotar", esquinas: ["🎃", "👻"], extra: "telarana" },
    sanvalentin: { nombre: "San Valentín", particulas: ["❤️", "💕", "🌹"], mov: "subir", esquinas: ["💘", "🌹"], extra: "" },
    primavera: { nombre: "Primavera", particulas: ["🌸", "🌼", "🌷", "🦋"], mov: "caer", esquinas: ["🌸", "🌼"], extra: "guirnalda" },
    verano: { nombre: "Verano", particulas: ["🏐", "🌴", "🍉", "🕶️"], mov: "botar", esquinas: ["🕶️", "🏖️"], extra: "sol" },
    otono: { nombre: "Otoño", particulas: ["🍂", "🍁", "🍃"], mov: "caer", esquinas: ["🍁", "🍄"], extra: "" },
    invierno: { nombre: "Invierno", particulas: ["❄️", "❄", "💧"], mov: "caer", esquinas: ["⛄", "❄️"], extra: "lluvia" },
  };
  // Orden de prioridad: las fiestas ganan a las estaciones.
  const FECHAS = [
    "anonuevo 30/12-02/01",
    "navidad 15/12-06/01",
    "halloween 24/10-01/11",
    "sanvalentin 12/02-15/02",
    "primavera 21/03-20/06",
    "verano 21/06-22/09",
    "otono 23/09-20/12",
    "invierno 21/12-20/03",
  ].join("\n");

  /** Lee «tema DD/MM-DD/MM» (una por línea). Las líneas mal escritas se ignoran. */
  function leerFechas(texto) {
    const lista = [];
    String(texto || FECHAS).split(/\n|;/).forEach((linea) => {
      const m = linea.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
        .match(/^([a-z]+)\s+(\d{1,2})\/(\d{1,2})\s*-\s*(\d{1,2})\/(\d{1,2})$/);
      if (!m || !TEMAS[m[1]]) return;
      lista.push({ tema: m[1], desde: Number(m[3]) * 100 + Number(m[2]), hasta: Number(m[5]) * 100 + Number(m[4]) });
    });
    return lista;
  }
  /** Tema que toca en una fecha (o "" si ninguno). */
  function temaDeFecha(fecha, texto) {
    const d = fecha ? new Date(fecha) : new Date();
    const hoy = (d.getMonth() + 1) * 100 + d.getDate();
    for (const r of leerFechas(texto)) {
      const dentro = r.desde <= r.hasta ? hoy >= r.desde && hoy <= r.hasta : hoy >= r.desde || hoy <= r.hasta;
      if (dentro) return r.tema;
    }
    return "";
  }
  /** Tema activo según los ajustes. */
  function temaActivo(t, fecha) {
    const modo = String((t && t.temporadaModo) || "auto");
    if (modo === "no") return "";
    if (TEMAS[modo]) return modo;
    return temaDeFecha(fecha, t && t.temporadaFechas);
  }
  const CUANTAS = { baja: 8, media: 16, alta: 28 };

  function particulas(caja, tema, t, factor) {
    if (t.temporadaParticulas === "no") return;
    const T = TEMAS[tema];
    const n = Math.round((CUANTAS[t.temporadaIntensidad] || CUANTAS.media) * (factor || 1));
    const capa = document.createElement("div");
    capa.className = `temporada-particulas mov-${T.mov}${T.extra.includes("lluvia") ? " con-lluvia" : ""}`;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      const lluvia = T.extra.includes("lluvia") && i % 3 === 0;
      p.className = lluvia ? "gota" : "particula";
      if (!lluvia) p.textContent = T.particulas[i % T.particulas.length];
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty("--tam", (0.6 + Math.random() * 0.8).toFixed(2));
      p.style.setProperty("--giro", `${Math.round(Math.random() * 720 - 360)}deg`);
      p.style.setProperty("--deriva", `${Math.round(Math.random() * 80 - 40)}px`);
      p.style.animationDelay = `${(Math.random() * 4).toFixed(2)}s`;
      p.style.animationDuration = `${(lluvia ? 0.9 : 3.5) + Math.random() * (lluvia ? 0.6 : 3)}s`;
      capa.appendChild(p);
    }
    caja.appendChild(capa);
  }

  /** Decora un cartel con el tema que toque. Devuelve el tema usado ("" si ninguno). */
  function decorar(cartel, t, fecha) {
    const tema = temaActivo(t, fecha);
    if (!tema) return "";
    const T = TEMAS[tema];
    cartel.classList.add("temporada", "tema-" + tema);
    const adornos = document.createElement("div");
    adornos.className = "temporada-adornos";
    T.esquinas.forEach((e, i) => {
      const s = document.createElement("span");
      s.className = `esquina e${i}`;
      s.textContent = e;
      adornos.appendChild(s);
    });
    if (T.extra.includes("luces")) {
      const luces = document.createElement("div");
      luces.className = "luces";
      for (let i = 0; i < 11; i++) luces.appendChild(document.createElement("i"));
      adornos.appendChild(luces);
    }
    if (T.extra.includes("gorro")) adornos.appendChild(Object.assign(document.createElement("div"), { className: "gorro" }));
    if (T.extra.includes("guirnalda")) {
      const g = document.createElement("div");
      g.className = "guirnalda";
      g.textContent = "🌸🌿🌼🌿🌷🌿🌸🌿🌼";
      adornos.appendChild(g);
    }
    if (T.extra.includes("telarana")) adornos.appendChild(Object.assign(document.createElement("div"), { className: "telarana", textContent: "🕸️" }));
    if (T.extra.includes("sol")) adornos.appendChild(Object.assign(document.createElement("div"), { className: "sol", textContent: "☀️" }));
    cartel.appendChild(adornos);
    particulas(cartel, tema, t);
    return tema;
  }

  /** Partículas a pantalla completa (créditos). */
  function ambientarPagina(t, fecha) {
    if (t.temporadaCreditos === "no") return "";
    const tema = temaActivo(t, fecha);
    if (!tema) return "";
    const caja = document.createElement("div");
    caja.className = "temporada-pagina";
    document.body.appendChild(caja);
    particulas(caja, tema, { ...t, temporadaParticulas: "si" }, 2);
    return tema;
  }

  global.SeBusca = Object.assign(global.SeBusca || {}, {
    temporada: { TEMAS, FECHAS, leerFechas, temaDeFecha, temaActivo, decorar, ambientarPagina },
  });
})(globalThis);
