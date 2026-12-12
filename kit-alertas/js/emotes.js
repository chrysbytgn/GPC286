// Emotes en los carteles: los del canal de Twitch (los guarda la alerta al
// conectarse), los globales de Twitch y los que sube la persona del canal (imágenes o GIF).
// Sirven para pintar los emotes de los mensajes de resubs y bits, y como
// adorno de cada tipo de cartel (Ajustes → Diseño).
(function (global) {
  "use strict";
  const CLAVE_CANAL = "kitAlertas.emotesCanal";
  const CLAVE_PROPIOS = "kitAlertas.emotesPropios";
  const MAX_PROPIO = 600 * 1024; // 600 KB por imagen
  const URL_TWITCH = (id) => `https://static-cdn.jtvnw.net/emoticons/v2/${id}/default/dark/2.0`;

  function leer(clave) {
    try { return JSON.parse(localStorage.getItem(clave)) || []; } catch (_e) { return []; }
  }

  /** Emotes del canal y globales: [{ nombre, url }]. */
  function leerCanal() { return leer(CLAVE_CANAL); }
  function guardarCanal(lista) {
    try { localStorage.setItem(CLAVE_CANAL, JSON.stringify(lista || [])); } catch (_e) { /* sin sitio */ }
  }

  /** Emotes subidos desde el panel: [{ nombre, url (data:) }]. */
  function leerPropios() { return leer(CLAVE_PROPIOS); }
  function guardarPropios(lista) {
    localStorage.setItem(CLAVE_PROPIOS, JSON.stringify(lista || []));
  }

  /** Nombre -> dirección de la imagen. Los propios mandan sobre los de Twitch. */
  function mapa(extra) {
    const m = new Map();
    leerCanal().forEach((e) => m.set(e.nombre, e.url));
    leerPropios().forEach((e) => m.set(e.nombre, e.url));
    (extra || []).forEach((e) => m.set(e.nombre, e.url));
    return m;
  }

  /**
   * Trocea un mensaje en texto y emotes.
   * emotesTwitch = posiciones que manda Twitch ([{ begin, end, id }]), opcional.
   * Devuelve [{ texto }] o [{ emote: url, nombre }].
   */
  function trocear(texto, emotesTwitch, m) {
    const limpio = String(texto || "");
    const extra = (emotesTwitch || [])
      .filter((e) => e && e.id != null && Number.isFinite(Number(e.begin)))
      .map((e) => ({ nombre: [...limpio].slice(Number(e.begin), Number(e.end) + 1).join(""), url: URL_TWITCH(e.id) }));
    const tabla = m || mapa(extra);
    if (m) extra.forEach((e) => tabla.set(e.nombre, e.url));
    const trozos = [];
    limpio.split(/(\s+)/).forEach((p) => {
      if (!p) return;
      const url = tabla.get(p);
      if (url) trozos.push({ emote: url, nombre: p });
      else if (trozos.length && trozos[trozos.length - 1].texto !== undefined) trozos[trozos.length - 1].texto += p;
      else trozos.push({ texto: p });
    });
    return trozos;
  }

  /** Elemento con el mensaje (texto + imágenes de los emotes). */
  function pintarMensaje(el, texto, emotesTwitch, comillas) {
    el.replaceChildren();
    if (comillas) el.appendChild(document.createTextNode("«"));
    trocear(texto, emotesTwitch).forEach((t) => {
      if (t.texto !== undefined) el.appendChild(document.createTextNode(t.texto));
      else {
        const img = document.createElement("img");
        img.className = "emote";
        img.src = t.emote;
        img.alt = t.nombre;
        img.title = t.nombre;
        el.appendChild(img);
      }
    });
    if (comillas) el.appendChild(document.createTextNode("»"));
    return el;
  }

  /** Convierte la respuesta de Helix (/chat/emotes) a [{ nombre, url }]. */
  function desdeHelix(datos) {
    return (datos && datos.data ? datos.data : []).map((e) => {
      const animado = (e.format || []).includes("animated");
      const url = datos.template
        ? datos.template.replace("{{id}}", e.id).replace("{{format}}", animado ? "animated" : "static")
          .replace("{{theme_mode}}", "dark").replace("{{scale}}", "2.0")
        : (e.images && (e.images.url_2x || e.images.url_1x)) || URL_TWITCH(e.id);
      return { nombre: e.name, url };
    });
  }

  global.KitAlertas = global.KitAlertas || {};
  global.KitAlertas.emotes = {
    leerCanal, guardarCanal, leerPropios, guardarPropios, mapa, trocear, pintarMensaje, desdeHelix, MAX_PROPIO,
  };
  if (typeof module !== "undefined") module.exports = global.KitAlertas.emotes;
})(globalThis);
