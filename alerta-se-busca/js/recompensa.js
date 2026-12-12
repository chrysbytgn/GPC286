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
   * recurrentes: los regalos no suman. (Prime no se distingue en EventSub.)
   */
  function puntosPlus(evento) {
    if (!evento || evento.tipo === "regalo" || evento.tipo === "regalado") return 0;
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

  function rango(lista, cantidad) {
    const n = entero(cantidad, 1);
    return lista.find((r) => n >= r.desde).texto;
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
    const canal = opc.canal || "Lapoblet";
    const base = opc.base || 1000;
    const moneda = opc.moneda || "";
    const tier = normalizarTier(evento.tier);
    const tipo = evento.tipo || "nuevo";

    let cantidad;
    let delito;
    let rangoTexto;

    if (tipo === "regalo") {
      cantidad = entero(evento.cantidad, 1);
      delito = `Por regalar ${cantidad} ${
        plural(cantidad, "suscripción", "suscripciones")
      } a la banda de ${canal}`;
      rangoTexto = rango(RANGOS_REGALO, cantidad);
    } else {
      cantidad = tipo === "renovacion" ? entero(evento.meses, 1) : 1;
      if (tipo === "renovacion" && cantidad > 1) {
        delito = `Por ${cantidad} meses cabalgando con ${canal}`;
      } else if (tipo === "regalado") {
        delito = `Capturado con una suscripción de regalo`;
      } else {
        delito = `Por unirse a la banda de ${canal}`;
      }
      rangoTexto = rango(RANGOS_MESES, cantidad);
    }

    const anonimo = Boolean(evento.anonimo) || !evento.usuario;
    const recompensa = calcularRecompensa(cantidad, tier, base);

    return {
      tier,
      estilo: ESTILO[tier],
      nombreTier: NOMBRE_TIER[tier],
      nombre: anonimo ? "Forajido anónimo" : String(evento.usuario),
      login: anonimo ? null : (evento.login || null),
      anonimo,
      delito,
      rango: rangoTexto,
      cantidad,
      recompensa,
      recompensaTexto: `${moneda}${formatearNumero(recompensa)}`,
      moneda,
      mensaje: evento.mensaje ? String(evento.mensaje).slice(0, 140) : "",
    };
  }

  global.SeBusca = Object.assign(global.SeBusca || {}, {
    normalizarTier,
    calcularRecompensa,
    formatearNumero,
    construirCartel,
    puntosPlus,
  });
})(globalThis);
