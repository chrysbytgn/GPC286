// Pruebas: deno test alerta-cumple/js/cumpleanos_test.js  (o node --test)
import "./cumpleanos.js";
const C = globalThis.Cumple;
const t = globalThis.Deno ? Deno.test : (await import("node:test")).default;
const igual = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${JSON.stringify(a)} != ${JSON.stringify(b)}`); };

t("fechas en muchos formatos", () => {
  igual(C.parsearFecha("15/03"), { dia: 15, mes: 3, anio: null });
  igual(C.parsearFecha("15/03/1995"), { dia: 15, mes: 3, anio: 1995 });
  igual(C.parsearFecha("5-3-95"), { dia: 5, mes: 3, anio: 1995 });
  igual(C.parsearFecha("1995-03-15"), { dia: 15, mes: 3, anio: 1995 });
  igual(C.parsearFecha("15 de marzo"), { dia: 15, mes: 3, anio: null });
  igual(C.parsearFecha("15 de Marzo de 1995"), { dia: 15, mes: 3, anio: 1995 });
  igual(C.parsearFecha("7 jul"), { dia: 7, mes: 7, anio: null });
  igual(C.parsearFecha(new Date(1995, 11, 12)), { dia: 12, mes: 12, anio: 1995 });
  igual(C.parsearFecha(34680), { dia: 12, mes: 12, anio: 1994 });
  igual(C.parsearFecha("31/02"), null);
  igual(C.parsearFecha("hola"), null);
});

t("columnas con o sin cabecera y en cualquier orden", () => {
  const r = C.filasALista([["Fecha nacimiento", "Nombre", "Usuario Twitch"], ["12/12/1995", "Pepe", "@Pepe_Streams"], ["15/03", "X", "ana_gamer"]]);
  igual(r.lista.map((e) => e.usuario), ["pepe_streams", "ana_gamer"]);
  const s = C.filasALista([["pepe_streams", "12/12"], ["otro_user", "1/1"]]);
  igual(s.lista.length, 2);
  igual(s.lista[0], { usuario: "pepe_streams", dia: 12, mes: 12, anio: null });
  const e = C.filasALista([["usuario", "fecha"], ["bien", "1/1"], ["mal", "ayer"], ["", "2/2"]]);
  igual(e.lista.length, 1);
  igual(e.errores.length, 2);
});

t("texto pegado desde Excel y CSV con punto y coma", () => {
  igual(C.leerTexto("a\t1/1\nb\t2/2"), [["a", "1/1"], ["b", "2/2"]]);
  igual(C.leerTexto("Usuario;Fecha\r\nx;3/3\r\n"), [["Usuario", "Fecha"], ["x", "3/3"]]);
});

t("cumple hoy, 29 de febrero y edad", () => {
  const hoy = new Date(2026, 11, 12);
  igual(C.cumpleHoy({ dia: 12, mes: 12 }, hoy), true);
  igual(C.cumpleHoy({ dia: 13, mes: 12 }, hoy), false);
  igual(C.cumpleHoy({ dia: 29, mes: 2 }, new Date(2026, 1, 28)), true);
  igual(C.cumpleHoy({ dia: 29, mes: 2 }, new Date(2028, 1, 28)), false);
  igual(C.edad({ dia: 12, mes: 12, anio: 1995 }, hoy), 31);
  igual(C.edad({ dia: 12, mes: 12, anio: null }, hoy), null);
});

t("saludos", () => {
  const p = ["hola", "buenas", "holi"];
  igual(C.esSaludo("Holaaa chat!!", p), true);
  igual(C.esSaludo("buenaaas tardes", p), true);
  igual(C.esSaludo("holiii 💖", p), true);
  igual(C.esSaludo("qué juego es este", p), false);
  igual(C.esSaludo("cholas", p), false);
});

t("textos con huecos", () => {
  igual(C.rellenar("Cumple {edad} en {canal}", { edad: 30, canal: "MiCanal" }), "Cumple 30 en MiCanal");
});

t("!cumple: se apunta con día y mes (sin año) y se borra", () => {
  igual(C.comandoCumple("!cumple 15/03/1990"), { accion: "apuntar", dia: 15, mes: 3 });
  igual(C.comandoCumple("!CUMPLE 7 de julio"), { accion: "apuntar", dia: 7, mes: 7 });
  igual(C.comandoCumple("!cumple borrar"), { accion: "borrar" });
  igual(C.comandoCumple("!cumple mañana"), null);
  igual(C.comandoCumple("hola !cumple 1/1"), null);
  const l = C.aplicarComando([{ usuario: "ana", dia: 1, mes: 1, anio: 1990 }], "@Ana", { accion: "apuntar", dia: 2, mes: 2 });
  igual(l, [{ usuario: "ana", dia: 2, mes: 2, anio: null, origen: "chat" }]);
  igual(C.aplicarComando(l, "ana", { accion: "borrar" }), []);
  igual(C.aplicarComando([], "ana", { accion: "borrar" }), null);
});
