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
    canal: "lapoblet",
    modo: "mensaje", // mensaje | saludo
    entrada: false, // también al entrar en el chat (Twitch lo avisa con retraso)
    saludos: "hola, holi, buenas, buenos, hey, ey, hi, hello, saludos, wenas, holiwi, ola, bon dia, bona tarda, bones, que tal",
    titulo: "SE BUSCA",
    subtitulo: "POR CUMPLIR AÑOS",
    cinta: "¡FELIZ CUMPLEAÑOS!",
    delitoEdad: "Acusado de cumplir {edad} años en pleno directo",
    delitoSinEdad: "Acusado de cumplir años en pleno directo",
    etiquetaRecompensa: "RECOMPENSA",
    recompensa: "Una tarta y un abrazo",
    pie: "Oficina del sheriff de {canal}",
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

  const almacen = {
    CLAVES,
    POR_DEFECTO,
    ajustes() {
      return { ...POR_DEFECTO, ...leerJSON(CLAVES.ajustes, {}) };
    },
    guardarAjustes(cambios) {
      const nuevos = { ...almacen.ajustes(), ...cambios };
      localStorage.setItem(CLAVES.ajustes, JSON.stringify(nuevos));
      return nuevos;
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
