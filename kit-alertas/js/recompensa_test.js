import "./recompensa.js";

const {
  calcularRecompensa,
  construirCartel,
  formatearNumero,
  normalizarTier,
  puntosPlus,
  mezclarTextos,
} = globalThis.KitAlertas;

function igual(actual, esperado) {
  if (actual !== esperado) {
    throw new Error(`Se esperaba ${esperado} y se obtuvo ${actual}`);
  }
}

Deno.test("normaliza los tiers de Twitch", () => {
  igual(normalizarTier("1000"), 1);
  igual(normalizarTier("2000"), 2);
  igual(normalizarTier("3000"), 3);
  igual(normalizarTier(2), 2);
  igual(normalizarTier(undefined), 1);
});

Deno.test("la recompensa crece con los meses y el tier", () => {
  igual(calcularRecompensa(1, "1000", 1000), 1000);
  igual(calcularRecompensa(12, "1000", 1000), 12000);
  igual(calcularRecompensa(12, "2000", 1000), 24000);
  igual(calcularRecompensa(12, "3000", 1000), 60000);
  igual(calcularRecompensa(0, "1000", 1000), 1000);
});

Deno.test("formatea con punto de miles", () => {
  igual(formatearNumero(1000), "1.000");
  igual(formatearNumero(1234567), "1.234.567");
  igual(formatearNumero(999), "999");
});

Deno.test("cartel de renovación", () => {
  const c = construirCartel(
    { tipo: "renovacion", usuario: "Pepe", tier: "3000", meses: 24 },
    { canal: "Lapoblet", moneda: "$" },
  );
  igual(c.estilo, "oro");
  igual(c.recompensaTexto, "$120.000");
  igual(c.rango, "Leyenda del Oeste");
  igual(c.delito, "Por 24 meses cabalgando con Lapoblet");
});

Deno.test("regalo anónimo", () => {
  const c = construirCartel({ tipo: "regalo", anonimo: true, cantidad: 5 });
  igual(c.nombre, "Forajido anónimo");
  igual(c.estilo, "papel");
  igual(c.recompensa, 5000);
});

Deno.test("puntos Plus por tier; los regalos no suman", () => {
  igual(puntosPlus({ tipo: "nuevo", tier: "1000" }), 1);
  igual(puntosPlus({ tipo: "renovacion", tier: "2000" }), 2);
  igual(puntosPlus({ tipo: "renovacion", tier: "3000" }), 6);
  igual(puntosPlus({ tipo: "regalo", tier: "3000", cantidad: 10 }), 0);
  igual(puntosPlus({ tipo: "regalado", tier: "1000" }), 0);
});

Deno.test("textos personalizados en el cartel", () => {
  const c = construirCartel(
    { tipo: "renovacion", usuario: "Pepe", tier: "1000", meses: 12 },
    {
      canal: "Lapoblet",
      textos: {
        titulo: "WANTED",
        delitoRenovacion: "{meses} lunas con {canal}",
        rangos: ["", "", "", "Pistolero"],
      },
    },
  );
  igual(c.titulo, "WANTED");
  igual(c.delito, "12 lunas con Lapoblet");
  igual(c.rango, "Pistolero");
  igual(c.subtitulo, "VIVO O EN DIRECTO");
  igual(c.pie, "Oficina del sheriff de Lapoblet · Cartel de papel");
});

Deno.test("los textos vacíos vuelven al original", () => {
  const t = mezclarTextos({ titulo: "  ", rangos: [""], desconocido: "x" });
  igual(t.titulo, "SE BUSCA");
  igual(t.rangos[0], "Forastero");
  igual("desconocido" in t, false);
});

Deno.test("cartel Prime propio o como Tier 1", () => {
  const ev = { tipo: "nuevo", usuario: "Pepe", tier: "1000", prime: true };
  const propio = construirCartel(ev, { canal: "Lapoblet" });
  igual(propio.estilo, "papel prime");
  igual(propio.etiquetaPrime, "PRIME");
  igual(propio.delito, "Por unirse a la banda de Lapoblet con Prime");
  igual(propio.pie, "Oficina del sheriff de Lapoblet · Cartel Prime");
  igual(propio.recompensa, 1000);
  const t1 = construirCartel(ev, { canal: "Lapoblet", textos: { cartelPrime: "tier1" } });
  igual(t1.estilo, "papel");
  igual(t1.etiquetaPrime, "");
  igual(t1.delito, "Por unirse a la banda de Lapoblet");
  igual(puntosPlus(ev), 0);
});

