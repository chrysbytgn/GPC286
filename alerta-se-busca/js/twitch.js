// Conexión con Twitch: EventSub por WebSocket + Helix (usuarios y avatares).
(function (global) {
  "use strict";

  const HELIX = "https://api.twitch.tv/helix";
  const EVENTSUB_WS = "wss://eventsub.wss.twitch.tv/ws?keepalive_timeout_seconds=30";
  const TIPOS = [
    "channel.subscribe",
    "channel.subscription.message",
    "channel.subscription.gift",
  ];

  function crearClienteTwitch(config) {
    const { clientId, token, canal, onEvento, onEstado } = config;
    const cacheAvatares = new Map();
    const vistos = new Set();
    let emisor = null;
    let socket = null;
    let temporizadorVida = null;
    let reintentos = 0;
    let detenido = false;

    const estado = (texto, error) => {
      if (onEstado) onEstado(texto, Boolean(error));
      (error ? console.warn : console.info)("[Se busca]", texto);
    };

    async function helix(ruta, opciones) {
      const resp = await fetch(HELIX + ruta, {
        ...(opciones || {}),
        headers: {
          "Client-Id": clientId,
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (resp.status === 401) {
        throw new Error(
          "Token no válido o caducado. Genera uno nuevo en configurar.html.",
        );
      }
      if (!resp.ok) {
        throw new Error(`Twitch respondió ${resp.status}: ${await resp.text()}`);
      }
      return resp.status === 204 ? null : resp.json();
    }

    async function obtenerUsuario(login) {
      const ruta = login
        ? `/users?login=${encodeURIComponent(login)}`
        : "/users";
      const datos = await helix(ruta);
      return datos.data && datos.data[0] ? datos.data[0] : null;
    }

    async function obtenerAvatar(login) {
      if (!login) return null;
      const clave = login.toLowerCase();
      if (cacheAvatares.has(clave)) return cacheAvatares.get(clave);
      try {
        const usuario = await obtenerUsuario(clave);
        const url = usuario ? usuario.profile_image_url : null;
        cacheAvatares.set(clave, url);
        return url;
      } catch (e) {
        console.warn("[Se busca] No se pudo obtener el avatar:", e);
        return null;
      }
    }

    async function suscribir(sessionId) {
      for (const tipo of TIPOS) {
        await helix("/eventsub/subscriptions", {
          method: "POST",
          body: JSON.stringify({
            type: tipo,
            version: "1",
            condition: { broadcaster_user_id: emisor.id },
            transport: { method: "websocket", session_id: sessionId },
          }),
        });
      }
    }

    function vigilarConexion(segundos) {
      clearTimeout(temporizadorVida);
      temporizadorVida = setTimeout(() => {
        estado("Sin señal de Twitch; reconectando…", true);
        reconectar();
      }, (segundos + 10) * 1000);
    }

    function traducir(tipo, ev) {
      if (tipo === "channel.subscribe") {
        return {
          tipo: ev.is_gift ? "regalado" : "nuevo",
          usuario: ev.user_name,
          login: ev.user_login,
          tier: ev.tier,
          meses: 1,
        };
      }
      if (tipo === "channel.subscription.message") {
        return {
          tipo: "renovacion",
          usuario: ev.user_name,
          login: ev.user_login,
          tier: ev.tier,
          meses: ev.cumulative_months || 1,
          mensaje: ev.message && ev.message.text,
        };
      }
      if (tipo === "channel.subscription.gift") {
        return {
          tipo: "regalo",
          usuario: ev.is_anonymous ? null : ev.user_name,
          login: ev.is_anonymous ? null : ev.user_login,
          anonimo: ev.is_anonymous,
          tier: ev.tier,
          cantidad: ev.total || 1,
        };
      }
      return null;
    }

    function abrir(url, esReconexion) {
      const nuevo = new WebSocket(url);
      const anterior = socket;

      nuevo.onmessage = async (mensaje) => {
        let datos;
        try {
          datos = JSON.parse(mensaje.data);
        } catch (_e) {
          return;
        }
        const meta = datos.metadata || {};
        const carga = datos.payload || {};

        if (meta.message_id) {
          if (vistos.has(meta.message_id)) return;
          vistos.add(meta.message_id);
          if (vistos.size > 500) vistos.delete(vistos.values().next().value);
        }

        switch (meta.message_type) {
          case "session_welcome": {
            socket = nuevo;
            reintentos = 0;
            vigilarConexion(carga.session.keepalive_timeout_seconds || 30);
            if (esReconexion && anterior) {
              anterior.onclose = null;
              anterior.close();
              estado("Reconectado a Twitch");
              return;
            }
            try {
              await suscribir(carga.session.id);
              estado(`Escuchando suscripciones de ${emisor.display_name}`);
            } catch (e) {
              estado(`Error al suscribirse: ${e.message}`, true);
            }
            break;
          }
          case "session_keepalive":
            vigilarConexion(30);
            break;
          case "session_reconnect":
            abrir(carga.session.reconnect_url, true);
            break;
          case "notification": {
            vigilarConexion(30);
            const tipo = carga.subscription && carga.subscription.type;
            const evento = traducir(tipo, carga.event || {});
            if (!evento) return;
            evento.avatar = await obtenerAvatar(evento.login);
            if (onEvento) onEvento(evento);
            break;
          }
          case "revocation":
            estado(
              `Twitch revocó la suscripción (${carga.subscription.status}).`,
              true,
            );
            break;
        }
      };

      nuevo.onclose = (e) => {
        if (detenido || nuevo !== socket) return;
        estado(`Conexión cerrada (${e.code}); reconectando…`, true);
        reconectar();
      };

      if (!esReconexion) socket = nuevo;
    }

    function reconectar() {
      clearTimeout(temporizadorVida);
      if (socket) {
        socket.onclose = null;
        try {
          socket.close();
        } catch (_e) { /* ya cerrado */ }
      }
      socket = null;
      const espera = Math.min(30000, 1000 * 2 ** reintentos++);
      setTimeout(() => {
        if (!detenido) abrir(EVENTSUB_WS, false);
      }, espera);
    }

    async function identificar() {
      if (emisor) return emisor;
      if (!clientId || !token) {
        throw new Error(
          "Falta client_id o token: usa configurar.html para generar la URL.",
        );
      }
      const propio = await obtenerUsuario(null);
      const encontrado = canal ? await obtenerUsuario(canal) : propio;
      if (!encontrado) throw new Error(`No existe el canal «${canal}».`);
      if (propio && encontrado.id !== propio.id) {
        estado(
          `El token es de ${propio.login}, pero el canal es ${encontrado.login}. ` +
            "Twitch solo envía subs al propio canal del token.",
          true,
        );
      }
      emisor = encontrado;
      return emisor;
    }

    /** Puntos de sub actuales del canal (1/2/6 por tier), o null. */
    async function obtenerPuntos() {
      try {
        await identificar();
        const datos = await helix(
          `/subscriptions?broadcaster_id=${emisor.id}&first=1`,
        );
        return typeof datos.points === "number" ? datos.points : null;
      } catch (e) {
        console.warn("[Se busca] No se pudieron leer los puntos:", e);
        return null;
      }
    }

    /** Fecha de inicio del directo en curso, o null si no está en directo. */
    async function obtenerInicioDirecto() {
      try {
        await identificar();
        const datos = await helix(`/streams?user_id=${emisor.id}`);
        return datos.data && datos.data[0] ? datos.data[0].started_at : null;
      } catch (e) {
        console.warn("[Se busca] No se pudo leer el directo:", e);
        return null;
      }
    }

    async function iniciar() {
      try {
        await identificar();
        abrir(EVENTSUB_WS, false);
      } catch (e) {
        estado(e.message, true);
      }
    }

    return {
      iniciar,
      identificar,
      obtenerAvatar,
      obtenerPuntos,
      obtenerInicioDirecto,
      detener() {
        detenido = true;
        clearTimeout(temporizadorVida);
        if (socket) socket.close();
      },
      get canal() {
        return emisor ? emisor.display_name : null;
      },
    };
  }

  global.SeBusca = Object.assign(global.SeBusca || {}, { crearClienteTwitch });
})(globalThis);
