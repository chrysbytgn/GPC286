// Temas: cada uno trae sus textos, rangos, tipografías, sonidos, moneda,
// vehículo del !lurk y su hoja de estilos (temas/<id>.css). El tema activo
// se guarda en el almacenamiento de OBS (kitAlertas.tema) y se aplica en
// todas las páginas. Los temas propios se guardan en kitAlertas.temasPropios.
(function (global) {
  "use strict";

  const CLAVE_TEMA = "kitAlertas.tema";
  const CLAVE_PROPIOS = "kitAlertas.temasPropios";
  const POR_DEFECTO = "oeste";
  const DE_SERIE = {};
  // Carpeta raíz (la que contiene js/), para cargar temas/<id>.css desde
  // cualquier página, también desde subcarpetas como cumple/.
  let RAIZ = "";
  try {
    const src = document.currentScript && document.currentScript.src;
    if (src) RAIZ = src.replace(/js\/temas\.js(\?.*)?$/, "");
  } catch (_e) { /* sin documento */ }
  const ORDEN = [];

  /** Registra un tema de serie (los definen los archivos temas/*.js). */
  function registrar(tema) {
    if (!DE_SERIE[tema.id]) ORDEN.push(tema.id);
    DE_SERIE[tema.id] = tema;
  }

  function leerJson(clave, porDefecto) {
    try {
      const v = JSON.parse(localStorage.getItem(clave) || "null");
      return v == null ? porDefecto : v;
    } catch (_e) {
      return porDefecto;
    }
  }

  function propios() {
    const lista = leerJson(CLAVE_PROPIOS, []);
    return Array.isArray(lista) ? lista.filter((t) => t && t.id && t.base) : [];
  }
  function guardarPropios(lista) {
    localStorage.setItem(CLAVE_PROPIOS, JSON.stringify(lista));
  }

  /** Tema completo (los propios heredan de su base). */
  function obtener(id) {
    if (DE_SERIE[id]) return { ...DE_SERIE[id], propio: false, base: id };
    const p = propios().find((t) => t.id === id);
    if (p && DE_SERIE[p.base]) {
      const b = DE_SERIE[p.base];
      return {
        ...b,
        id: p.id,
        nombre: p.nombre || "Mi tema",
        emoji: p.emoji || b.emoji,
        descripcion: p.descripcion || `Tema propio basado en «${b.nombre}».`,
        propio: true,
        base: p.base,
        textos: { ...b.textos, ...(p.textos || {}) },
      };
    }
    return { ...DE_SERIE[POR_DEFECTO], propio: false, base: POR_DEFECTO };
  }

  let fijado = null;
  /** Fija un tema solo en esta página (vistas previas); null = el guardado. */
  function fijar(id) {
    fijado = id && (DE_SERIE[id] || propios().some((t) => t.id === id)) ? id : null;
  }
  function idActivo() {
    if (fijado) return fijado;
    let id = "";
    try { id = localStorage.getItem(CLAVE_TEMA) || ""; } catch (_e) { /* nada */ }
    if (id && (DE_SERIE[id] || propios().some((t) => t.id === id))) return id;
    // Sin tema guardado: el que se eligió en el instalador (va en la
    // dirección de OBS). Se guarda para que el panel de ajustes lo vea;
    // a partir de ahí manda lo que se elija en el panel.
    try {
      const h = new URLSearchParams(location.hash.replace(/^#/, "")).get("tema") ||
        new URLSearchParams(location.search).get("tema");
      if (h && DE_SERIE[h]) {
        try { localStorage.setItem(CLAVE_TEMA, h); } catch (_e) { /* nada */ }
        return h;
      }
    } catch (_e) { /* sin location */ }
    return POR_DEFECTO;
  }
  function activo() {
    return obtener(idActivo());
  }
  function elegir(id) {
    localStorage.setItem(CLAVE_TEMA, id);
  }

  function lista() {
    return [...ORDEN.map((id) => obtener(id)), ...propios().map((p) => obtener(p.id))];
  }

  // Claves que dependen del tema (cada tema guarda las suyas): todos los
  // textos que define un tema de serie y los colores, letras y texturas.
  const PREFIJOS_TEMA = ["tinta_", "fondo_", "marco_", "textura_", "tituloColor_", "tituloFuente_", "tituloTam_", "personaje_", "personajeLado_", "personajeAlto_", "personajeTam_", "emotes_", "emotesModo_"];
  let clavesTema = null;
  function esTematica(k) {
    if (!clavesTema) {
      clavesTema = new Set(["mensajeColor", "mensajeFuente", "lurkEstilo"]);
      Object.values(DE_SERIE).forEach((t) => Object.keys(t.textos || {}).forEach((c) => clavesTema.add(c)));
    }
    return clavesTema.has(k) || PREFIJOS_TEMA.some((p) => k.startsWith(p));
  }

  /** Crea un tema propio copiando otro (con lo que se haya cambiado en él). */
  function duplicar(desdeId, nombre, cambiosActuales) {
    const origen = obtener(desdeId);
    const id = "propio-" + Date.now().toString(36);
    const nuevo = {
      id,
      nombre: String(nombre || `${origen.nombre} (copia)`).slice(0, 40),
      emoji: origen.emoji,
      base: origen.base,
      textos: { ...(origen.propio ? origen.textos : {}), ...(cambiosActuales || {}) },
    };
    guardarPropios([...propios(), nuevo]);
    return id;
  }
  function renombrar(id, nombre, emoji) {
    guardarPropios(propios().map((t) => t.id === id ? { ...t, nombre: String(nombre || t.nombre).slice(0, 40), emoji: emoji || t.emoji } : t));
  }
  function cambiarBase(id, base) {
    if (!DE_SERIE[base]) return;
    guardarPropios(propios().map((t) => t.id === id ? { ...t, base } : t));
  }
  function borrar(id) {
    guardarPropios(propios().filter((t) => t.id !== id));
    try {
      localStorage.removeItem("kitAlertas.textos." + id);
      if (localStorage.getItem(CLAVE_TEMA) === id) localStorage.removeItem(CLAVE_TEMA);
    } catch (_e) { /* nada */ }
  }
  /** Añade (o sustituye) un tema propio importado de un archivo. */
  function importar(datos) {
    if (!datos || !datos.base || !DE_SERIE[datos.base]) throw new Error("El archivo no es un tema válido.");
    const id = "propio-" + Date.now().toString(36);
    const textos = {};
    for (const [k, v] of Object.entries(datos.textos || {})) {
      if (esTematica(k) && (typeof v === "string" || Array.isArray(v))) textos[k] = v;
    }
    guardarPropios([...propios(), { id, nombre: String(datos.nombre || "Tema importado").slice(0, 40), emoji: datos.emoji || "🎨", base: datos.base, textos }]);
    if (datos.imagenes && typeof datos.imagenes === "object") {
      for (const [k, v] of Object.entries(datos.imagenes)) {
        if (/^[a-z]+$/i.test(k) && /^data:image\//.test(String(v))) {
          try { localStorage.setItem(`kitAlertas.imagen.${id}.${k}`, v); } catch (_e) { /* sin sitio */ }
        }
      }
    }
    return id;
  }
  /** Datos para exportar un tema (con lo cambiado en el panel y sus imágenes). */
  function exportar(id) {
    const t = obtener(id);
    const cambios = leerJson("kitAlertas.textos." + id, {});
    const imagenes = {};
    try {
      const prefijo = `kitAlertas.imagen.${id}.`;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith(prefijo)) imagenes[k.slice(prefijo.length)] = localStorage.getItem(k);
      }
    } catch (_e) { /* nada */ }
    return {
      formato: "kit-alertas-tema",
      version: 1,
      nombre: t.nombre,
      emoji: t.emoji,
      base: t.base,
      textos: { ...(t.propio ? t.textos : {}), ...cambios },
      imagenes,
    };
  }

  // --- Imágenes propias de cada tema (personaje, vehículo del !lurk…) -----
  function imagen(nombre, id) {
    try {
      return localStorage.getItem(`kitAlertas.imagen.${id || idActivo()}.${nombre}`) || "";
    } catch (_e) {
      return "";
    }
  }
  function guardarImagen(nombre, dataUrl, id) {
    const k = `kitAlertas.imagen.${id || idActivo()}.${nombre}`;
    if (dataUrl) localStorage.setItem(k, dataUrl);
    else localStorage.removeItem(k);
  }

  // --- Aplicar el tema a la página -----------------------------------------
  let hojaCargada = "";
  /** Pone la clase tema-<base> en <html> y carga su hoja de estilos. */
  function aplicar(id, raizRelativa) {
    if (typeof document === "undefined") return null;
    const t = obtener(id || idActivo());
    const html = document.documentElement;
    [...html.classList].filter((c) => c.startsWith("tema-")).forEach((c) => html.classList.remove(c));
    html.classList.add("tema-" + t.base);
    html.dataset.tema = t.id;
    if (hojaCargada !== t.base) {
      hojaCargada = t.base;
      let link = document.getElementById("hoja-tema");
      if (!link) {
        link = document.createElement("link");
        link.id = "hoja-tema";
        link.rel = "stylesheet";
        document.head.appendChild(link);
      }
      link.href = `${raizRelativa != null ? raizRelativa : RAIZ}temas/${t.base}.css`;
    }
    return t;
  }

  global.KitAlertas = Object.assign(global.KitAlertas || {}, {
    temas: {
      registrar,
      obtener,
      activo,
      idActivo,
      fijar,
      elegir,
      lista,
      propios,
      duplicar,
      renombrar,
      cambiarBase,
      borrar,
      importar,
      exportar,
      esTematica,
      imagen,
      guardarImagen,
      aplicar,
      DE_SERIE,
      CLAVE_TEMA,
      CLAVE_PROPIOS,
    },
  });
})(globalThis);
