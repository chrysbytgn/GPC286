// Textos y tipografías personalizados (panel ajustes.html).
// Se guardan en el almacenamiento de OBS, el mismo que usan la alerta,
// el álbum y los créditos, así que los cambios se aplican al momento.
(function (global) {
  "use strict";

  const CLAVE = "seBusca.textos";

  const FUENTES_TITULO = [
    "Rye",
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
  ];

  function leerGuardados() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE) || "{}") || {};
    } catch (_e) {
      return {};
    }
  }

  function leerTextos() {
    return global.SeBusca.mezclarTextos(leerGuardados());
  }

  function guardarTextos(textos) {
    localStorage.setItem(CLAVE, JSON.stringify(textos || {}));
  }

  function restaurar() {
    localStorage.removeItem(CLAVE);
  }

  const cargadas = new Set(["Rye", "Special Elite"]);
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

  /** Aplica las tipografías elegidas a las variables CSS de la página. */
  function aplicarFuentes(textos) {
    const t = textos || leerTextos();
    cargarFuente(t.fuenteTitulo);
    cargarFuente(t.fuenteTexto);
    const raiz = document.documentElement.style;
    raiz.setProperty("--fuente-titulo", `"${t.fuenteTitulo}", "Rye", Georgia, serif`);
    raiz.setProperty("--fuente-texto", `"${t.fuenteTexto}", "Special Elite", "Courier New", monospace`);
  }

  /** Llama a `fn` cuando otro panel (p. ej. ajustes.html) cambie los textos. */
  function alCambiar(fn) {
    addEventListener("storage", (e) => {
      if (e.key === CLAVE || e.key === null) fn(leerTextos());
    });
  }

  global.SeBusca = Object.assign(global.SeBusca || {}, {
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
