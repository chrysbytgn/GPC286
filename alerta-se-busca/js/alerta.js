// Renderizado del cartel, cola de alertas y arranque de la fuente de OBS.
(function (global) {
  "use strict";

  const { construirCartel, formatearNumero, crearClienteTwitch } = global.SeBusca;

  // --- Configuración por URL (?param=… o #param=…) -------------------------
  function leerConfig() {
    const p = new URLSearchParams(location.search);
    const h = new URLSearchParams(location.hash.replace(/^#/, ""));
    const obtener = (clave, defecto) => h.get(clave) ?? p.get(clave) ?? defecto;
    return {
      canal: obtener("canal", "lapoblet"),
      clientId: obtener("client_id", ""),
      token: obtener("token", "").replace(/^oauth:/, ""),
      duracion: Math.max(4, Number(obtener("duracion", 9))) * 1000,
      base: Number(obtener("base", 1000)),
      moneda: obtener("moneda", "$"),
      regalos: obtener("regalos", "agrupado"), // agrupado | individual
      sonido: obtener("sonido", ""),
      volumen: Math.min(1, Math.max(0, Number(obtener("volumen", 0.6)))),
      demo: obtener("demo", "0") === "1",
      depurar: obtener("depurar", "0") === "1",
    };
  }

  const config = leerConfig();
  const escenario = document.getElementById("escenario");
  const estadoEl = document.getElementById("estado");
  let nombreCanal = "Lapoblet";
  const cola = [];
  let mostrando = false;

  function mostrarEstado(texto, error) {
    if (!estadoEl) return;
    estadoEl.textContent = texto;
    estadoEl.classList.toggle("error", Boolean(error));
    estadoEl.hidden = !(config.depurar || config.demo || error);
    // Los errores se ven 20 s para poder diagnosticar sin ensuciar el directo.
    clearTimeout(mostrarEstado.temporizador);
    if (error && !config.depurar) {
      mostrarEstado.temporizador = setTimeout(() => {
        estadoEl.hidden = true;
      }, 20000);
    }
  }

  // --- Avatar de reserva (silueta) -----------------------------------------
  const SILUETA = "data:image/svg+xml;utf8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <rect width="100" height="100" fill="#d9c49a"/>
      <circle cx="50" cy="40" r="18" fill="#3b2a17"/>
      <path d="M14 100c4-24 18-36 36-36s32 12 36 36z" fill="#3b2a17"/>
      <path d="M22 30h56l-6-8H28z" fill="#3b2a17"/>
      <rect x="34" y="8" width="32" height="18" rx="4" fill="#3b2a17"/>
      <text x="50" y="47" font-size="16" text-anchor="middle" fill="#d9c49a"
        font-family="serif">?</text>
    </svg>`,
  );

  // --- Bordes rasgados aleatorios para el papel ----------------------------
  function bordeRasgado() {
    const puntos = [];
    const paso = 4;
    const r = () => (Math.random() * 1.6).toFixed(2);
    for (let x = 0; x <= 100; x += paso) puntos.push(`${x}% ${r()}%`);
    for (let y = paso; y <= 100; y += paso) puntos.push(`${100 - r()}% ${y}%`);
    for (let x = 100 - paso; x >= 0; x -= paso) puntos.push(`${x}% ${100 - r()}%`);
    for (let y = 100 - paso; y > 0; y -= paso) puntos.push(`${r()}% ${y}%`);
    return `polygon(${puntos.join(",")})`;
  }

  function crearElemento(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  }

  function construirDom(datos, avatar) {
    const cartel = crearElemento("div", `cartel ${datos.estilo}`);
    cartel.appendChild(crearElemento("div", "clavo"));

    const cuerpo = crearElemento("div", "cuerpo");
    if (datos.estilo === "papel") cuerpo.style.clipPath = bordeRasgado();
    else {
      for (const pos of ["si", "sd", "ii", "id"]) {
        cuerpo.appendChild(crearElemento("span", `remache ${pos}`));
      }
    }

    cuerpo.appendChild(crearElemento("div", "titulo", "SE BUSCA"));
    cuerpo.appendChild(crearElemento("div", "subtitulo", "VIVO O EN DIRECTO"));

    const marco = crearElemento("div", "marco");
    const img = document.createElement("img");
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.src = avatar || SILUETA;
    img.onerror = () => {
      img.onerror = null;
      img.src = SILUETA;
    };
    marco.appendChild(img);
    cuerpo.appendChild(marco);

    const nombre = crearElemento("div", "nombre", datos.nombre);
    if (datos.nombre.length > 14) nombre.classList.add("largo");
    if (datos.nombre.length > 20) nombre.classList.add("muy-largo");
    cuerpo.appendChild(nombre);
    cuerpo.appendChild(crearElemento("div", "rango", `— ${datos.rango} —`));
    cuerpo.appendChild(crearElemento("div", "delito", datos.delito));
    if (datos.mensaje) {
      cuerpo.appendChild(crearElemento("div", "mensaje", `«${datos.mensaje}»`));
    }

    cuerpo.appendChild(crearElemento("div", "etiqueta-recompensa", "RECOMPENSA"));
    const cifra = crearElemento("div", "recompensa", `${datos.moneda}0`);
    cuerpo.appendChild(cifra);
    cuerpo.appendChild(
      crearElemento("div", "pie", `Oficina del sheriff de ${nombreCanal} · ${datos.nombreTier}`),
    );

    const sello = crearElemento("div", "sello", datos.sello);
    cuerpo.appendChild(sello);

    if (datos.estilo === "oro") {
      for (let i = 0; i < 10; i++) {
        const chispa = crearElemento("span", "chispa");
        chispa.style.left = `${5 + Math.random() * 90}%`;
        chispa.style.top = `${5 + Math.random() * 90}%`;
        chispa.style.animationDelay = `${(Math.random() * 2.5).toFixed(2)}s`;
        cuerpo.appendChild(chispa);
      }
    }

    cartel.appendChild(cuerpo);
    return { cartel, cifra };
  }

  function animarCifra(el, final, moneda, retraso) {
    const duracion = 1600;
    setTimeout(() => {
      const inicio = performance.now();
      const paso = (ahora) => {
        const t = Math.min(1, (ahora - inicio) / duracion);
        const suave = 1 - Math.pow(1 - t, 3);
        el.textContent = `${moneda}${formatearNumero(final * suave)}`;
        if (t < 1) requestAnimationFrame(paso);
        else el.classList.add("final");
      };
      requestAnimationFrame(paso);
    }, retraso);
  }

  function reproducirSonido() {
    if (!config.sonido) return;
    try {
      const audio = new Audio(config.sonido);
      audio.volume = config.volumen;
      audio.play().catch(() => {});
    } catch (_e) { /* sin sonido */ }
  }

  function mostrar(evento) {
    return new Promise((resolver) => {
      const datos = construirCartel(evento, {
        canal: nombreCanal,
        base: config.base,
        moneda: config.moneda,
      });
      const { cartel, cifra } = construirDom(datos, evento.avatar);
      escenario.replaceChildren(cartel);
      reproducirSonido();
      requestAnimationFrame(() => cartel.classList.add("entrando"));
      animarCifra(cifra, datos.recompensa, datos.moneda, 1100);

      setTimeout(() => {
        cartel.classList.remove("entrando");
        cartel.classList.add("saliendo");
        setTimeout(() => {
          cartel.remove();
          resolver();
        }, 900);
      }, config.duracion);
    });
  }

  async function procesarCola() {
    if (mostrando) return;
    mostrando = true;
    while (cola.length) {
      await mostrar(cola.shift());
      await new Promise((r) => setTimeout(r, 400));
    }
    mostrando = false;
  }

  function encolar(evento) {
    if (evento.tipo === "regalado" && config.regalos !== "individual") return;
    if (evento.tipo === "regalo" && config.regalos === "individual") return;
    cola.push(evento);
    procesarCola();
  }

  // --- Modo prueba: recibe eventos desde prueba.html -----------------------
  globalThis.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || d.origen !== "se-busca-prueba") return;
    if (d.canal) nombreCanal = d.canal;
    if (d.base) config.base = Number(d.base);
    if (d.moneda) config.moneda = d.moneda;
    if (d.duracion) config.duracion = Math.max(4, Number(d.duracion)) * 1000;
    if (d.limpiar) {
      cola.length = 0;
      return;
    }
    // En pruebas se muestra siempre lo que se pide, sin filtrar regalos.
    cola.push(d.evento);
    procesarCola();
  });

  // --- Arranque -------------------------------------------------------------
  if (config.demo) {
    mostrarEstado("Modo prueba: usa los controles de prueba.html");
  } else {
    const cliente = crearClienteTwitch({
      clientId: config.clientId,
      token: config.token,
      canal: config.canal,
      onEstado: (texto, error) => {
        if (cliente && cliente.canal) nombreCanal = cliente.canal;
        mostrarEstado(texto, error);
      },
      onEvento: encolar,
    });
    cliente.iniciar();
  }
})(globalThis);
