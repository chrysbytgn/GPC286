// Sincroniza los datos de «Alertas Temáticas» con el Centro de mando del PC
// (herramientas/centro.ps1, en http://localhost:3999). Así OBS y el Centro de
// mando ven lo mismo, y queda una copia en el disco. Si el programa no está
// funcionando (Mac, web, PC sin instalar), no pasa nada: se vuelve a intentar.
(function (global) {
  "use strict";
  const SERVIDOR = "http://localhost:3999/api/datos";
  const PREFIJOS = ["kitAlertas.", "cumple."];
  // Cosas de un momento que no hace falta guardar.
  const FUERA = new Set(["kitAlertas.prueba", "kitAlertas.orden", "kitAlertas.subsEvento", "cumple.prueba", "cumple.latido", "kitAlertas.sinc"]);
  const ESTADO = "kitAlertas.sinc"; // { desde, vistos: { clave: huella } }

  const huella = (v) => {
    let h = 0;
    const s = String(v);
    const paso = s.length > 200000 ? Math.floor(s.length / 50000) : 1;
    for (let i = 0; i < s.length; i += paso) h = (h * 31 + s.charCodeAt(i)) | 0;
    return `${s.length}:${h}`;
  };
  const vale = (k) => PREFIJOS.some((p) => k.startsWith(p)) && !FUERA.has(k);

  function leerEstado() {
    try { return JSON.parse(localStorage.getItem(ESTADO)) || { desde: 0, vistos: {} }; } catch (_e) { return { desde: 0, vistos: {} }; }
  }

  let enCurso = false;
  /** Un intercambio: manda lo cambiado aquí y aplica lo que cambió fuera. Devuelve true si hubo conexión. */
  async function sincronizar() {
    if (enCurso) return false;
    enCurso = true;
    try {
      const estado = leerEstado();
      const ahora = Date.now();
      const claves = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!vale(k)) continue;
        const v = localStorage.getItem(k);
        const h = huella(v);
        if (estado.vistos[k] !== h) {
          claves[k] = { v, t: ahora };
          estado.vistos[k] = h;
        }
      }
      // La primera vez en un sitio vacío (OBS recién instalado), se pide todo.
      const desde = Object.keys(estado.vistos).length ? estado.desde : 0;
      const r = await fetch(SERVIDOR, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claves, desde }),
      });
      if (!r.ok) return false;
      const datos = await r.json();
      const cambiadas = [];
      Object.entries(datos.claves || {}).forEach(([k, { v }]) => {
        if (!vale(k) || claves[k]) return;
        if (localStorage.getItem(k) === v) { estado.vistos[k] = huella(v); return; }
        try {
          localStorage.setItem(k, v);
          estado.vistos[k] = huella(v);
          cambiadas.push(k);
        } catch (_e) { /* sin sitio */ }
      });
      estado.desde = Number(datos.ahora) || ahora;
      localStorage.setItem(ESTADO, JSON.stringify(estado));
      // Esta misma página no recibe «storage» de sus propios cambios: se avisa a mano.
      cambiadas.forEach((key) => {
        try { global.dispatchEvent(new StorageEvent("storage", { key, newValue: localStorage.getItem(key) })); } catch (_e) { /* navegador antiguo */ }
      });
      if (cambiadas.length && global.KitAlertas.sincronizar.alCambiar) global.KitAlertas.sincronizar.alCambiar(cambiadas);
      return true;
    } catch (_e) {
      return false;
    } finally {
      enCurso = false;
    }
  }

  /** Sincroniza cada «cada» ms y, además, poco después de cada cambio local. */
  function iniciar(cada) {
    // Si el programa no contesta, se espera más entre intentos (hasta 5 min).
    let espera = cada || 20000;
    const ciclo = async () => {
      const ok = await sincronizar();
      espera = ok ? (cada || 20000) : Math.min(espera * 2, 5 * 60 * 1000);
      setTimeout(ciclo, espera);
    };
    ciclo();
    let t = null;
    global.addEventListener("storage", (e) => {
      if (!e.key || !vale(e.key)) return;
      clearTimeout(t);
      t = setTimeout(sincronizar, 1500);
    });
  }

  global.KitAlertas = global.KitAlertas || {};
  global.KitAlertas.sincronizar = { sincronizar, iniciar, alCambiar: null };
})(globalThis);
