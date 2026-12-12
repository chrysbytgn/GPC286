// Lectura del chat de Twitch como invitado (sin contraseña ni permisos).
(function (global) {
  "use strict";

  const SERVIDOR = "wss://irc-ws.chat.twitch.tv:443";

  function leerEtiquetas(texto) {
    const etiquetas = {};
    for (const par of texto.split(";")) {
      const i = par.indexOf("=");
      etiquetas[par.slice(0, i)] = par.slice(i + 1).replace(/\\s/g, " ").replace(/\\:/g, ";").replace(/\\\\/g, "\\");
    }
    return etiquetas;
  }

  /** Separa una línea IRC en {etiquetas, usuario, comando, canal, texto}. */
  function leerLinea(linea) {
    let resto = linea;
    let etiquetas = {};
    if (resto.startsWith("@")) {
      const fin = resto.indexOf(" ");
      etiquetas = leerEtiquetas(resto.slice(1, fin));
      resto = resto.slice(fin + 1);
    }
    let usuario = "";
    if (resto.startsWith(":")) {
      const fin = resto.indexOf(" ");
      usuario = resto.slice(1, fin).split("!")[0];
      resto = resto.slice(fin + 1);
    }
    const dosPuntos = resto.indexOf(" :");
    const texto = dosPuntos >= 0 ? resto.slice(dosPuntos + 2) : "";
    const partes = (dosPuntos >= 0 ? resto.slice(0, dosPuntos) : resto).split(" ");
    return { etiquetas, usuario, comando: partes[0], canal: (partes[1] || "").replace(/^#/, ""), texto };
  }

  /**
   * Conecta al chat y llama a:
   *  onMensaje({usuario, nombre, id, texto}) · onEntrada({usuario}) · onEstado(texto, error)
   */
  function conectarChat({ canal, onMensaje, onEntrada, onEstado }) {
    let socket = null;
    let reintentos = 0;
    let detenido = false;
    let vigilante = null;
    const sala = String(canal || "").toLowerCase().replace(/^#/, "");
    const estado = (t, e) => onEstado && onEstado(t, Boolean(e));

    function vigilar() {
      clearTimeout(vigilante);
      // Twitch manda PING cada ~5 min; si pasan 7 sin nada, reconectamos.
      vigilante = setTimeout(() => {
        estado("Sin noticias del chat; reconectando…", true);
        try { socket.close(); } catch (_e) { /* ya cerrado */ }
      }, 7 * 60 * 1000);
    }

    function abrir() {
      socket = new WebSocket(SERVIDOR);
      socket.onopen = () => {
        socket.send("CAP REQ :twitch.tv/tags twitch.tv/commands twitch.tv/membership");
        socket.send("PASS SCHMOOPIIE");
        socket.send(`NICK justinfan${10000 + Math.floor(Math.random() * 80000)}`);
        socket.send(`JOIN #${sala}`);
        vigilar();
      };
      socket.onmessage = (e) => {
        vigilar();
        for (const linea of String(e.data).split("\r\n")) {
          if (!linea) continue;
          if (linea.startsWith("PING")) { socket.send(linea.replace("PING", "PONG")); continue; }
          const m = leerLinea(linea);
          if (m.comando === "001") reintentos = 0;
          if (m.comando === "JOIN" && m.usuario.startsWith("justinfan")) {
            estado(`Escuchando el chat de ${sala}`);
            continue;
          }
          if (m.comando === "RECONNECT") { socket.close(); continue; }
          if (m.comando === "PRIVMSG" && onMensaje) {
            onMensaje({
              usuario: (m.etiquetas.login || m.usuario).toLowerCase(),
              nombre: m.etiquetas["display-name"] || m.usuario,
              id: m.etiquetas["user-id"] || "",
              texto: m.texto,
            });
          } else if (m.comando === "JOIN" && onEntrada) {
            onEntrada({ usuario: m.usuario.toLowerCase() });
          }
        }
      };
      socket.onclose = () => {
        clearTimeout(vigilante);
        if (detenido) return;
        const espera = Math.min(30000, 1000 * 2 ** reintentos++);
        estado(`Chat desconectado; reintentando en ${Math.round(espera / 1000)} s…`, true);
        setTimeout(() => { if (!detenido) abrir(); }, espera);
      };
    }

    if (!sala) estado("Falta el nombre del canal en el panel.", true);
    else abrir();

    return {
      detener() {
        detenido = true;
        clearTimeout(vigilante);
        if (socket) socket.close();
      },
    };
  }

  global.Cumple = Object.assign(global.Cumple || {}, { conectarChat, leerLinea });
})(globalThis);
