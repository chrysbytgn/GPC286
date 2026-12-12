// Textos y tipografías personalizados (panel ajustes.html).
// Se guardan en el almacenamiento de OBS, el mismo que usan la alerta,
// el álbum y los créditos, así que los cambios se aplican al momento.
// Lo que depende del tema (textos, letras, colores, sonidos) se guarda
// aparte para cada tema (kitAlertas.textos.<tema>); el resto (activar o
// desactivar cosas, comandos, volúmenes, sitios…) vale para todos.
(function (global) {
  "use strict";

  const CLAVE = "kitAlertas.textos";

  const FUENTES_TITULO = [
    "Rye",
    "Orbitron",
    "Audiowide",
    "Uncial Antiqua",
    "MedievalSharp",
    "Pirata One",
    "Creepster",
    "Nosifer",
    "Bebas Neue",
    "Bungee",
    "Press Start 2P",
    "Sancreek",
    "Smokum",
    "Ewert",
    "Bevan",
    "IM Fell English SC",
    "Cinzel Decorative",
    "Playfair Display SC",
  ];
  const FUENTES_TEXTO = [
    "Special Elite",
    "Courier Prime",
    "Cutive Mono",
    "IM Fell English",
    "Old Standard TT",
    "Lora",
    "Exo 2",
    "Share Tech Mono",
    "Nunito",
    "Crimson Text",
    "Roboto Mono",
  ];

  const temas = () => global.KitAlertas.temas;
  const esTematica = (k) => temas().esTematica(k);

  function leerJson(clave) {
    try {
      return JSON.parse(localStorage.getItem(clave) || "{}") || {};
    } catch (_e) {
      return {};
    }
  }

  /** Ajustes guardados: los generales + los del tema activo (con su id en «tema»). */
  function leerGuardados() {
    const id = temas().idActivo();
    const generales = leerJson(CLAVE);
    const delTema = leerJson(`${CLAVE}.${id}`);
    const t = {};
    for (const [k, v] of Object.entries(generales)) if (!esTematica(k)) t[k] = v;
    Object.assign(t, delTema);
    t.tema = id;
    return t;
  }

  function leerTextos() {
    return global.KitAlertas.mezclarTextos(leerGuardados());
  }

  function guardarTextos(textos) {
    const id = temas().idActivo();
    const generales = {};
    const delTema = {};
    for (const [k, v] of Object.entries(textos || {})) {
      if (k === "tema") continue;
      (esTematica(k) ? delTema : generales)[k] = v;
    }
    localStorage.setItem(CLAVE, JSON.stringify(generales));
    localStorage.setItem(`${CLAVE}.${id}`, JSON.stringify(delTema));
  }

  /** Deja como al principio los textos del tema activo (no toca lo general). */
  function restaurar() {
    localStorage.removeItem(`${CLAVE}.${temas().idActivo()}`);
  }

  const cargadas = new Set();
  /** Carga una familia de Google Fonts si aún no está cargada. */
  function cargarFuente(familia) {
    if (!familia || cargadas.has(familia)) return;
    cargadas.add(familia);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=" +
      encodeURIComponent(familia).replace(/%20/g, "+") + "&display=swap";
    document.head.appendChild(link);
  }

  /** Aplica el tema y las tipografías elegidas a la página. */
  function aplicarFuentes(textos) {
    if (typeof document !== "undefined") temas().aplicar();
    const t = textos || leerTextos();
    cargarFuente(t.fuenteTitulo);
    cargarFuente(t.fuenteTexto);
    const raiz = document.documentElement.style;
    raiz.setProperty("--fuente-titulo", `"${t.fuenteTitulo}", Georgia, serif`);
    raiz.setProperty("--fuente-texto", `"${t.fuenteTexto}", "Courier New", monospace`);
  }

  /** Llama a `fn` cuando otro panel (p. ej. ajustes.html) cambie los textos. */
  function alCambiar(fn) {
    addEventListener("storage", (e) => {
      if (e.key === null || (e.key && (e.key.startsWith(CLAVE) || e.key === temas().CLAVE_TEMA || e.key === temas().CLAVE_PROPIOS))) fn(leerTextos());
    });
  }

  global.KitAlertas = Object.assign(global.KitAlertas || {}, {
    textos: {
      leer: leerTextos,
      leerGuardados,
      guardar: guardarTextos,
      restaurar,
      aplicarFuentes,
      cargarFuente,
      alCambiar,
      FUENTES_TITULO,
      FUENTES_TEXTO,
      CLAVE,
    },
  });
})(globalThis);
