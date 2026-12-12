// Lista de comandos del chat y carteles que se pueden probar, sacada de los
// ajustes que hay puestos ahora mismo (nombres de comandos, quién puede…).
// La usan la hoja rápida para mods, la guía viva y el modo ensayo.
(function (global) {
  "use strict";

  /** Comandos tal y como están configurados. `t` = textos mezclados. */
  function lista(t) {
    const c = (k, d) => String(t[k] || d).trim();
    const mods = t.castigosMods !== "no" ? "Emisión y mods" : "Solo quien emite";
    const out = [
      { id: "castigo", icono: "🔒", comando: c("comandoCastigo", "!castigo"), uso: "@usuario motivo", ejemplo: `${c("comandoCastigo", "!castigo")} @usuario por spoilear`, quien: mods, que: "Cartel de castigo. Sin @usuario castiga a quien habló justo antes.", activo: t.castigos !== "no", evento: { tipo: "castigo", usuario: "Spoileador", mensaje: "por spoilear el final" } },
      { id: "novas", icono: "⛓️", comando: c("comandoNoVas", "!novas"), uso: "@usuario motivo", ejemplo: `${c("comandoNoVas", "!novas")} @usuario a la fiesta`, quien: mods, que: "Cartel de «no vas» con cadena y candado.", activo: t.castigos !== "no", evento: { tipo: "novas", usuario: "Fiestero", mensaje: "a la fiesta" } },
      { id: "duelo", icono: "⚔️", comando: c("comandoDuelo", "!duelo"), uso: "@usuario", ejemplo: `${c("comandoDuelo", "!duelo")} @usuario`, quien: t.duelosQuien === "mods" ? "Emisión, mods y VIP" : "Todo el chat", que: `Duelo a suerte entre dos. Espera de ${Number(t.duelosEspera) || 60} s entre duelos.`, activo: t.duelos !== "no", evento: { tipo: "duelo", usuario: "Ana_Gamer", rival: "Pepe_Streams" } },
      { id: "lurk", icono: "🚀", comando: c("comandoLurk", "!lurk"), uso: "", ejemplo: c("comandoLurk", "!lurk"), quien: "Todo el chat", que: "Su foto cruza la pantalla en el vehículo del tema.", activo: t.lurk !== "no", evento: { tipo: "lurk", usuario: "Sombra_Silenciosa" } },
      { id: "nofoto", icono: "🙈", comando: c("comandoNoFoto", "!nofoto"), uso: "(@usuario)", ejemplo: c("comandoNoFoto", "!nofoto"), quien: "Cada cual para sí; emisión y mods con @usuario", que: "Deja de salir su foto en todo (sale una silueta).", activo: true },
      { id: "sifoto", icono: "🙂", comando: c("comandoSiFoto", "!sifoto"), uso: "(@usuario)", ejemplo: c("comandoSiFoto", "!sifoto"), quien: "Cada cual para sí; emisión y mods con @usuario", que: "Vuelve a salir su foto.", activo: true },
    ];
    let cumple = {};
    try { cumple = JSON.parse(localStorage.getItem("cumple.ajustes") || "{}") || {}; } catch (_e) { /* nada */ }
    if (cumple.activo !== false && cumple.autoinscripcion !== false) {
      const cc = String(cumple.comandoCumple || "!cumple").trim();
      out.push({ id: "cumple", icono: "🎂", comando: cc, uso: "15/03 · borrar", ejemplo: `${cc} 15/03`, quien: "Cada cual para sí", que: "Apunta su cumpleaños (solo día y mes) o lo borra con «borrar».", activo: true });
    }
    if (t.fianza !== "no") {
      out.push({ id: "fianzacmd", icono: "🗝️", comando: c("comandoFianza", "!fianza"), uso: "(@usuario)", ejemplo: c("comandoFianza", "!fianza"), quien: mods, que: "Libera al último castigado (o al indicado) sin gastar puntos.", activo: true, evento: { tipo: "fianza", usuario: "Spoileador", pagador: "MiCanal" } });
      out.push({ id: "fianza", icono: "🪙", comando: `«${c("recompensaFianza", "Pagar fianza")}»`, uso: "(puntos del canal)", ejemplo: c("recompensaFianza", "Pagar fianza"), quien: "Todo el chat, canjeando puntos", que: "Libera al último castigado y sale quién pagó.", activo: true, evento: { tipo: "fianza", usuario: "Spoileador", pagador: "Buen_Amigo" } });
    }
    return out;
  }

  /** Carteles para probar (guía viva y ensayo). */
  const CARTELES = [
    { id: "sub", icono: "📜", nombre: "Sub (Tier 1)", evento: { tipo: "nuevo", tier: "1000", usuario: "Recien_Llegado" } },
    { id: "plata", icono: "🥈", nombre: "Sub Tier 2 · 14 meses", evento: { tipo: "renovacion", tier: "2000", meses: 14, usuario: "Plata_Fiel" } },
    { id: "oro", icono: "🥇", nombre: "Sub Tier 3 · 36 meses", evento: { tipo: "renovacion", tier: "3000", meses: 36, usuario: "OroPuro" } },
    { id: "prime", icono: "👑", nombre: "Prime", evento: { tipo: "nuevo", tier: "1000", prime: true, usuario: "Corona_Morada" } },
    { id: "regalo", icono: "🎁", nombre: "Regalo de 5 subs", evento: { tipo: "regalo", tier: "1000", cantidad: 5, usuario: "Generoso" } },
    { id: "bits", icono: "💎", nombre: "Bits", evento: { tipo: "bits", bits: 1500, usuario: "Lluvia_De_Bits", mensaje: "¡Vamos!" } },
    { id: "follow", icono: "👋", nombre: "Follow", evento: { tipo: "follow", usuario: "Recien_Llegado" } },
    { id: "raid", icono: "🏴", nombre: "Raid", evento: { tipo: "raid", usuario: "BandaVecina", viewers: 87 } },
    { id: "vip", icono: "⭐", nombre: "VIP", evento: { tipo: "vip", usuario: "Estrella_Fiel" } },
    { id: "primero", icono: "🌅", nombre: "Primera persona del directo", evento: { tipo: "primero", usuario: "Madrugador_77" } },
  ];

  /** Manda un cartel de prueba a OBS (mismo equipo o vía Centro de mando). */
  function probarEnObs(evento) {
    const dato = JSON.stringify({ evento, t: Date.now() });
    try {
      localStorage.setItem("kitAlertas.prueba", dato);
      localStorage.setItem("kitAlertas.pruebaRemota", dato);
    } catch (_e) { /* sin sitio */ }
  }

  global.KitAlertas = global.KitAlertas || {};
  global.KitAlertas.comandos = { lista, CARTELES, probarEnObs };
})(globalThis);
