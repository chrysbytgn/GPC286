// Pruebas de las ambientaciones: deno test -A
import "./temporada.js";
const T = globalThis.SeBusca.temporada;
const es = (a, b) => { if (a !== b) throw new Error(`${a} ≠ ${b}`); };

Deno.test("temporada: fechas por defecto, fiestas primero y modo manual", () => {
  es(T.temaDeFecha("2026-10-31T12:00:00"), "halloween");
  es(T.temaDeFecha("2026-12-25T12:00:00"), "navidad");
  es(T.temaDeFecha("2026-12-31T12:00:00"), "anonuevo");
  es(T.temaDeFecha("2027-01-10T12:00:00"), "invierno");
  es(T.temaDeFecha("2026-04-10T12:00:00"), "primavera");
  es(T.temaDeFecha("2026-07-15T12:00:00"), "verano");
  es(T.temaDeFecha("2026-11-15T12:00:00"), "otono");
  es(T.temaDeFecha("2026-02-14T12:00:00"), "sanvalentin");
  es(T.temaActivo({ temporadaModo: "no" }, "2026-10-31T12:00:00"), "");
  es(T.temaActivo({ temporadaModo: "verano" }, "2026-10-31T12:00:00"), "verano");
  es(T.temaActivo({ temporadaModo: "auto", temporadaFechas: "Otoño 01/10-31/10" }, "2026-10-31T12:00:00"), "otono");
});
