// Órdenes rápidas para la alerta de OBS: pausa de emergencia, quitar el cartel
// de ahora y «Probar este cartel». Funcionan desde el panel dentro de OBS (al
// momento) y desde el Centro de mando del PC (pasan por http://localhost:3999
// y llegan a OBS en unos 2 segundos).
(function (global) {
  "use strict";
  const API = "http://localhost:3999/api/";
  const CLAVE_PAUSA = "seBusca.pausa";

  function avisar(clave, valor) {
    try { global.dispatchEvent(new StorageEvent("storage", { key: clave, newValue: valor })); } catch (_e) { /* navegador antiguo */ }
  }
  function guardar(clave, valor) {
    try {
      if (valor == null) localStorage.removeItem(clave);
      else localStorage.setItem(clave, valor);
    } catch (_e) { /* sin sitio */ }
  }

  /** Guarda la orden aquí y la manda al Centro de mando (si está funcionando). */
  function ordenar(clave, valor) {
    guardar(clave, valor);
    avisar(clave, valor); // para los botones de esta misma página
    try {
      fetch(API + "orden", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clave, valor }),
      }).catch(() => {});
    } catch (_e) { /* sin red */ }
  }

  /** La alerta escucha las órdenes que llegan por el Centro de mando. */
  function escuchar() {
    let desde = Date.now();
    let espera = 2000;
    const ciclo = async () => {
      try {
        const r = await fetch(API + "ordenes?desde=" + desde, { cache: "no-store" });
        const d = await r.json();
        [].concat(d.ordenes || []).forEach((o) => {
          if (!o || !String(o.clave).startsWith("seBusca.")) return;
          const valor = o.valor == null ? null : String(o.valor);
          // Se avisa siempre: la alerta descarta lo que ya ha hecho (por su hora).
          guardar(o.clave, valor);
          avisar(o.clave, valor);
        });
        desde = Number(d.ahora) || desde;
        espera = 2000;
      } catch (_e) {
        espera = Math.min(espera * 2, 60000);
      }
      setTimeout(ciclo, espera);
    };
    ciclo();
  }

  const enPausa = () => {
    try { return localStorage.getItem(CLAVE_PAUSA) === "1"; } catch (_e) { return false; }
  };
  const pausar = (si) => ordenar(CLAVE_PAUSA, si ? "1" : null);
  const quitar = () => ordenar("seBusca.quitar", String(Date.now()));
  const probar = (evento) => ordenar("seBusca.prueba", JSON.stringify({ evento, t: Date.now() }));

  /** Barra de emergencia para los paneles (Ajustes, Castigos, Centro). */
  function barra(contenedor) {
    if (!contenedor) return;
    contenedor.classList.add("barra-emergencia");
    contenedor.innerHTML =
      '<span class="estado-pausa"></span>' +
      '<button type="button" class="b-pausa"></button>' +
      '<button type="button" class="b-quitar" title="Quita el cartel o la diligencia que está en pantalla ahora mismo">⏭️ Quitar el cartel de ahora</button>';
    const estado = contenedor.querySelector(".estado-pausa");
    const bPausa = contenedor.querySelector(".b-pausa");
    const pintar = () => {
      const p = enPausa();
      contenedor.classList.toggle("en-pausa", p);
      estado.textContent = p ? "⏸️ ALERTAS EN PAUSA: no sale nada en pantalla" : "🟢 Alertas funcionando";
      bPausa.textContent = p ? "▶️ Volver a encender" : "⏸️ Pausa de emergencia";
    };
    bPausa.addEventListener("click", () => { pausar(!enPausa()); pintar(); });
    contenedor.querySelector(".b-quitar").addEventListener("click", quitar);
    global.addEventListener("storage", (e) => { if (!e.key || e.key === CLAVE_PAUSA) pintar(); });
    pintar();
  }

  const CSS = ".barra-emergencia{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0;padding:8px 10px;border-radius:10px;background:#20160c;color:#f3e2bd;font:600 13px system-ui,sans-serif}" +
    ".barra-emergencia .estado-pausa{flex:1;min-width:180px}" +
    ".barra-emergencia button{padding:6px 12px;border:0;border-radius:8px;font:inherit;cursor:pointer;background:#8a5a1c;color:#fff}" +
    ".barra-emergencia .b-pausa{background:#a12a1f}" +
    ".barra-emergencia.en-pausa{background:#a12a1f;color:#fff}" +
    ".barra-emergencia.en-pausa .b-pausa{background:#2f7d32}";
  if (global.document && !document.getElementById("css-emergencia")) {
    const s = document.createElement("style");
    s.id = "css-emergencia";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  global.SeBusca = global.SeBusca || {};
  global.SeBusca.emergencia = { ordenar, escuchar, enPausa, pausar, quitar, probar, barra, CLAVE_PAUSA };
})(globalThis);
