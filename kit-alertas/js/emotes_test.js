import "./emotes.js";

const { trocear, desdeHelix } = globalThis.KitAlertas.emotes;

Deno.test("trocear: emotes por nombre y por posición de Twitch", () => {
  const tabla = new Map([["miCanalHype", "propio.gif"]]);
  const r = trocear("hola miCanalHype adiós Kappa", [{ begin: 23, end: 27, id: "25" }], tabla);
  const emotes = r.filter((t) => t.emote).map((t) => t.nombre);
  if (JSON.stringify(emotes) !== JSON.stringify(["miCanalHype", "Kappa"])) throw new Error(JSON.stringify(r));
  if (!r.find((t) => t.nombre === "Kappa").emote.includes("/emoticons/v2/25/")) throw new Error("url de Twitch");
  if (r[0].texto !== "hola ") throw new Error("texto inicial");
});

Deno.test("desdeHelix usa la plantilla y la versión animada", () => {
  const l = desdeHelix({
    template: "https://x/{{id}}/{{format}}/{{theme_mode}}/{{scale}}",
    data: [{ id: "1", name: "a", format: ["static", "animated"] }, { id: "2", name: "b", format: ["static"] }],
  });
  if (l[0].url !== "https://x/1/animated/dark/2.0" || l[1].url !== "https://x/2/static/dark/2.0") throw new Error(JSON.stringify(l));
});
