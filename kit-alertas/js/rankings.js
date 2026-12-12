// Rankings del día, del mes y del año para el Centro de mando.
// - Subs, bits, regalos, castigos y duelos salen del historial de carteles.
// - Mensajes y emotes del chat se van sumando aquí mientras la alerta está
//   conectada (kitAlertas.chat.archivo), por día (45 días), mes (24) y año.
(function (global) {
  "use strict";
  const CLAVE = "kitAlertas.chat.archivo";
  const DIAS = 45;
  const MESES = 24;

  const dosCifras = (n) => String(n).padStart(2, "0");
  /** Claves de una fecha: { dia: "2026-12-12", mes: "2026-12", ano: "2026" }. */
  function claves(fecha) {
    const f = fecha ? new Date(fecha) : new Date();
    const ano = String(f.getFullYear());
    const mes = `${ano}-${dosCifras(f.getMonth() + 1)}`;
    return { dia: `${mes}-${dosCifras(f.getDate())}`, mes, ano };
  }

  function leerArchivo() {
    try {
      const a = JSON.parse(localStorage.getItem(CLAVE)) || {};
      return { dia: a.dia || {}, mes: a.mes || {}, ano: a.ano || {} };
    } catch (_e) {
      return { dia: {}, mes: {}, ano: {} };
    }
  }

  function recortar(tabla, maximo) {
    Object.keys(tabla).sort().slice(0, Math.max(0, Object.keys(tabla).length - maximo)).forEach((k) => delete tabla[k]);
  }

  let archivo = null;
  let temporizador = null;
  /** Suma un mensaje del chat (con sus emotes) al archivo. */
  function anotarChat(login, nombre, emotes, fecha) {
    if (!archivo) archivo = leerArchivo();
    const k = claves(fecha);
    const l = String(login).toLowerCase();
    for (const periodo of ["dia", "mes", "ano"]) {
      const tabla = archivo[periodo][k[periodo]] || (archivo[periodo][k[periodo]] = {});
      const u = tabla[l] || (tabla[l] = [nombre || l, 0, 0]);
      u[0] = nombre || u[0];
      u[1]++;
      u[2] += Number(emotes) || 0;
    }
    if (!temporizador) {
      temporizador = setTimeout(() => {
        temporizador = null;
        recortar(archivo.dia, DIAS);
        recortar(archivo.mes, MESES);
        try { localStorage.setItem(CLAVE, JSON.stringify(archivo)); } catch (_e) { /* sin sitio */ }
      }, 3000);
    }
  }

  /** ¿El registro (con .fecha) cae en ese periodo? */
  function enPeriodo(fecha, periodo, clave) {
    return claves(fecha)[periodo] === clave;
  }

  function top(mapa, campo, n) {
    return [...mapa.values()].filter((u) => u[campo] > 0).sort((a, b) => b[campo] - a[campo]).slice(0, n);
  }

  /**
   * Rankings de un periodo («dia», «mes» o «ano») y su clave («2026-12-12»…).
   * registros = historial de carteles. Devuelve listas ordenadas de
   * { login, nombre, valor }.
   */
  function calcular(registros, periodo, clave, n) {
    const cuantos = n || 10;
    const personas = new Map();
    const de = (r) => {
      const k = String(r.login || r.usuario || "").toLowerCase();
      if (!k) return null;
      if (!personas.has(k)) {
        personas.set(k, { login: r.login || k, nombre: r.usuario || k, recompensa: 0, subs: 0, meses: 0, bits: 0, regalos: 0, castigos: 0, duelos: 0, mensajes: 0, emotes: 0 });
      }
      return personas.get(k);
    };
    const P = global.KitAlertas && global.KitAlertas.privacidad;
    const excluido = (login, nombre) => Boolean(P && P.fuera(login, nombre));
    (registros || []).filter((r) => r.fecha && enPeriodo(r.fecha, periodo, clave)).forEach((r) => {
      if (r.anonimo || excluido(r.login, r.usuario)) return;
      const p = de(r);
      if (!p) return;
      if (["nuevo", "renovacion", "regalado"].includes(r.tipo)) {
        p.subs++;
        p.recompensa += r.recompensa || 0;
        p.meses = Math.max(p.meses, r.meses || 1);
      } else if (r.tipo === "regalo") {
        p.regalos += r.cantidad || 1;
        p.recompensa += r.recompensa || 0;
      } else if (r.tipo === "bits") {
        p.bits += r.cantidad || 0;
        p.recompensa += r.recompensa || 0;
      } else if (r.tipo === "castigo" || r.tipo === "novas") {
        p.castigos++;
      } else if (r.tipo === "duelo") {
        p.duelos++;
      }
    });
    const chat = leerArchivo()[periodo][clave] || {};
    Object.entries(chat).forEach(([login, [nombre, mensajes, emotes]]) => {
      if (excluido(login, nombre)) return;
      const p = de({ login, usuario: nombre });
      p.mensajes = mensajes;
      p.emotes = emotes;
    });
    const lista = (campo) => top(personas, campo, cuantos).map((p) => ({ login: p.login, nombre: p.nombre, valor: p[campo] }));
    return {
      recompensa: lista("recompensa"),
      meses: lista("meses"),
      bits: lista("bits"),
      regalos: lista("regalos"),
      mensajes: lista("mensajes"),
      emotes: lista("emotes"),
      castigos: lista("castigos"),
      duelos: lista("duelos"),
    };
  }

  /** Periodos con datos (para el selector): { dia: [...], mes: [...], ano: [...] }, del más reciente al más antiguo. */
  function periodos(registros) {
    const p = { dia: new Set(), mes: new Set(), ano: new Set() };
    (registros || []).forEach((r) => {
      if (!r.fecha) return;
      const k = claves(r.fecha);
      p.dia.add(k.dia); p.mes.add(k.mes); p.ano.add(k.ano);
    });
    const a = leerArchivo();
    for (const periodo of ["dia", "mes", "ano"]) Object.keys(a[periodo]).forEach((k) => p[periodo].add(k));
    const hoy = claves();
    for (const periodo of ["dia", "mes", "ano"]) p[periodo].add(hoy[periodo]);
    return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, [...v].sort().reverse()]));
  }

  global.KitAlertas = global.KitAlertas || {};
  global.KitAlertas.rankings = { anotarChat, calcular, periodos, claves, leerArchivo, CLAVE };
  if (typeof module !== "undefined") module.exports = global.KitAlertas.rankings;
})(globalThis);
