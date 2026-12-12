// Pruebas de la lista de privacidad: deno test -A
import "./privacidad.js";

const almacen = new Map();
globalThis.localStorage = {
  getItem: (k) => (almacen.has(k) ? almacen.get(k) : null),
  setItem: (k, v) => almacen.set(k, String(v)),
  removeItem: (k) => almacen.delete(k),
};
const P = globalThis.KitAlertas.privacidad;

Deno.test("privacidad: sin foto, fuera de rankings y quitar", () => {
  if (!P.anadir("@Timida_22")) throw new Error("no añade");
  if (P.foto("https://x/a.png", "timida_22") !== null) throw new Error("debería ocultar la foto");
  if (P.foto("https://x/b.png", "otro") !== "https://x/b.png") throw new Error("no debería tocar a otros");
  if (P.fuera("Timida_22")) throw new Error("no debería estar fuera aún");
  P.anadir("timida_22", { fuera: true });
  if (!P.fuera("TIMIDA_22")) throw new Error("debería estar fuera");
  if (P.anadir("no vale")) throw new Error("nombre no válido aceptado");
  P.quitar("@timida_22");
  if (P.enLista("timida_22")) throw new Error("no se ha quitado");
});
