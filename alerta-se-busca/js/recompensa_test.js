import "./recompensa.js";

const {
  calcularRecompensa,
  construirCartel,
  formatearNumero,
  normalizarTier,
  puntosPlus,
} = globalThis.SeBusca;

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
