// Ambientaciones de temporada: se ponen ENCIMA de cualquier tema (primavera,
// verano, otoño, invierno, lluvia, Halloween, Navidad, San Valentín…).
// Añaden partículas que caen sobre el cartel (flores, hojas, nieve, gotas,
// murciélagos…), adornos en las esquinas y, en invierno y Navidad, nieve
// encima del cartel. En «Automático» se elige sola según la fecha.
// Ajustes (generales, valen para todos los temas): ambiente, ambienteParticulas,
// ambienteAdornos, ambienteCreditos, ambienteEmojis.
(function (global) {
  "use strict";

  const AMBIENTES = {
    primavera: { nombre: "🌸 Primavera", caen: ["🌸", "🌼", "🌷", "🌸", "🦋"], esquinas: ["🌷", "🌸", "🌼", "🌷"], efecto: "flotar" },
    verano: { nombre: "☀️ Verano", caen: ["🏐", "🌴", "🍉", "😎", "🐚"], esquinas: ["🌴", "☀️", "🍉", "🏖️"], efecto: "rebotar" },
    otono: { nombre: "🍂 Otoño", caen: ["🍂", "🍁", "🍂", "🌰", "🍄"], esquinas: ["🍁", "🍂", "🍄", "🍁"], efecto: "hoja" },
    invierno: { nombre: "❄️ Invierno (nieve)", caen: ["❄️", "❅", "❆", "❄️"], esquinas: ["⛄", "❄️", "🧣", "❄️"], efecto: "nieve", techo: true },
    lluvia: { nombre: "🌧️ Lluvia", caen: [], esquinas: ["☔", "🌧️", "☂️", "💧"], efecto: "lluvia" },
    halloween: { nombre: "🎃 Halloween", caen: ["🦇", "🎃", "👻", "🍬", "🦇"], esquinas: ["🎃", "🕸️", "🕸️", "🎃"], efecto: "murcielago", telarana: true },
    navidad: { nombre: "🎄 Navidad", caen: ["❄️", "⭐", "🎁", "❄️", "❅"], esquinas: ["🎄", "🎁", "🎅", "⭐"], efecto: "nieve", techo: true },
    sanvalentin: { nombre: "💘 San Valentín", caen: ["💖", "💕", "❤️", "💘"], esquinas: ["💘", "🌹", "💝", "🌹"], efecto: "flotar" },
    anonuevo: { nombre: "🎆 Año nuevo", caen: ["🎉", "✨", "🎊", "🥂"], esquinas: ["🎆", "🍾", "🎇", "🥂"], efecto: "confeti" },
  };

  /** Ambientación que toca por fecha (modo automático). */
  function porFecha(fecha) {
    const d = fecha || new Date();
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    if (md >= 1226 || md <= 101) return md >= 1231 || md <= 101 ? "anonuevo" : "navidad";
    if (md >= 1201 || md <= 106) return "navidad";
    if (md >= 1020 && md <= 1102) return "halloween";
    if (md >= 210 && md <= 214) return "sanvalentin";
    if (md >= 321 && md <= 620) return "primavera";
    if (md >= 621 && md <= 922) return "verano";
    if (md >= 923 && md <= 1220) return "otono";
    return "invierno";
  }

  /** Id de la ambientación activa o "" si no hay ninguna. */
  function activa(t) {
    const modo = String((t && t.ambiente) || "no");
    if (modo === "no" || modo === "") return "";
    if (modo === "auto") return porFecha();
    return AMBIENTES[modo] || modo === "propia" ? modo : "";
  }

  function datos(id, t) {
    if (id === "propia") {
      const lista = String((t && t.ambienteEmojis) || "✨ 🎉").split(/\s+/).filter(Boolean).slice(0, 12);
      return { nombre: "Mi ambientación", caen: lista, esquinas: lista.slice(0, 4), efecto: "flotar" };
    }
    return AMBIENTES[id];
  }

  function span(clase, texto) {
    const s = document.createElement("span");
    s.className = clase;
    if (texto) s.textContent = texto;
    return s;
  }

  /** Lluvia de partículas dentro de `caja` (cartel o pantalla entera). */
  function particulas(caja, a, cuantas, alto) {
    const capa = span(`particulas-ambiente efecto-${a.efecto}`);
    const n = a.efecto === "lluvia" ? cuantas * 3 : cuantas;
    for (let i = 0; i < n; i++) {
      const p = span("particula", a.efecto === "lluvia" ? "" : a.caen[i % a.caen.length]);
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty("--dur", `${(a.efecto === "lluvia" ? 0.7 : 4) + Math.random() * (a.efecto === "lluvia" ? 0.5 : 4)}s`);
      p.style.animationDelay = `${(-Math.random() * 8).toFixed(2)}s`;
      p.style.setProperty("--tam", `${(a.efecto === "nieve" ? 14 : 22) + Math.random() * 18}px`);
      p.style.setProperty("--viento", `${Math.round((Math.random() - 0.5) * 120)}px`);
      if (alto) p.style.setProperty("--alto", `${alto}px`);
      capa.appendChild(p);
    }
    caja.appendChild(capa);
    return capa;
  }

  /** Decora un cartel recién creado con la ambientación activa. */
  function decorar(cartel, t) {
    const id = activa(t);
    if (!id) return "";
    const a = datos(id, t);
    if (!a) return "";
    cartel.classList.add("ambiente", "ambiente-" + id);
    if (t.ambienteAdornos !== "no") {
      const adornos = span("adornos-ambiente");
      if (a.techo) adornos.appendChild(span("techo-nieve"));
      if (a.telarana) adornos.appendChild(span("telarana"));
      ["si", "sd", "ii", "id"].forEach((pos, i) => adornos.appendChild(span(`adorno ${pos}`, a.esquinas[i % a.esquinas.length])));
      cartel.appendChild(adornos);
    }
    if (t.ambienteParticulas !== "no") particulas(cartel, a, 14, 900);
    return id;
  }

  /** Partículas por toda la pantalla (créditos). */
  function pantalla(t, caja) {
    const id = activa(t);
    if (!id || t.ambienteCreditos === "no") return "";
    const a = datos(id, t);
    if (a) particulas(caja || document.body, a, 40, global.innerHeight || 1080).classList.add("pantalla");
    return id;
  }

  global.KitAlertas = Object.assign(global.KitAlertas || {}, {
    ambientes: { AMBIENTES, porFecha, activa, decorar, pantalla },
  });
})(globalThis);
