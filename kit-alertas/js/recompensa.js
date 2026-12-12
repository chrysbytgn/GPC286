// Lógica pura del cartel: recompensa, rango y textos.
// Script clásico (sin módulos) para que funcione abriendo el archivo
// directamente desde disco y como fuente local en OBS.
(function (global) {
  "use strict";

  // Multiplicador según el precio real de cada tier (4,99 / 9,99 / 24,99).
  const MULTIPLICADOR = { 1: 1, 2: 2, 3: 5 };

  const ESTILO = { 1: "papel", 2: "plata", 3: "oro" };
  const NOMBRE_TIER = {
    1: "Cartel de papel",
    2: "Cartel de plata",
    3: "Cartel de oro",
  };

  const RANGOS_MESES = [
    { desde: 36, texto: "Mito de la frontera" },
    { desde: 24, texto: "Leyenda del Oeste" },
    { desde: 12, texto: "Bandido peligroso" },
    { desde: 6, texto: "Forajido" },
    { desde: 2, texto: "Cuatrero" },
    { desde: 1, texto: "Forastero" },
  ];

  const RANGOS_REGALO = [
    { desde: 50, texto: "Asaltatrenes" },
    { desde: 10, texto: "Robabancos" },
    { desde: 5, texto: "Contrabandista generoso" },
    { desde: 1, texto: "Benefactor de la banda" },
  ];

  const RANGOS_BITS = [
    { desde: 10000, texto: "Magnate del ferrocarril" },
    { desde: 5000, texto: "Barón de la plata" },
    { desde: 1000, texto: "Minero afortunado" },
    { desde: 100, texto: "Buscador de oro" },
    { desde: 1, texto: "Tirador de calderilla" },
  ];

  // Textos del cartel. Se pueden cambiar desde ajustes.html.
  // Marcadores: {canal}, {meses}, {cantidad}, {subs} (suscripción/suscripciones), {cartel}.
  const TEXTOS_POR_DEFECTO = {
    titulo: "SE BUSCA",
    subtitulo: "VIVO O EN DIRECTO",
    etiquetaRecompensa: "RECOMPENSA",
    delitoNuevo: "Por unirse a la banda de {canal}",
    delitoRenovacion: "Por {meses} meses cabalgando con {canal}",
    delitoRegalo: "Por regalar {cantidad} {subs} a la banda de {canal}",
    delitoRegalado: "Capturado con una suscripción de regalo",
    anonimo: "Forajido anónimo",
    pie: "Oficina del sheriff de {canal} · {cartel}",
    cinta: "¡OBJETIVO PLUS CONSEGUIDO!",
    creditosTitulo: "LOS MÁS BUSCADOS",
    creditosGracias: "¡Gracias, forajidos!",
    rangos: RANGOS_MESES.map((r) => r.texto).reverse(),
    rangosRegalo: RANGOS_REGALO.map((r) => r.texto).reverse(),
    delitoPrime: "Por unirse a la banda de {canal} con Prime",
    tituloCastigo: "CASTIGADO",
    subtituloCastigo: "SIN SALIR DEL SALOON",
    delitoCastigo: "Castigado por orden de {canal}",
    tituloNoVas: "NO VAS",
    subtituloNoVas: "PROHIBIDO EL PASO",
    delitoNoVas: "{canal} ha dicho que no vas",
    creditosCastigos: "CASTIGADOS DEL DÍA",
    tituloRaid: "¡LLEGA LA BANDA!",
    subtituloRaid: "ASALTO AL PUEBLO",
    delitoRaid: "{usuario} asalta el pueblo de {canal}",
    etiquetaRaid: "{viewers} FORAJIDOS",
    tituloDuelo: "DUELO AL SOL",
    subtituloDuelo: "SOLO PUEDE QUEDAR UNO",
    delitoDuelo: "{ganador} gana el duelo a {perdedor}",
    etiquetaDuelo: "GANADOR",
    cintaHito: "¡{meses} MESES EN LA BANDA!",
    tituloFianza: "FIANZA PAGADA",
    subtituloFianza: "LIBERTAD BAJO PALABRA",
    delitoFianza: "{pagador} ha pagado la fianza de {usuario}",
    tituloVip: "SHERIFF DEL PUEBLO",
    subtituloVip: "HA LLEGADO LA LEY",
    delitoVip: "{usuario} patrulla el saloon de {canal}",
    tituloVipNuevo: "NUEVO SHERIFF",
    subtituloVipNuevo: "SE LE ENTREGA LA ESTRELLA",
    delitoVipNuevo: "{canal} nombra sheriff a {usuario}",
    // Primer mensaje del directo.
    tituloPrimero: "¡PRIMER FORAJIDO!",
    subtituloPrimero: "EL PRIMERO EN LLEGAR AL SALOON",
    delitoPrimero: "{usuario} llegó antes que nadie",
    primerForajido: "si",
    // Aniversario de follow.
    tituloAniversario: "¡ANIVERSARIO!",
    subtituloAniversario: "{años} EN EL PUEBLO",
    delitoAniversario: "{usuario} sigue a {canal} desde hace {años}",
    aniversarios: "si",
    // Apuestas (predicciones de Twitch con puntos del canal).
    tituloApuestaInicio: "¡HAGAN SUS APUESTAS!",
    tituloApuesta: "APUESTAS CERRADAS",
    subtituloApuesta: "{pregunta}",
    delitoApuesta: "Ganó «{resultado}». {usuario} se lleva {puntos} puntos",
    delitoApuestaSinGanador: "Ganó «{resultado}»",
    delitoApuestaInicio: "{opciones}",
    apuestas: "si", // si | final | no
    // !lurk: diligencia que cruza la pantalla.
    lurk: "si",
    comandoLurk: "!lurk",
    comandoNoFoto: "!nofoto",
    comandoSiFoto: "!sifoto",
    textoLurk: "{usuario} se va en la diligencia… ¡vuelve pronto!",
    lurkAltura: "abajo", // abajo | arriba
    lurkEstilo: "dibujo", // dibujo (el vehículo del tema) | propia (imagen subida)
    lurkTamano: "100", // %
    lurkSegundos: "11",
    // Saco del objetivo de subs (objetivo.html).
    objetivoTitulo: "BOTÍN DE LA BANDA",
    objetivoSubs: "100",
    objetivoModo: "subs", // subs | puntos
    objetivoPosicion: "abajo-izquierda",
    objetivoTamano: "100",
    creditosVip: "SHERIFFS DEL PUEBLO",
    creditosRaids: "BANDAS QUE ASALTARON EL PUEBLO",
    creditosDuelos: "GANADORES DE DUELOS",
    rankingTitulo: "LOS MÁS BUSCADOS DEL MES",
    tituloFollow: "FORASTERO",
    subtituloFollow: "VISTO EN EL PUEBLO",
    delitoFollow: "Acaba de seguir a {canal}",
    delitoBits: "Por disparar {bits} bits en el saloon de {canal}",
    etiquetaBits: "{bits} BITS",
    rangosBits: RANGOS_BITS.map((r) => r.texto).reverse(),
    etiquetaPrime: "PRIME",
    fuenteTitulo: "Rye",
    fuenteTexto: "Special Elite",
    // Ajustes (no son textos visibles):
    cartelPrime: "propio", // propio | tier1
    follows: "si", // si | no
    bits: "si", // si | no
    bitsMinimo: "1",
    castigos: "si", // si | no: carteles CASTIGADO / NO VAS
    castigosMods: "si", // si: también los mods pueden usarlos
    comandoCastigo: "!castigo",
    comandoNoVas: "!novas",
    castigosEnCreditos: "no", // si: sección propia en los créditos
    creditosCumple: "si", // cumpleaños del día en los créditos
    creditosFollows: "si", // seguidores nuevos en los créditos
    creditosAgrupar: "6", // a partir de cuántas personas se agrupan en cuadrícula
    raids: "si",
    raidsMinimo: "1", // espectadores mínimos
    duelos: "si",
    duelosQuien: "todos", // todos | mods (incluye VIP y emisora)
    duelosEspera: "60", // segundos entre duelos
    comandoDuelo: "!duelo",
    hitos: "6, 12, 24, 36",
    fianza: "si",
    comandoFianza: "!fianza", // emisión y mods: liberar sin canjear puntos
    recompensaFianza: "Pagar fianza", // nombre de la recompensa de puntos del canal
    vipSheriff: "si", // cartel la primera vez que escribe cada VIP en el directo
    vipNuevo: "si",
    vipInsignia: "si", // estrella junto al nombre en los carteles
    creditosVipSeccion: "si",
    creditosRaidsSeccion: "si",
    creditosDuelosSeccion: "si",
    rankingCriterio: "recompensa", // recompensa | meses | bits
    rankingPosicion: "centro",
    rankingTamano: "100",
    // Sonido por tipo de cartel: campana | monedas | disparo | silbido |
    // espuelas | propio (archivo subido) | ninguno. Volumen de 0 a 100.
    sonido1: "campana",
    sonido2: "monedas",
    sonido3: "disparo",
    sonidoPrime: "silbido",
    sonidoFollow: "espuelas",
    sonidoBits: "monedas",
    sonidoCastigo: "cerrojo",
    sonidoRaid: "estampida",
    sonidoDuelo: "disparo",
    sonidoFianza: "monedas",
    sonidoVip: "silbido",
    sonidoPrimero: "campana",
    sonidoAniversario: "monedas",
    sonidoApuesta: "monedas",
    sonidoLurk: "espuelas",
    sonidoNoVas: "cadenas",
    menosMovimiento: "auto",
    colaPrioridad: "si",
    colaMaxima: "10",
    repeticionSegundos: "60",
    volumen1: "60",
    volumen2: "60",
    volumen3: "60",
    volumenPrime: "60",
    volumenFollow: "40",
    volumenBits: "60",
    volumenCastigo: "60",
    volumenRaid: "70",
    volumenDuelo: "60",
    volumenFianza: "60",
    volumenVip: "50",
    volumenPrimero: "40",
    volumenAniversario: "50",
    volumenApuesta: "50",
    volumenLurk: "40",
    volumenNoVas: "60",
    // Personaje del streamer (ilustración propia subida en Ajustes) junto al
    // cartel: personaje_<tipo> "" = según el tipo (sí en castigo, no vas, raid,
    // VIP y duelo, si hay dibujo subido), "si" o "no".
    // Diseño (vacío = el original). tinta/fondo/marco en #rrggbb,
    // textura "si" = usar la imagen subida. tamano 20-150 (%), posicion.
    ...Object.fromEntries(
      ["papel", "prime", "plata", "oro", "follow", "castigo", "novas", "raid", "duelo", "vip"].flatMap((k) =>
        ["tinta_", "fondo_", "marco_", "textura_", "tituloColor_", "tituloTam_", "tituloFuente_", "posicion_", "tamano_", "emotes_", "emotesModo_", "personaje_", "personajeLado_", "personajeAlto_", "personajeTam_"].map((c) => [c + k, ""])
      ),
    ),
    tamano: "",
    posicion: "",
    // Mensajes que escriben con las resubs y los bits.
    mensajes: "si", // si | no | subs | bits
    mensajeTam: "100", // % del tamaño normal
    mensajeColor: "",
    mensajeFuente: "",
    mensajeLineas: "3",
    // Ranking del chat en los créditos: quién habla más y quién manda más emotes.
    creditosCharlatanSeccion: "si",
    creditosCharlatan: "EL MÁS CHARLATÁN DEL SALOON",
    creditosEmotesSeccion: "si",
    creditosEmotes: "REY DE LOS EMOTES",
    creditosChatPuestos: "3",
    chatBots: "nightbot streamelements streamlabs moobot fossabot wizebot soundalerts sery_bot botrixoficial kofistreambot pokemoncommunitygame",
    // Emotes de adorno: tamaño en px.
    emotesTam: "56",
    // Textos que pone cada tema (aquí, los del Oeste).
    nombreMoneda: "",
    nombreTier1: "Cartel de papel",
    nombreTier2: "Cartel de plata",
    nombreTier3: "Cartel de oro",
    nombrePrime: "Cartel Prime",
    iconoApuesta: "🪙🂡🪙",
    creditosPre: "OFICINA DEL SHERIFF DE {canal}",
    creditosVacio: "Hoy no se ha capturado a ningún forajido… pero el sheriff seguirá vigilando.",
    creditosOro: "CARTELES DE ORO",
    creditosPlata: "CARTELES DE PLATA",
    creditosPapel: "CARTELES DE PAPEL",
    creditosPrime: "CARTELES PRIME",
    creditosRegalos: "BENEFACTORES DE LA BANDA",
    creditosBits: "PISTOLEROS DEL SALOON",
    creditosSeguidores: "FORASTEROS NUEVOS",
    creditosTotal: "RECOMPENSA TOTAL DEL DÍA",
    fraseBits: "Disparó {bits} bits en el saloon",
    fraseFollow: "Llegó al pueblo",
    fraseRaid: "Asaltó el pueblo con {viewers} forajidos",
    palabraRaid: "forajidos",
    fraseVip: "★ Sheriff del pueblo",
    fraseCastigo: "Castigado sin salir del saloon",
    fraseSub: "{quien} · {meses} meses en la banda",
    fraseSubNueva: "{quien} · se une a la banda",
    fraseRegalado: "Capturado con una sub de regalo",
    albumTitulo: "Álbum de forajidos",
    albumVacio: "Ni un forajido a la vista",
    rankingVacio: "Este mes aún no hay forajidos en el tablón.",
    // Ambientación de temporada encima del tema (js/ambientes.js).
    ambiente: "auto", // auto | no | primavera | verano | otono | invierno | lluvia | halloween | navidad | sanvalentin | anonuevo | propia
    ambienteParticulas: "si",
    ambienteAdornos: "si",
    ambienteCreditos: "si",
    ambienteEmojis: "✨ 🎉 ⭐",
    tema: "",
    cumpleTitulo: "SE BUSCA",
    cumpleSubtitulo: "POR CUMPLIR AÑOS",
    cumpleCinta: "¡FELIZ CUMPLEAÑOS!",
    cumpleDelitoEdad: "Acusado de cumplir {edad} años en pleno directo",
    cumpleDelitoSinEdad: "Acusado de cumplir años en pleno directo",
    cumpleRecompensa: "Una tarta y un abrazo",
    cumplePie: "Oficina del sheriff de {canal}",
  };

  /** Acorta un mensaje sin partir palabras («…» al final si sobra). */
  function recortar(texto, max) {
    const t = String(texto || "").replace(/\s+/g, " ").trim();
    if (t.length <= max) return t;
    const corte = t.slice(0, max);
    const espacio = corte.lastIndexOf(" ");
    return `${(espacio > max * 0.6 ? corte.slice(0, espacio) : corte).trim()}…`;
  }

  /** Textos de serie del tema (los por defecto + los del tema). */
  function textosDelTema(id) {
    const temas = global.KitAlertas && global.KitAlertas.temas;
    const tema = temas ? (id ? temas.obtener(id) : temas.activo()) : null;
    const t = { ...TEXTOS_POR_DEFECTO };
    if (tema && tema.textos) {
      for (const [k, v] of Object.entries(tema.textos)) if (k in t) t[k] = Array.isArray(v) ? [...v] : v;
    }
    return t;
  }

  /** Mezcla textos guardados con los del tema y los de por defecto (ignora vacíos). */
  function mezclarTextos(guardados) {
    const t = textosDelTema(guardados && guardados.tema);
    for (const [k, v] of Object.entries(guardados || {})) {
      if (!(k in t)) continue;
      if (Array.isArray(t[k])) {
        t[k] = t[k].map((d, i) =>
          Array.isArray(v) && typeof v[i] === "string" && v[i].trim() ? v[i] : d
        );
      } else if (typeof v === "string" && v.trim()) {
        t[k] = v;
      }
    }
    return t;
  }

  /** Sustituye {marcadores} en una plantilla. */
  function plantilla(texto, valores) {
    return String(texto).replace(
      /\{([\wñ]+)\}/g,
      (m, clave) => (clave in valores ? String(valores[clave]) : m),
    );
  }

  /** Convierte "1000" | "2000" | "3000" | 1 | 2 | 3 en 1, 2 o 3. */
  function normalizarTier(tier) {
    const n = Number(tier);
    if (n >= 3000 || n === 3) return 3;
    if (n >= 2000 || n === 2) return 2;
    return 1;
  }

  function entero(valor, minimo) {
    const n = Math.floor(Number(valor));
    return Number.isFinite(n) && n >= minimo ? n : minimo;
  }

  const PUNTOS_PLUS = { 1: 1, 2: 2, 3: 6 };

  /**
   * Puntos Plus que suma un evento. Twitch solo cuenta las subs de pago
   * recurrentes: ni los regalos ni Prime suman.
   */
  function puntosPlus(evento) {
    if (!evento || evento.tipo === "regalo" || evento.tipo === "regalado") return 0;
    if (["follow", "bits", "castigo", "novas", "raid", "duelo", "fianza", "vip", "vipnuevo"].includes(evento.tipo)) return 0;
    if (evento.prime) return 0;
    return PUNTOS_PLUS[normalizarTier(evento.tier)];
  }

  /** Recompensa = base × cantidad (meses o subs regaladas) × multiplicador del tier. */
  function calcularRecompensa(cantidad, tier, base) {
    const b = Number.isFinite(Number(base)) && Number(base) > 0
      ? Number(base)
      : 1000;
    return Math.round(
      b * entero(cantidad, 1) * MULTIPLICADOR[normalizarTier(tier)],
    );
  }

  /** Índice del rango (0 = el más bajo) para una cantidad. */
  function indiceRango(lista, cantidad) {
    const n = entero(cantidad, 1);
    return lista.length - 1 - lista.findIndex((r) => n >= r.desde);
  }

  /** 12000 -> "12.000" (es-ES no agrupa números de 4 cifras con Intl). */
  function formatearNumero(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function plural(n, singular, plur) {
    return n === 1 ? singular : plur;
  }

  /**
   * Construye todo lo que muestra un cartel a partir de un evento normalizado:
   * { tipo: "nuevo" | "renovacion" | "regalo" | "regalado",
   *   usuario, login, tier, meses, cantidad, anonimo, mensaje }
   */
  function construirCartel(evento, opciones) {
    const opc = opciones || {};
    const canal = opc.canal || "tu canal";
    const base = opc.base || 1000;
    const moneda = opc.moneda || "";
    const tier = normalizarTier(evento.tier);
    const tipo = evento.tipo || "nuevo";
    const textos = mezclarTextos(opc.textos);

    if (tipo === "follow") return cartelFollow(evento, textos, canal);
    if (tipo === "castigo" || tipo === "novas") return cartelCastigo(evento, textos, canal);
    if (["raid", "duelo", "fianza", "vip", "vipnuevo", "primero", "aniversario", "apuesta", "apuestainicio"].includes(tipo)) {
      return cartelEspecial(evento, textos, canal);
    }
    if (tipo === "bits") return cartelBits(evento, textos, canal, base, moneda);

    let cantidad;
    let delito;
    let rangoTexto;

    if (tipo === "regalo") {
      cantidad = entero(evento.cantidad, 1);
      delito = plantilla(textos.delitoRegalo, {
        canal,
        cantidad,
        subs: plural(cantidad, "suscripción", "suscripciones"),
      });
      rangoTexto = textos.rangosRegalo[indiceRango(RANGOS_REGALO, cantidad)];
    } else {
      cantidad = tipo === "renovacion" ? entero(evento.meses, 1) : 1;
      if (tipo === "renovacion" && cantidad > 1) {
        delito = plantilla(textos.delitoRenovacion, { canal, meses: cantidad });
      } else if (tipo === "regalado") {
        delito = plantilla(textos.delitoRegalado, { canal });
      } else if (evento.prime && textos.cartelPrime !== "tier1") {
        delito = plantilla(textos.delitoPrime, { canal });
      } else {
        delito = plantilla(textos.delitoNuevo, { canal });
      }
      rangoTexto = textos.rangos[indiceRango(RANGOS_MESES, cantidad)];
    }

    const anonimo = Boolean(evento.anonimo) || !evento.usuario;
    const recompensa = calcularRecompensa(cantidad, tier, base);

    const hito = tipo === "renovacion" && listaHitos(textos.hitos).includes(cantidad);
    const prime = Boolean(evento.prime) && tier === 1 && tipo !== "regalo" &&
      tipo !== "regalado";
    const cartelPrime = prime && textos.cartelPrime !== "tier1";
    const nombreTier = cartelPrime ? textos.nombrePrime : textos["nombreTier" + tier] || NOMBRE_TIER[tier];

    return {
      tier,
      prime,
      tipo,
      hito,
      cintaHito: hito ? plantilla(textos.cintaHito, { meses: cantidad }) : "",
      estilo: cartelPrime ? "papel prime" : ESTILO[tier],
      nombreTier,
      etiquetaPrime: cartelPrime ? textos.etiquetaPrime : "",
      nombre: anonimo ? textos.anonimo : String(evento.usuario),
      login: anonimo ? null : (evento.login || null),
      anonimo,
      delito,
      rango: rangoTexto,
      cantidad,
      recompensa,
      recompensaTexto: `${moneda}${formatearNumero(recompensa)}`,
      moneda,
      mensaje: recortar(evento.mensaje, 200),
      titulo: textos.titulo,
      subtitulo: textos.subtitulo,
      etiquetaRecompensa: textos.etiquetaRecompensa,
      cinta: textos.cinta,
      pie: plantilla(textos.pie, { canal, cartel: nombreTier }),
    };
  }

  /** Cartel pequeño y sencillo para un nuevo seguidor (sin recompensa). */
  function cartelFollow(evento, textos, canal) {
    return {
      tier: 0,
      tipo: "follow",
      estilo: "papel follow",
      nombreTier: "Aviso de follow",
      nombre: String(evento.usuario || ""),
      login: evento.login || null,
      anonimo: false,
      delito: plantilla(textos.delitoFollow, { canal }),
      rango: "",
      cantidad: 1,
      recompensa: 0,
      sinRecompensa: true,
      mensaje: "",
      titulo: textos.tituloFollow,
      subtitulo: textos.subtituloFollow,
      etiquetaRecompensa: "",
      etiquetaPrime: "",
      cinta: "",
      pie: "",
    };
  }

  /** Lista de hitos «6, 12, 24» -> [6, 12, 24]. */
  function listaHitos(texto) {
    return String(texto || "").split(/[^0-9]+/).map(Number).filter((n) => n > 0);
  }

  /** Carteles de raid, duelo, fianza y VIP (sin recompensa). */
  function cartelEspecial(evento, textos, canal) {
    const tipo = evento.tipo;
    const usuario = String(evento.usuario || "");
    const anos = entero(evento.anos, 1);
    const v = {
      canal, usuario, pagador: evento.pagador || "", ganador: usuario, perdedor: evento.rival || "",
      viewers: formatearNumero(entero(evento.viewers, 1)),
      "años": `${anos} ${anos === 1 ? "AÑO" : "AÑOS"}`,
      pregunta: String(evento.pregunta || ""),
      resultado: String(evento.resultado || ""),
      puntos: formatearNumero(entero(evento.puntos, 0)),
      opciones: (evento.opciones || []).join(" · "),
    };
    // Las frases de años en minúscula dentro del texto del delito.
    const vDelito = { ...v, "años": `${anos} ${anos === 1 ? "año" : "años"}` };
    const T = {
      raid: ["tituloRaid", "subtituloRaid", "delitoRaid", "papel raid", "Cartel de raid"],
      duelo: ["tituloDuelo", "subtituloDuelo", "delitoDuelo", "papel duelo", "Cartel de duelo"],
      fianza: ["tituloFianza", "subtituloFianza", "delitoFianza", "papel fianza", "Cartel de fianza"],
      vip: ["tituloVip", "subtituloVip", "delitoVip", "oro vip", "Cartel de sheriff"],
      vipnuevo: ["tituloVipNuevo", "subtituloVipNuevo", "delitoVipNuevo", "oro vip vipnuevo", "Cartel de sheriff"],
      primero: ["tituloPrimero", "subtituloPrimero", "delitoPrimero", "papel follow primero", "Primer forajido"],
      aniversario: ["tituloAniversario", "subtituloAniversario", "delitoAniversario", "plata aniversario", "Cartel de aniversario"],
      apuesta: ["tituloApuesta", "subtituloApuesta", evento.usuario ? "delitoApuesta" : "delitoApuestaSinGanador", "papel apuesta", "Cartel de apuestas"],
      apuestainicio: ["tituloApuestaInicio", "subtituloApuesta", "delitoApuestaInicio", "papel apuesta", "Cartel de apuestas"],
    }[tipo];
    return {
      tier: 0,
      tipo,
      estilo: T[3],
      nombreTier: T[4],
      nombre: usuario,
      login: evento.login || null,
      anonimo: false,
      delito: plantilla(textos[T[2]], vDelito),
      rango: "",
      cantidad: entero(evento.viewers, 1),
      recompensa: 0,
      sinRecompensa: true,
      mensaje: evento.mensaje ? String(evento.mensaje).slice(0, 100) : "",
      titulo: plantilla(textos[T[0]], v),
      subtitulo: plantilla(textos[T[1]], v),
      sinFoto: tipo === "apuestainicio" || (tipo === "apuesta" && !evento.usuario),
      etiquetaRecompensa: "",
      etiquetaPrime: "",
      etiquetaBits: tipo === "raid" ? plantilla(textos.etiquetaRaid, v) : "",
      etiquetaDuelo: tipo === "duelo" ? textos.etiquetaDuelo : "",
      rival: evento.rival || "",
      rivalAvatar: evento.rivalAvatar || null,
      cinta: "",
      pie: plantilla(textos.pie, { canal, cartel: plantilla(textos[T[0]], v).toLowerCase().replace(/^¡|!$/g, "").replace(/^./, (c) => c.toUpperCase()) }),
    };
  }

  /** Carteles de broma: CASTIGADO (rejas) y NO VAS (cadena y candado). */
  function cartelCastigo(evento, textos, canal) {
    const novas = evento.tipo === "novas";
    return {
      tier: 0,
      tipo: evento.tipo,
      estilo: novas ? "papel novas" : "papel castigo",
      nombreTier: novas ? "Cartel de no vas" : "Cartel de castigo",
      nombre: String(evento.usuario || ""),
      login: evento.login || null,
      anonimo: false,
      delito: plantilla(novas ? textos.delitoNoVas : textos.delitoCastigo, { canal }),
      rango: "",
      cantidad: 1,
      recompensa: 0,
      sinRecompensa: true,
      mensaje: evento.mensaje ? String(evento.mensaje).slice(0, 100) : "",
      titulo: novas ? textos.tituloNoVas : textos.tituloCastigo,
      subtitulo: novas ? textos.subtituloNoVas : textos.subtituloCastigo,
      etiquetaRecompensa: "",
      etiquetaPrime: "",
      cinta: "",
      pie: plantilla(textos.pie, { canal, cartel: (novas ? textos.tituloNoVas : textos.tituloCastigo).toLowerCase().replace(/^./, (c) => c.toUpperCase()) }),
    };
  }

  /**
   * Lee un comando de castigo del chat: «!castigo @pepe por spoilear».
   * Sin usuario, se castiga a `ultimo` (quien escribió antes en el chat).
   * Devuelve { tipo, login, motivo } o null.
   */
  function interpretarComando(texto, textos, ultimo) {
    const t = mezclarTextos(textos);
    const partes = String(texto || "").trim().split(/\s+/);
    const cmd = (partes.shift() || "").toLowerCase();
    let tipo = null;
    if (cmd === t.comandoCastigo.trim().toLowerCase()) tipo = "castigo";
    else if (cmd === t.comandoNoVas.trim().toLowerCase()) tipo = "novas";
    if (!tipo) return null;
    let login = null;
    if (partes.length && /^@?[a-z0-9_]{3,25}$/i.test(partes[0]) &&
      (partes[0].startsWith("@") || partes.length === 1 || !/^(por|porque|que)$/i.test(partes[0]))) {
      login = partes.shift().replace(/^@/, "").toLowerCase();
    }
    if (!login) login = ultimo ? String(ultimo).toLowerCase() : null;
    if (!login) return null;
    const motivo = partes.join(" ").trim();
    return { tipo, login, motivo };
  }

  /** Cartel de bits: papel, plata u oro según la cantidad. */
  function cartelBits(evento, textos, canal, base, moneda) {
    const bits = entero(evento.bits, 1);
    const tier = bits >= 5000 ? 3 : bits >= 1000 ? 2 : 1;
    const anonimo = Boolean(evento.anonimo) || !evento.usuario;
    const recompensa = Math.max(1, Math.round((bits * (Number(base) > 0 ? Number(base) : 1000)) / 100));
    const cifra = formatearNumero(bits);
    return {
      tier,
      tipo: "bits",
      estilo: `${ESTILO[tier]} bits`,
      nombreTier: "Cartel de bits",
      nombre: anonimo ? textos.anonimo : String(evento.usuario),
      login: anonimo ? null : (evento.login || null),
      anonimo,
      delito: plantilla(textos.delitoBits, { canal, bits: cifra }),
      rango: textos.rangosBits[indiceRango(RANGOS_BITS, bits)],
      cantidad: bits,
      recompensa,
      recompensaTexto: `${moneda}${formatearNumero(recompensa)}`,
      moneda,
      mensaje: recortar(String(evento.mensaje || "").replace(/\b[A-Za-z]+\d+\b/g, ""), 200),
      titulo: textos.titulo,
      subtitulo: textos.subtitulo,
      etiquetaRecompensa: textos.etiquetaRecompensa,
      etiquetaPrime: "",
      etiquetaBits: plantilla(textos.etiquetaBits, { bits: cifra }),
      cinta: textos.cinta,
      pie: plantilla(textos.pie, { canal, cartel: textos["nombreTier" + tier] || "Bits" }),
    };
  }

  global.KitAlertas = Object.assign(global.KitAlertas || {}, {
    normalizarTier,
    calcularRecompensa,
    formatearNumero,
    construirCartel,
    interpretarComando,
    listaHitos,
    puntosPlus,
    plantilla,
    mezclarTextos,
    textosDelTema,
    TEXTOS_POR_DEFECTO,
  });
})(globalThis);
