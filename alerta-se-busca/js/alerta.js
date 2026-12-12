// Renderizado del cartel, cola de alertas y arranque de la fuente de OBS.
(function (global) {
  "use strict";

  const {
    construirCartel,
    formatearNumero,
    crearClienteTwitch,
    resolverMoneda,
    crearCifra,
    puntosPlus,
    historial,
  } = global.SeBusca;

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
      moneda: obtener("moneda", "propia"), // propia | puntos | bits | texto
      icono: obtener("icono", ""), // URL de un icono propio (p. ej. tus puntos de canal)
      nombreMoneda: obtener("nombre_moneda", ""),
      regalos: obtener("regalos", "agrupado"), // agrupado | individual
      sonido: obtener("sonido", ""),
      volumen: Math.min(1, Math.max(0, Number(obtener("volumen", 0.6)))),
      escala: Math.min(1.5, Math.max(0.2, Number(obtener("escala", 0.6)))),
      posicion: obtener("posicion", "derecha"),
      objetivo: Math.max(0, Number(obtener("objetivo", 300))),
      album: obtener("album", "1") !== "0",
      demo: obtener("demo", "0") === "1",
      depurar: obtener("depurar", "0") === "1",
    };
  }

  const config = leerConfig();
  const escenario = document.getElementById("escenario");
  const estadoEl = document.getElementById("estado");
  let nombreCanal = "Lapoblet";
  let puntosActuales = null;
  let ultimoEvento = 0;

  // Tamaño y posición del cartel dentro de la fuente de 1920×1080.
  function aplicarDisposicion() {
    const pos = String(config.posicion).toLowerCase();
    const vertical = pos.includes("arriba") ? "start" : pos.includes("abajo") ? "end" : "center";
    const horizontal = pos.includes("izquierda") ? "start" : pos.includes("derecha") ? "end" : "center";
    escenario.style.placeItems = `${vertical} ${horizontal}`;
    escenario.style.setProperty("--escala", config.escala);
  }
  aplicarDisposicion();
  const cola = [];
  let mostrando = false;

  function mostrarEstado(texto, error) {
    if (!estadoEl) return;
    estadoEl.textContent = texto;
    estadoEl.classList.toggle("error", Boolean(error));
    estadoEl.hidden = !(config.depurar || error);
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
    const recompensa = crearElemento("div", "recompensa");
    const { el: elCifra, numero: cifra } = crearCifra(datos.monedaInfo, "0");
    recompensa.appendChild(elCifra);
    cuerpo.appendChild(recompensa);
    if (datos.plus) cuerpo.appendChild(construirPlus(datos.plus));
    cuerpo.appendChild(
      crearElemento("div", "pie", `Oficina del sheriff de ${nombreCanal} · ${datos.nombreTier}`),
    );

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

  function construirPlus(plus) {
    const caja = crearElemento("div", "plus");
    const titulo = plus.suma > 0
      ? `OBJETIVO PLUS · +${plus.suma} ${plus.suma === 1 ? "PUNTO" : "PUNTOS"}`
      : "OBJETIVO PLUS · LOS REGALOS NO SUMAN";
    caja.appendChild(crearElemento("div", "plus-titulo", titulo));
    const barra = crearElemento("div", "plus-barra");
    const relleno = crearElemento("span");
    const pct = (v) => `${Math.min(100, (v / plus.objetivo) * 100).toFixed(1)}%`;
    relleno.style.width = pct(plus.antes);
    barra.appendChild(relleno);
    caja.appendChild(barra);
    const cifra = crearElemento("div", "plus-cifra", `${plus.antes} / ${plus.objetivo}`);
    caja.appendChild(cifra);
    setTimeout(() => {
      relleno.style.width = pct(plus.despues);
      cifra.textContent = `${plus.despues} / ${plus.objetivo}`;
    }, 1900);
    return caja;
  }

  // Estrellas que salen disparadas del cartel cuando la sub suma puntos.
  function lanzarEstrellas(cartel, cantidad, retraso) {
    setTimeout(() => {
      for (let i = 0; i < cantidad; i++) {
        const e = crearElemento("span", "estrella");
        const angulo = Math.random() * Math.PI * 2;
        const distancia = 260 + Math.random() * 260;
        e.style.setProperty("--dx", `${Math.cos(angulo) * distancia}px`);
        e.style.setProperty("--dy", `${Math.sin(angulo) * distancia}px`);
        e.style.setProperty("--giro", `${Math.round(Math.random() * 540 - 270)}deg`);
        e.style.setProperty("--t", `${(1.1 + Math.random() * 0.9).toFixed(2)}s`);
        e.style.animationDelay = `${(Math.random() * 0.5).toFixed(2)}s`;
        e.style.top = `${30 + Math.random() * 40}%`;
        cartel.appendChild(e);
      }
    }, retraso);
  }

  function animarCifra(el, final, retraso) {
    const duracion = 1600;
    setTimeout(() => {
      const inicio = performance.now();
      const paso = (ahora) => {
        const t = Math.min(1, (ahora - inicio) / duracion);
        const suave = 1 - Math.pow(1 - t, 3);
        el.textContent = formatearNumero(final * suave);
        if (t < 1) requestAnimationFrame(paso);
        else el.closest(".recompensa").classList.add("final");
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
      const m = resolverMoneda(config.moneda, config.icono, config.nombreMoneda);
      datos.monedaInfo = m;
      datos.moneda = m.clave;
      datos.monedaNombre = m.nombre;
      datos.monedaIcono = config.icono || null;
      datos.plus = calcularPlus(evento);
      if (evento.guardar !== false && config.album && historial) {
        historial.guardar(evento, datos, {
          puntosPlus: datos.plus ? datos.plus.suma : puntosPlus(evento),
          objetivoAlcanzado: Boolean(datos.plus && datos.plus.alcanzado),
        });
      }
      const { cartel, cifra } = construirDom(datos, evento.avatar);
      if (datos.plus && datos.plus.alcanzado) {
        const cinta = crearElemento("div", "cinta-objetivo", "¡OBJETIVO PLUS CONSEGUIDO!");
        cartel.appendChild(cinta);
        cartel.classList.add("objetivo");
        lanzarEstrellas(cartel, 60, 2000);
      } else if (datos.plus && datos.plus.suma > 0) {
        lanzarEstrellas(cartel, 8 + datos.plus.suma * 4, 2000);
      }
      const caja = crearElemento("div", "caja-cartel");
      caja.appendChild(cartel);
      escenario.replaceChildren(caja);
      reproducirSonido();
      requestAnimationFrame(() => cartel.classList.add("entrando"));
      animarCifra(cifra, datos.recompensa, 1100);

      setTimeout(() => {
        cartel.classList.remove("entrando");
        cartel.classList.add("saliendo");
        setTimeout(() => {
          caja.remove();
          resolver();
        }, 900);
      }, config.duracion);
    });
  }

  function calcularPlus(evento) {
    if (evento.plus) return evento.plus; // datos simulados desde las pruebas
    if (!config.objetivo || puntosActuales == null) return null;
    const suma = puntosPlus(evento);
    const antes = puntosActuales;
    const despues = antes + suma;
    puntosActuales = despues;
    ultimoEvento = Date.now();
    return {
      suma,
      antes,
      despues,
      objetivo: config.objetivo,
      alcanzado: antes < config.objetivo && despues >= config.objetivo,
    };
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
    if (d.icono !== undefined) config.icono = d.icono;
    if (d.nombreMoneda !== undefined) config.nombreMoneda = d.nombreMoneda;
    if (d.duracion) config.duracion = Math.max(4, Number(d.duracion)) * 1000;
    if (d.escala) config.escala = Number(d.escala);
    if (d.posicion) config.posicion = d.posicion;
    if (d.escala || d.posicion) aplicarDisposicion();
    if (d.limpiar) {
      cola.length = 0;
      return;
    }
    // En pruebas se muestra siempre lo que se pide, sin filtrar regalos.
    cola.push({ ...d.evento, guardar: Boolean(d.guardar) });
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

    // Puntos actuales para el objetivo Plus (se resincronizan cada 5 min).
    const sincronizarPuntos = async () => {
      if (!config.objetivo) return;
      if (Date.now() - ultimoEvento < 3 * 60 * 1000) return;
      const puntos = await cliente.obtenerPuntos();
      if (puntos != null) puntosActuales = puntos;
    };
    sincronizarPuntos();
    setInterval(sincronizarPuntos, 5 * 60 * 1000);
  }
})(globalThis);
