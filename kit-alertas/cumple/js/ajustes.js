// Ajustes y datos compartidos entre el panel y la alerta (localStorage de OBS).
(function (global) {
  "use strict";

  const CLAVES = {
    ajustes: "cumple.ajustes",
    lista: "cumple.lista",
    mostrados: "cumple.mostrados",
    prueba: "cumple.prueba",
    latido: "cumple.latido",
  };

  const POR_DEFECTO = {
    activo: true, // se puede apagar desde el panel
    canal: "",
    modo: "mensaje", // mensaje | saludo
    autoinscripcion: true, // !cumple 15/03 y !cumple borrar desde el chat
    comandoCumple: "!cumple",
    entrada: false, // también al entrar en el chat (Twitch lo avisa con retraso)
    saludos: "hola, holi, buenas, buenos, hey, ey, hi, hello, saludos, wenas, holiwi, ola, bon dia, bona tarda, bones, que tal",
    // Textos vacíos = los del tema elegido (Ajustes → Tema).
    titulo: "",
    subtitulo: "",
    cinta: "",
    delitoEdad: "",
    delitoSinEdad: "",
    etiquetaRecompensa: "",
    recompensa: "",
    pie: "",
    mostrarEdad: true,
    duracion: 10,
    escala: 0.6,
    posicion: "derecha",
    sonido: "",
    volumen: 0.6,
    clientId: "",
    token: "",
  };

  function leerJSON(clave, defecto) {
    try {
      const v = JSON.parse(localStorage.getItem(clave));
      return v == null ? defecto : v;
    } catch (_e) {
      return defecto;
    }
  }

  // Textos de serie del tema activo (si el kit está cargado en la página).
  const DEL_TEMA = { titulo: "cumpleTitulo", subtitulo: "cumpleSubtitulo", cinta: "cumpleCinta", delitoEdad: "cumpleDelitoEdad", delitoSinEdad: "cumpleDelitoSinEdad", recompensa: "cumpleRecompensa", pie: "cumplePie", etiquetaRecompensa: "etiquetaRecompensa" };
  function textosTema() {
    const K = global.KitAlertas;
    if (!K || !K.textos) return {};
    const t = K.textos.leer();
    const r = {};
    for (const [a, b] of Object.entries(DEL_TEMA)) r[a] = t[b];
    return r;
  }

  const almacen = {
    CLAVES,
    POR_DEFECTO,
    DEL_TEMA,
    textosTema,
    ajustes() {
      const guardados = leerJSON(CLAVES.ajustes, {});
      const tema = textosTema();
      const r = { ...POR_DEFECTO, ...guardados };
      // Un texto vacío (o el de serie antiguo) usa el del tema.
      for (const k of Object.keys(DEL_TEMA)) if (!String(r[k] || "").trim()) r[k] = tema[k] || "";
      return r;
    },
    guardarAjustes(cambios) {
      const nuevos = { ...leerJSON(CLAVES.ajustes, {}), ...cambios };
      localStorage.setItem(CLAVES.ajustes, JSON.stringify(nuevos));
      return almacen.ajustes();
    },
    lista() {
      return leerJSON(CLAVES.lista, { lista: [], archivo: "", fecha: null });
    },
    guardarLista(lista, archivo) {
      localStorage.setItem(CLAVES.lista, JSON.stringify({ lista, archivo: archivo || "", fecha: new Date().toISOString() }));
    },
    /** Usuarios a los que ya se felicitó hoy. */
    mostradosHoy() {
      const hoy = global.Cumple.claveDia();
      const d = leerJSON(CLAVES.mostrados, {});
      return d.dia === hoy ? d : { dia: hoy, usuarios: [] };
    },
    marcarMostrado(usuario, nombre) {
      const d = almacen.mostradosHoy();
      if (!d.usuarios.some((u) => u.usuario === usuario)) {
        d.usuarios.push({ usuario, nombre: nombre || usuario, hora: new Date().toISOString() });
      }
      localStorage.setItem(CLAVES.mostrados, JSON.stringify(d));
    },
    yaMostrado(usuario) {
      return almacen.mostradosHoy().usuarios.some((u) => u.usuario === usuario);
    },
    olvidarMostrado(usuario) {
      const d = almacen.mostradosHoy();
      d.usuarios = usuario ? d.usuarios.filter((u) => u.usuario !== usuario) : [];
      localStorage.setItem(CLAVES.mostrados, JSON.stringify(d));
    },
    /** El panel pide a la alerta que muestre un cartel de prueba. */
    pedirPrueba(datos) {
      localStorage.setItem(CLAVES.prueba, JSON.stringify({ ...datos, id: Date.now() + Math.random() }));
    },
    prueba() {
      return leerJSON(CLAVES.prueba, null);
    },
    /** La alerta avisa de que está viva y conectada. */
    latir(estado) {
      localStorage.setItem(CLAVES.latido, JSON.stringify({ ...estado, hora: Date.now() }));
    },
    latido() {
      return leerJSON(CLAVES.latido, null);
    },
  };

  global.Cumple = Object.assign(global.Cumple || {}, { almacen });
})(globalThis);
