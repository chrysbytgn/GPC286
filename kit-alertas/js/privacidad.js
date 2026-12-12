// Lista de privacidad: gente que no quiere que salga su foto.
// { "login": { fuera: true|false, desde: "2026-12-12" } }
// - Todos los de la lista salen con silueta en lugar de su foto, en todas partes.
// - Con fuera = true tampoco salen en los rankings ni en los créditos.
// Se guarda en localStorage («kitAlertas.privacidad»), igual que los ajustes.
(function (global) {
  "use strict";
  const CLAVE = "kitAlertas.privacidad";

  const limpio = (x) => String(x || "").trim().replace(/^@/, "").toLowerCase();

  function leer() {
    try {
      const d = JSON.parse(localStorage.getItem(CLAVE) || "{}");
      return d && typeof d === "object" && !Array.isArray(d) ? d : {};
    } catch (_e) {
      return {};
    }
  }
  function guardar(lista) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lista || {}));
    } catch (_e) { /* nada */ }
  }
  /** ¿Está en la lista? Acepta login o nombre visible (da igual mayúsculas o @). */
  function enLista(...nombres) {
    const l = leer();
    return nombres.some((n) => limpio(n) && Object.prototype.hasOwnProperty.call(l, limpio(n)));
  }
  /** ¿Hay que quitarlo de rankings y créditos? */
  function fuera(...nombres) {
    const l = leer();
    return nombres.some((n) => limpio(n) && l[limpio(n)] && l[limpio(n)].fuera === true);
  }
  /** La foto que se puede enseñar: null si está en la lista. */
  function foto(url, ...nombres) {
    return enLista(...nombres) ? null : url || null;
  }
  function anadir(login, opciones) {
    const k = limpio(login);
    if (!/^[a-z0-9_]{2,25}$/.test(k)) return false;
    const l = leer();
    l[k] = { fuera: Boolean(opciones && opciones.fuera), desde: (l[k] && l[k].desde) || new Date().toISOString().slice(0, 10) };
    guardar(l);
    return true;
  }
  function quitar(login) {
    const l = leer();
    delete l[limpio(login)];
    guardar(l);
  }

  global.KitAlertas = Object.assign(global.KitAlertas || {}, {
    privacidad: { CLAVE, leer, guardar, enLista, fuera, foto, anadir, quitar, limpio },
  });
})(globalThis);