Deno.test("carteles de follow y de bits", () => {
  const f = construirCartel({ tipo: "follow", usuario: "Nuevo" }, { canal: "Lapoblet" });
  igual(f.estilo, "papel follow");
  igual(f.sinRecompensa, true);
  igual(f.delito, "Acaba de seguir a Lapoblet");
  const b = construirCartel({ tipo: "bits", usuario: "Pepe", bits: 1500, mensaje: "Cheer1500 ¡yeehaw!" }, { canal: "Lapoblet" });
  igual(b.estilo, "plata bits");
  igual(b.recompensa, 15000);
  igual(b.etiquetaBits, "1.500 BITS");
  igual(b.rango, "Minero afortunado");
  igual(b.mensaje, "¡yeehaw!");
  igual(construirCartel({ tipo: "bits", bits: 100, anonimo: true }, {}).nombre, "Forajido anónimo");
  igual(construirCartel({ tipo: "bits", usuario: "x", bits: 5000 }, {}).estilo, "oro bits");
  igual(puntosPlus({ tipo: "bits", bits: 5000 }), 0);
});

Deno.test("comandos de castigo del chat", () => {
  const { interpretarComando: ic } = globalThis.KitAlertas;
  const interpretarComando = (...a) => JSON.stringify(ic(...a));
  const j = (o) => JSON.stringify(o);
  igual(interpretarComando("!castigo @Pepe por spoilear", {}, "otro"), j({ tipo: "castigo", login: "pepe", motivo: "por spoilear" }));
  igual(interpretarComando("!NOVAS pepe", {}, null), j({ tipo: "novas", login: "pepe", motivo: "" }));
  igual(interpretarComando("!castigo", {}, "Ultimo_Chat"), j({ tipo: "castigo", login: "ultimo_chat", motivo: "" }));
  igual(interpretarComando("!castigo por pesado", {}, "juan"), j({ tipo: "castigo", login: "juan", motivo: "por pesado" }));
  igual(interpretarComando("!castigo", {}, null), "null");
  igual(interpretarComando("hola !castigo", {}, "x"), "null");
  igual(ic("!encierro @ana", { comandoCastigo: "!encierro" }, null).login, "ana");
  const c = construirCartel({ tipo: "novas", usuario: "Pepe", mensaje: "a la fiesta" }, { canal: "Lapoblet" });
  igual(c.estilo, "papel novas");
  igual(c.titulo, "NO VAS");
  igual(c.sinRecompensa, true);
});

Deno.test("raid, duelo, hitos y VIP", () => {
  const r = construirCartel({ tipo: "raid", usuario: "BandaRival", viewers: 1234 }, { canal: "Lapoblet" });
  igual(r.titulo, "¡LLEGA LA BANDA!");
  igual(r.etiquetaBits, "1.234 FORAJIDOS");
  igual(r.delito, "BandaRival asalta el pueblo de Lapoblet");
  const d = construirCartel({ tipo: "duelo", usuario: "Ana", rival: "Luis" }, { canal: "Lapoblet" });
  igual(d.delito, "Ana gana el duelo a Luis");
  const h = construirCartel({ tipo: "renovacion", usuario: "Pepe", tier: "2000", meses: 12 }, {});
  igual(h.hito, true);
  igual(h.cintaHito, "¡12 MESES EN LA BANDA!");
  igual(construirCartel({ tipo: "renovacion", usuario: "Pepe", tier: "2000", meses: 13 }, {}).hito, false);
  igual(construirCartel({ tipo: "renovacion", usuario: "Pepe", meses: 5 }, { textos: { hitos: "5" } }).hito, true);
  igual(construirCartel({ tipo: "vip", usuario: "Estrella" }, { canal: "Lapoblet" }).estilo, "oro vip");
  igual(construirCartel({ tipo: "fianza", usuario: "Preso", pagador: "Amigo" }, {}).delito, "Amigo ha pagado la fianza de Preso");
});

Deno.test("extras: primer forajido, aniversario, apuestas", () => {
  const p = construirCartel({ tipo: "primero", usuario: "Madrugador" }, { canal: "Lapoblet" });
  if (!p.estilo.includes("follow") || !p.delito.includes("Madrugador")) throw new Error(JSON.stringify(p));
  const a = construirCartel({ tipo: "aniversario", usuario: "Vecina", anos: 2 }, { canal: "Lapoblet" });
  if (a.subtitulo !== "2 AÑOS EN EL PUEBLO" || !a.delito.includes("2 años")) throw new Error(a.subtitulo + " | " + a.delito);
  const uno = construirCartel({ tipo: "aniversario", usuario: "Vecina", anos: 1 }, { canal: "Lapoblet" });
  if (uno.subtitulo !== "1 AÑO EN EL PUEBLO") throw new Error(uno.subtitulo);
  const r = construirCartel({ tipo: "apuesta", pregunta: "¿Vive?", resultado: "No", usuario: "Ap", puntos: 25000 }, { canal: "L" });
  if (r.subtitulo !== "¿Vive?" || !r.delito.includes("25.000") || r.sinFoto) throw new Error(JSON.stringify(r));
  const sin = construirCartel({ tipo: "apuesta", pregunta: "¿Vive?", resultado: "No" }, { canal: "L" });
  if (!sin.sinFoto || sin.delito !== "Ganó «No»") throw new Error(sin.delito);
});
