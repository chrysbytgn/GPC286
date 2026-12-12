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
    const { clientId, token, canal, onEvento, onEstado, onChat } = config;
    const cacheAvatares = new Map();
    const vistos = new Set();
    let emisor = null;
    let socket = null;
    let temporizadorVida = null;
    let reintentos = 0;
    let detenido = false;
    let detectaPrime = false;

    const estado = (texto, error) => {
      if (onEstado) onEstado(texto, Boolean(error));
      (error ? console.warn : console.info)("[Alertas Temáticas]", texto);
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
        console.warn("[Alertas Temáticas] No se pudo obtener el avatar:", e);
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
      // Extras opcionales: si falta un permiso, el resto sigue funcionando.
      // (Twitch pide volver a conectar con el instalador para añadirlos.)
      const extras = [
        // Avisos del chat: la única vía para saber si una sub es de Prime.
        ["channel.chat.notification", "1", { broadcaster_user_id: emisor.id, user_id: emisor.id }],
        ["channel.follow", "2", { broadcaster_user_id: emisor.id, moderator_user_id: emisor.id }],
        ["channel.cheer", "1", { broadcaster_user_id: emisor.id }],
        // Mensajes del chat: comandos de castigo y lista de quién escribe.
        ["channel.chat.message", "1", { broadcaster_user_id: emisor.id, user_id: emisor.id }],
        // Raids (no necesitan permiso), canjes de puntos (fianza) y VIP nuevos.
        ["channel.raid", "1", { to_broadcaster_user_id: emisor.id }],
        ["channel.channel_points_custom_reward_redemption.add", "1", { broadcaster_user_id: emisor.id }],
        ["channel.vip.add", "1", { broadcaster_user_id: emisor.id }],
        // Apuestas con puntos del canal (predicciones de Twitch).
        ["channel.prediction.begin", "1", { broadcaster_user_id: emisor.id }],
        ["channel.prediction.end", "1", { broadcaster_user_id: emisor.id }],
      ];
      for (const [tipo, version, condition] of extras) {
        try {
          await helix("/eventsub/subscriptions", {
            method: "POST",
            body: JSON.stringify({
              type: tipo,
              version,
              condition,
              transport: { method: "websocket", session_id: sessionId },
            }),
          });
          if (tipo === "channel.chat.notification") detectaPrime = true;
        } catch (e) {
          console.warn(`[Alertas Temáticas] Sin ${tipo} (vuelve a conectar con el instalador):`, e.message);
        }
      }
    }

    // --- Prime: el aviso del chat puede llegar antes o después del evento ---
    const primes = new Map(); // login -> instante del aviso
    const esperas = new Map(); // login -> resolver
    function marcarPrime(login) {
      if (!login) return;
      const clave = login.toLowerCase();
      primes.set(clave, Date.now());
      const r = esperas.get(clave);
      if (r) r(true);
    }
    function esPrime(login, ms) {
      const clave = (login || "").toLowerCase();
      const visto = primes.get(clave);
      if (visto && Date.now() - visto < 60000) return Promise.resolve(true);
      if (!detectaPrime || !clave) return Promise.resolve(false);
      return new Promise((resolver) => {
        const fin = (v) => {
          esperas.delete(clave);
          clearTimeout(t);
          resolver(v);
        };
        const t = setTimeout(() => fin(false), ms);
        esperas.set(clave, fin);
      });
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
          emotesMensaje: (ev.message && ev.message.emotes) || [],
        };
      }
      if (tipo === "channel.raid") {
        return {
          tipo: "raid",
          usuario: ev.from_broadcaster_user_name,
          login: ev.from_broadcaster_user_login,
          viewers: ev.viewers || 1,
        };
      }
      if (tipo === "channel.prediction.begin") {
        return {
          tipo: "apuestainicio",
          pregunta: ev.title || "",
          opciones: (ev.outcomes || []).map((o) => o.title),
        };
      }
      if (tipo === "channel.prediction.end") {
        if (ev.status !== "resolved") return null; // cancelada: no hay cartel
        const ganadora = (ev.outcomes || []).find((o) => o.id === ev.winning_outcome_id);
        if (!ganadora) return null;
        const mejor = [...(ganadora.top_predictors || [])]
          .sort((a, b) => (b.channel_points_won || 0) - (a.channel_points_won || 0))[0];
        return {
          tipo: "apuesta",
          pregunta: ev.title || "",
          resultado: ganadora.title || "",
          usuario: mejor ? mejor.user_name : null,
          login: mejor ? mejor.user_login : null,
          puntos: mejor ? mejor.channel_points_won || 0 : 0,
        };
      }
      if (tipo === "channel.vip.add") {
        return { tipo: "vipnuevo", usuario: ev.user_name, login: ev.user_login };
      }
      if (tipo === "channel.channel_points_custom_reward_redemption.add") {
        return {
          tipo: "canje",
          usuario: ev.user_name,
          login: ev.user_login,
          recompensa: (ev.reward && ev.reward.title) || "",
          texto: ev.user_input || "",
        };
      }
      if (tipo === "channel.follow") {
        return { tipo: "follow", usuario: ev.user_name, login: ev.user_login };
      }
      if (tipo === "channel.cheer") {
        return {
          tipo: "bits",
          usuario: ev.is_anonymous ? null : ev.user_name,
          login: ev.is_anonymous ? null : ev.user_login,
          anonimo: Boolean(ev.is_anonymous),
          bits: ev.bits || 1,
          mensaje: ev.message,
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
            const ev = carga.event || {};
            if (tipo === "channel.chat.message") {
              if (onChat) {
                const insignias = (ev.badges || []).map((b) => b.set_id);
                onChat({
                  login: ev.chatter_user_login,
                  nombre: ev.chatter_user_name,
                  texto: (ev.message && ev.message.text) || "",
                  esEmisor: ev.chatter_user_id === emisor.id || insignias.includes("broadcaster"),
                  esMod: insignias.includes("moderator") || insignias.includes("lead_moderator"),
                  esVip: insignias.includes("vip"),
                  emotes: ((ev.message && ev.message.fragments) || []).filter((f) => f.type === "emote").length,
                });
              }
              return;
            }
            if (tipo === "channel.chat.notification") {
              const datosSub = ev.notice_type === "sub" ? ev.sub : ev.notice_type === "resub" ? ev.resub : null;
              if (datosSub && datosSub.is_prime) marcarPrime(ev.chatter_user_login);
              return;
            }
            const evento = traducir(tipo, ev);
            if (!evento) return;
            if (evento.tipo === "canje") {
              if (onEvento) onEvento(evento);
              return;
            }
            if (evento.tier === "1000" && (evento.tipo === "nuevo" || evento.tipo === "renovacion")) {
              evento.prime = await esPrime(evento.login, 2500);
            }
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

    /** Nombre visible y avatar de un usuario por su login, o null. */
    async function buscarUsuario(login) {
      try {
        const u = await obtenerUsuario(String(login).replace(/^@/, "").toLowerCase());
        return u ? { login: u.login, nombre: u.display_name, avatar: u.profile_image_url } : null;
      } catch (e) {
        console.warn("[Alertas Temáticas] No se pudo buscar el usuario:", e);
        return null;
      }
    }

    /** Emotes del canal y globales de Twitch: [{ nombre, url }] (sin permisos extra). */
    async function obtenerEmotes() {
      try {
        await identificar();
        const E = global.KitAlertas.emotes;
        const canal = E.desdeHelix(await helix(`/chat/emotes?broadcaster_id=${emisor.id}`));
        let globales = [];
        try { globales = E.desdeHelix(await helix("/chat/emotes/global")); } catch (_e) { /* opcional */ }
        return [...globales, ...canal];
      } catch (e) {
        console.warn("[Alertas Temáticas] No se pudieron leer los emotes:", e.message);
        return null;
      }
    }

    /** Logins de los VIP del canal (en minúsculas), o null si falta permiso. */
    async function obtenerVips() {
      try {
        await identificar();
        const vips = new Set();
        let cursor = "";
        for (let i = 0; i < 10; i++) {
          const datos = await helix(`/channels/vips?broadcaster_id=${emisor.id}&first=100${cursor ? `&after=${cursor}` : ""}`);
          (datos.data || []).forEach((v) => vips.add(String(v.user_login).toLowerCase()));
          cursor = datos.pagination && datos.pagination.cursor;
          if (!cursor) break;
        }
        return vips;
      } catch (e) {
        console.warn("[Alertas Temáticas] No se pudo leer la lista de VIP:", e.message);
        return null;
      }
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
        console.warn("[Alertas Temáticas] No se pudieron leer los puntos:", e);
        return null;
      }
    }

    /** Subs totales del canal y puntos de sub: { total, puntos }, o null. */
    async function obtenerSubs() {
      try {
        await identificar();
        const datos = await helix(`/subscriptions?broadcaster_id=${emisor.id}&first=1`);
        return { total: Number(datos.total) || 0, puntos: Number(datos.points) || 0 };
      } catch (e) {
        console.warn("[Alertas Temáticas] No se pudieron leer las subs:", e);
        return null;
      }
    }

    /** Fecha (ISO) desde la que «login» sigue el canal, o null. */
    async function obtenerFollow(login) {
      try {
        await identificar();
        const u = await obtenerUsuario(String(login).toLowerCase());
        if (!u) return null;
        const datos = await helix(`/channels/followers?broadcaster_id=${emisor.id}&user_id=${u.id}`);
        return datos.data && datos.data[0] ? datos.data[0].followed_at : null;
      } catch (e) {
        console.warn("[Alertas Temáticas] No se pudo leer el follow:", e.message);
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
        console.warn("[Alertas Temáticas] No se pudo leer el directo:", e);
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
      buscarUsuario,
      obtenerVips,
      obtenerEmotes,
      obtenerPuntos,
      obtenerSubs,
      obtenerFollow,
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

  global.KitAlertas = Object.assign(global.KitAlertas || {}, { crearClienteTwitch });
})(globalThis);
