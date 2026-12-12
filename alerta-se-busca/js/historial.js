// Historial de carteles: se guarda en el almacenamiento del navegador de OBS,
// que comparten la alerta, los créditos y el álbum (fuentes y paneles de OBS).
(function (global) {
  "use strict";

  const CLAVE = "seBusca.historial";
  const MAXIMO = 5000;
  const CLAVE_ICONOS = "seBusca.iconos";

  // Los iconos subidos (data URL) se guardan una sola vez y los registros
  // solo llevan una referencia, para no llenar el almacenamiento.
  function guardarIcono(icono) {
    if (!icono || !icono.startsWith("data:")) return icono || null;
    let h = 0;
    for (let i = 0; i < icono.length; i++) h = (h * 31 + icono.charCodeAt(i)) | 0;
    const ref = `icono:${(h >>> 0).toString(36)}`;
    try {
      const iconos = JSON.parse(localStorage.getItem(CLAVE_ICONOS) || "{}");
      if (!iconos[ref]) {
        iconos[ref] = icono;
        localStorage.setItem(CLAVE_ICONOS, JSON.stringify(iconos));
      }
    } catch (_e) { /* sin espacio: se mostrará el icono por defecto */ }
    return ref;
  }

  /** Devuelve la imagen de un icono (URL normal o referencia guardada). */
  function icono(ref) {
    if (!ref || !ref.startsWith("icono:")) return ref || null;
    try {
      return JSON.parse(localStorage.getItem(CLAVE_ICONOS) || "{}")[ref] || null;
    } catch (_e) {
      return null;
    }
  }

  function leer() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) || "[]");
      return Array.isArray(datos) ? datos : [];
    } catch (_e) {
      return [];
    }
  }

  function escribir(lista) {
    localStorage.setItem(CLAVE, JSON.stringify(lista.slice(-MAXIMO)));
  }

  function fotoPermitida(url, ...nombres) {
    const P = global.SeBusca && global.SeBusca.privacidad;
    return P ? P.foto(url, ...nombres) : url || null;
  }

  /** Guarda un cartel mostrado. `cartel` es el resultado de construirCartel. */
  function guardar(evento, cartel, extra) {
    const lista = leer();
    const registro = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fecha: new Date().toISOString(),
      tipo: evento.tipo,
      usuario: cartel.nombre,
      login: cartel.login,
      avatar: fotoPermitida(evento.avatar, cartel.login, cartel.nombre),
      tier: cartel.tier,
      prime: Boolean(cartel.prime),
      meses: evento.tipo === "renovacion" ? cartel.cantidad : 1,
      cantidad: ["regalo", "bits", "raid"].includes(evento.tipo) ? cartel.cantidad : 1,
      recompensa: cartel.recompensa,
      moneda: cartel.moneda,
      monedaNombre: cartel.monedaNombre || "",
      monedaIcono: guardarIcono(cartel.monedaIcono),
      rango: cartel.rango,
      mensaje: cartel.mensaje || "",
      ...(extra || {}),
    };
    lista.push(registro);
    escribir(lista);
    return registro;
  }

  /** Registros desde una fecha (Date o ISO). */
  function desde(fecha) {
    const t = new Date(fecha).getTime();
    return leer().filter((r) => new Date(r.fecha).getTime() >= t);
  }

  function borrar(id) {
    escribir(id ? leer().filter((r) => r.id !== id) : []);
  }

  /** Copia completa (carteles + iconos subidos) para guardar fuera de OBS. */
  function exportar() {
    let iconos = {};
    try {
      iconos = JSON.parse(localStorage.getItem(CLAVE_ICONOS) || "{}");
    } catch (_e) { /* sin iconos */ }
    // Quien está en la lista de privacidad sale sin foto también en la copia.
    const registros = leer().map((r) => ({ ...r, avatar: fotoPermitida(r.avatar, r.login, r.usuario), rivalAvatar: r.rivalAvatar ? fotoPermitida(r.rivalAvatar, r.rivalLogin, r.rival) : r.rivalAvatar }));
    return { version: 1, registros, iconos };
  }

  function importar(copia) {
    let lista = copia;
    if (copia && !Array.isArray(copia)) {
      lista = copia.registros;
      try {
        const iconos = JSON.parse(localStorage.getItem(CLAVE_ICONOS) || "{}");
        localStorage.setItem(
          CLAVE_ICONOS,
          JSON.stringify({ ...(copia.iconos || {}), ...iconos }),
        );
      } catch (_e) { /* sin espacio para iconos */ }
    }
    const actuales = leer();
    const ids = new Set(actuales.map((r) => r.id));
    const nuevos = (Array.isArray(lista) ? lista : []).filter(
      (r) => r && r.id && r.fecha && !ids.has(r.id),
    );
    escribir(
      actuales.concat(nuevos).sort((a, b) => a.fecha.localeCompare(b.fecha)),
    );
    return nuevos.length;
  }

  // Seguidores nuevos: lista aparte (solo para los créditos, no van al álbum).
  const CLAVE_FOLLOWS = "seBusca.follows";
  function guardarFollow(evento) {
    let lista = [];
    try {
      lista = JSON.parse(localStorage.getItem(CLAVE_FOLLOWS) || "[]");
    } catch (_e) { /* lista dañada: se empieza de cero */ }
    const limite = Date.now() - 48 * 3600 * 1000;
    lista = lista.filter((f) => new Date(f.fecha).getTime() > limite && f.login !== evento.login);
    lista.push({ login: evento.login, usuario: evento.usuario, avatar: fotoPermitida(evento.avatar, evento.login, evento.usuario), fecha: new Date().toISOString() });
    try {
      localStorage.setItem(CLAVE_FOLLOWS, JSON.stringify(lista.slice(-500)));
    } catch (_e) { /* sin sitio */ }
  }
  function followsDesde(fecha) {
    const t = new Date(fecha).getTime();
    try {
      return JSON.parse(localStorage.getItem(CLAVE_FOLLOWS) || "[]").filter((f) => new Date(f.fecha).getTime() >= t);
    } catch (_e) {
      return [];
    }
  }

  global.SeBusca = Object.assign(global.SeBusca || {}, {
    historial: { leer, guardar, desde, borrar, importar, exportar, icono, guardarFollow, followsDesde, CLAVE },
  });
})(globalThis);
