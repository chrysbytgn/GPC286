// Lógica pura: leer la lista de cumpleaños, reconocer fechas, saber quién cumple hoy
// y si un mensaje es un saludo. Sin DOM, para poder probarlo con Deno.
(function (global) {
  "use strict";

  const MESES = {
    ene: 1, enero: 1, jan: 1, january: 1,
    feb: 2, febrero: 2, february: 2,
    mar: 3, marzo: 3, march: 3,
    abr: 4, abril: 4, apr: 4, april: 4,
    may: 5, mayo: 5,
    jun: 6, junio: 6, june: 6,
    jul: 7, julio: 7, july: 7,
    ago: 8, agosto: 8, aug: 8, august: 8,
    sep: 9, sept: 9, septiembre: 9, setiembre: 9, september: 9,
    oct: 10, octubre: 10, october: 10,
    nov: 11, noviembre: 11, november: 11,
    dic: 12, diciembre: 12, dec: 12, december: 12,
  };

  const DIAS_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  function valida(dia, mes, anio) {
    if (!(mes >= 1 && mes <= 12 && dia >= 1 && dia <= DIAS_MES[mes - 1])) return null;
    if (anio != null && (anio < 1900 || anio > 2100)) anio = null;
    return { dia, mes, anio: anio ?? null };
  }

  function anioCompleto(a) {
    if (a == null || a === "") return null;
    const n = Number(a);
    if (String(a).length === 2) return n > 30 ? 1900 + n : 2000 + n;
    return n;
  }

  // Número de serie de Excel (días desde 1899-12-30).
  function desdeSerieExcel(n) {
    const fecha = new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 86400000);
    return valida(fecha.getUTCDate(), fecha.getUTCMonth() + 1, fecha.getUTCFullYear());
  }

  /**
   * Convierte casi cualquier forma de escribir una fecha en {dia, mes, anio|null}.
   * Acepta: 15/03, 15/03/1995, 15-3-95, 1995-03-15, «15 de marzo», «15 mar 1995»,
   * fechas de Excel (número o Date). Devuelve null si no la entiende.
   */
  function parsearFecha(valor) {
    if (valor == null || valor === "") return null;
    if (valor instanceof Date && !isNaN(valor)) {
      // SheetJS crea las fechas a medianoche local: se leen en hora local.
      return valida(valor.getDate(), valor.getMonth() + 1, valor.getFullYear());
    }
    if (typeof valor === "number") {
      return valor > 59 && valor < 80000 ? desdeSerieExcel(valor) : null;
    }
    const t = String(valor).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (/^\d{5}(\.\d+)?$/.test(t)) return desdeSerieExcel(Number(t));

    let m = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); // 1995-03-15
    if (m) return valida(+m[3], +m[2], +m[1]);

    m = t.match(/^(\d{1,2})\s*[-/.]\s*(\d{1,2})(?:\s*[-/.]\s*(\d{2}|\d{4}))?$/); // 15/03(/1995)
    if (m) return valida(+m[1], +m[2], anioCompleto(m[3]));

    // 15 de marzo (de 1995) · 15 mar 1995 · 15-mar
    m = t.match(/^(\d{1,2})\s*(?:de\s+|[-/.\s])\s*([a-z]+)\.?(?:\s*(?:de\s+|[-/.\s])\s*(\d{2}|\d{4}))?$/);
    if (m && MESES[m[2]]) return valida(+m[1], MESES[m[2]], anioCompleto(m[3]));

    // marzo 15 (1995)
    m = t.match(/^([a-z]+)\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?$/);
    if (m && MESES[m[1]]) return valida(+m[2], MESES[m[1]], anioCompleto(m[3]));

    return null;
  }

  /** Limpia un usuario de Twitch: sin @, sin espacios, en minúsculas. */
  function limpiarUsuario(valor) {
    let t = String(valor ?? "").trim();
    const enlace = t.match(/twitch\.tv\/([A-Za-z0-9_]+)/i);
    if (enlace) t = enlace[1];
    return t.replace(/^@+/, "").replace(/\s+/g, "").toLowerCase();
  }

  const PISTAS_USUARIO = ["usuario", "user", "twitch", "nick", "login", "cuenta", "nombre", "name", "alias"];
  const PISTAS_FECHA = ["fecha", "cumple", "nacimiento", "birthday", "birth", "date", "dia", "día", "nac"];

  function normalizarCabecera(t) {
    return String(t ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  }

  /**
   * A partir de filas (arrays) de Excel/CSV, decide qué columna es el usuario y
   * cuál la fecha. Devuelve {usuario, fecha, cabecera} con índices.
   */
  function detectarColumnas(filas) {
    const primera = (filas[0] || []).map(normalizarCabecera);
    let usuario = primera.findIndex((c) => PISTAS_USUARIO.some((p) => c.includes(p)) && !PISTAS_FECHA.some((p) => c.startsWith(p)));
    let fecha = primera.findIndex((c) => PISTAS_FECHA.some((p) => c.includes(p)));
    // «Usuario de Twitch» gana a «Nombre» si hay los dos.
    const twitch = primera.findIndex((c) => c.includes("twitch") || c.includes("usuario") || c.includes("user"));
    if (twitch >= 0 && twitch !== fecha) usuario = twitch;
    const cabecera = usuario >= 0 || fecha >= 0;

    const datos = cabecera ? filas.slice(1) : filas;
    const columnas = Math.max(0, ...datos.slice(0, 50).map((f) => f.length));
    if (fecha < 0) {
      let mejor = -1;
      for (let c = 0; c < columnas; c++) {
        if (c === usuario) continue;
        const aciertos = datos.slice(0, 50).filter((f) => parsearFecha(f[c])).length;
        if (aciertos > mejor) { mejor = aciertos; fecha = c; }
      }
    }
    if (usuario < 0) {
      let mejor = -1;
      for (let c = 0; c < columnas; c++) {
        if (c === fecha) continue;
        const aciertos = datos.slice(0, 50).filter((f) => /^@?[a-z0-9_]{3,25}$/i.test(String(f[c] ?? "").trim())).length;
        if (aciertos > mejor) { mejor = aciertos; usuario = c; }
      }
    }
    return { usuario, fecha, cabecera };
  }

  /**
   * Convierte las filas en la lista de cumpleaños.
   * Devuelve {lista: [{usuario, dia, mes, anio}], errores: [{fila, texto}]}.
   */
  function filasALista(filas) {
    const limpias = (filas || []).filter((f) => Array.isArray(f) && f.some((c) => String(c ?? "").trim() !== ""));
    if (!limpias.length) return { lista: [], errores: [], columnas: null };
    const col = detectarColumnas(limpias);
    const lista = [];
    const errores = [];
    const vistos = new Map();
    const inicio = col.cabecera ? 1 : 0;
    for (let i = inicio; i < limpias.length; i++) {
      const fila = limpias[i];
      const usuario = limpiarUsuario(fila[col.usuario]);
      const fecha = parsearFecha(fila[col.fecha]);
      const numero = i + 1;
      if (!usuario) { errores.push({ fila: numero, texto: "falta el usuario" }); continue; }
      if (!/^[a-z0-9_]{2,25}$/.test(usuario)) { errores.push({ fila: numero, texto: `«${fila[col.usuario]}» no parece un usuario de Twitch` }); continue; }
      if (!fecha) { errores.push({ fila: numero, texto: `no entiendo la fecha «${fila[col.fecha] ?? ""}» de ${usuario}` }); continue; }
      const entrada = { usuario, dia: fecha.dia, mes: fecha.mes, anio: fecha.anio };
      if (vistos.has(usuario)) lista[vistos.get(usuario)] = entrada;
      else { vistos.set(usuario, lista.length); lista.push(entrada); }
    }
    return { lista, errores, columnas: col };
  }

  /** Lee texto CSV/TSV (también lo pegado desde Excel). */
  function leerTexto(texto) {
    const lineas = String(texto || "").replace(/\r/g, "").split("\n").filter((l) => l.trim());
    if (!lineas.length) return [];
    const muestra = lineas.slice(0, 10).join("\n");
    const sep = ["\t", ";", ","].map((s) => [s, muestra.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    return lineas.map((l) => l.split(sep).map((c) => c.trim().replace(/^"(.*)"$/, "$1")));
  }

  /** Clave del día local, p. ej. «2026-12-12». */
  function claveDia(fecha) {
    const d = fecha || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function esBisiesto(a) {
    return (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
  }

  /** ¿Cumple hoy? (el 29 de febrero se celebra el 28 en años no bisiestos). */
  function cumpleHoy(entrada, hoy) {
    const d = hoy || new Date();
    const dia = d.getDate();
    const mes = d.getMonth() + 1;
    if (entrada.mes === mes && entrada.dia === dia) return true;
    return entrada.mes === 2 && entrada.dia === 29 && mes === 2 && dia === 28 && !esBisiesto(d.getFullYear());
  }

  function edad(entrada, hoy) {
    if (!entrada || !entrada.anio) return null;
    const n = (hoy || new Date()).getFullYear() - entrada.anio;
    return n > 0 && n < 120 ? n : null;
  }

  function quitarAcentos(t) {
    return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  /** ¿El mensaje es un saludo? Busca alguna de las palabras (o su inicio). */
  function esSaludo(mensaje, palabras) {
    // Las letras repetidas cuentan una vez: «buenaaas» = «buenas», «holaaa» = «hola».
    const simple = (x) => quitarAcentos(x).replace(/([a-z])\1+/g, "$1");
    const t = " " + simple(mensaje).replace(/[^a-z0-9ñ\s]/g, " ").replace(/\s+/g, " ") + " ";
    return (palabras || []).some((p) => {
      const w = simple(p).trim();
      if (!w) return false;
      // «hola» reconoce «holaaa», «holi» reconoce «holiii».
      const exp = new RegExp(`\\s${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-z]*\\s`);
      return exp.test(t);
    });
  }

  /** Sustituye {usuario}, {edad}, {canal} en un texto. */
  function rellenar(texto, datos) {
    return String(texto || "").replace(/\{(\w+)\}/g, (_, k) => (datos[k] != null ? String(datos[k]) : ""));
  }

  const MESES_TEXTO = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function fechaBonita(e) {
    return `${e.dia} de ${MESES_TEXTO[e.mes - 1]}${e.anio ? ` de ${e.anio}` : ""}`;
  }

  /**
   * Autoinscripción desde el chat. «!cumple 15/03» apunta (solo día y mes:
   * aunque se escriba el año, no se guarda); «!cumple borrar» quita.
   * Devuelve {accion:"apuntar", dia, mes} | {accion:"borrar"} | null.
   */
  function comandoCumple(texto, comando) {
    const c = String(comando || "!cumple").toLowerCase();
    const t = String(texto || "").trim();
    if (t.toLowerCase().split(/\s+/)[0] !== c) return null;
    const resto = t.slice(c.length).trim();
    if (/^(borrar|quitar|olvidar|no|fuera)$/i.test(resto)) return { accion: "borrar" };
    const f = parsearFecha(resto);
    return f ? { accion: "apuntar", dia: f.dia, mes: f.mes } : null;
  }
  /** Aplica un comando a la lista: devuelve la lista nueva (o null si no cambia). */
  function aplicarComando(lista, usuario, cmd) {
    const u = limpiarUsuario(usuario);
    if (!u || !cmd) return null;
    const sin = (lista || []).filter((e) => e.usuario !== u);
    if (cmd.accion === "borrar") return sin.length === (lista || []).length ? null : sin;
    return [...sin, { usuario: u, dia: cmd.dia, mes: cmd.mes, anio: null, origen: "chat" }];
  }

  global.Cumple = Object.assign(global.Cumple || {}, {
    comandoCumple,
    aplicarComando,
    parsearFecha,
    limpiarUsuario,
    detectarColumnas,
    filasALista,
    leerTexto,
    claveDia,
    cumpleHoy,
    edad,
    esSaludo,
    rellenar,
    fechaBonita,
  });
})(globalThis);
