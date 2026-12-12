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
      mudo: obtener("mudo", "0") === "1", // vistas previas sin sonido
    };
  }

  const config = leerConfig();
  const escenario = document.getElementById("escenario");
  const estadoEl = document.getElementById("estado");
  let nombreCanal = "Lapoblet";
  // Textos y tipografías del panel de ajustes (se actualizan en caliente).
  let textos = global.SeBusca.textos.leerGuardados();
  global.SeBusca.textos.aplicarFuentes();
  global.SeBusca.textos.alCambiar(() => {
    textos = global.SeBusca.textos.leerGuardados();
    global.SeBusca.textos.aplicarFuentes();
    aplicarDisenoGuardado();
  });
  // Una textura nueva subida desde el panel también se aplica al momento.
  globalThis.addEventListener("storage", (e) => {
    if (e.key && e.key.startsWith("seBusca.textura.")) aplicarDisenoGuardado();
  });
  let puntosActuales = null;
  let ultimoEvento = 0;

  // Tamaño y posición del cartel dentro de la fuente de 1920×1080.
  function aplicarDisposicion(propia) {
    // propia = tamaño/posición elegidos solo para un tipo de cartel (panel → Diseño).
    const pos = String((propia && propia.posicion) || config.posicion).toLowerCase();
    const vertical = pos.includes("arriba") ? "start" : pos.includes("abajo") ? "end" : "center";
    const horizontal = pos.includes("izquierda") ? "start" : pos.includes("derecha") ? "end" : "center";
    escenario.style.placeItems = `${vertical} ${horizontal}`;
    escenario.style.setProperty("--escala", (propia && propia.escala) || config.escala);
  }
  // Antes de cada cartel: si ese tipo tiene su propio sitio o tamaño, se usa.
  function disponerPara(datos) {
    if (forzado && (forzado.escala || forzado.posicion)) return aplicarDisposicion();
    const t = global.SeBusca.mezclarTextos(textos);
    const k = global.SeBusca.diseno.grupoDe(datos.estilo);
    const tam = Number(t["tamano_" + k]);
    aplicarDisposicion({
      posicion: t["posicion_" + k] || "",
      escala: tam >= 20 && tam <= 150 ? tam / 100 : 0,
    });
  }
  // Diseño del panel de ajustes: colores, textura, tamaño y posición.
  // El tamaño y la posición del panel mandan sobre los de la dirección.
  let forzado = null;
  const escalaUrl = config.escala;
  const posicionUrl = config.posicion;
  function aplicarDisenoGuardado() {
    const t = global.SeBusca.mezclarTextos(textos);
    const tamano = Number(t.tamano);
    config.escala = tamano >= 20 && tamano <= 150 ? tamano / 100 : escalaUrl;
    config.posicion = t.posicion || posicionUrl;
    // La vista previa del panel puede fijar su propio tamaño y posición.
    if (forzado) {
      if (forzado.escala) config.escala = forzado.escala;
      if (forzado.posicion) config.posicion = forzado.posicion;
    }
    aplicarDisposicion();
    global.SeBusca.diseno.aplicarDiseno(t);
    document.body.classList.toggle("poco-movimiento", t.movimiento === "reducido");
  }
  aplicarDisenoGuardado();
  const cola = [];
  let mostrando = false;
  let cartelActual = null; // permite quitar el cartel en pantalla (pruebas)

  // --- Pausa de emergencia ---------------------------------------------------
  // seBusca.pausa = "1": no sale nada en pantalla (lo que llega se guarda igual
  // en el álbum y los créditos). seBusca.quitar: quita el cartel de ahora.
  const CLAVE_PAUSA = "seBusca.pausa";
  function enPausa() {
    if (config.demo) return false; // la guía y las vistas previas siguen funcionando
    try { return localStorage.getItem(CLAVE_PAUSA) === "1"; } catch (_e) { return false; }
  }
  function quitarDePantalla() {
    if (cartelActual) cartelActual.terminar();
    document.querySelectorAll(".diligencia").forEach((d) => d.remove());
    diligenciasEnCamino = 0;
  }
  function aplicarPausa() {
    const pausa = enPausa();
    if (pausa) quitarDePantalla();
    const cumple = document.getElementById("marco-cumple");
    if (cumple) cumple.style.visibility = pausa ? "hidden" : "visible";
  }
  function ponerPausa(si) {
    try {
      if (si) localStorage.setItem(CLAVE_PAUSA, "1");
      else localStorage.removeItem(CLAVE_PAUSA);
    } catch (_e) { /* sin sitio */ }
    aplicarPausa();
  }
  let ultimoQuitar = null;
  function pedirQuitar() {
    quitarDePantalla();
    try { localStorage.setItem("seBusca.quitar", String(Date.now())); } catch (_e) { /* sin sitio */ }
  }
  globalThis.addEventListener("storage", (e) => {
    if (e.key === CLAVE_PAUSA) aplicarPausa();
    if (e.key === "seBusca.quitar" && e.newValue && e.newValue !== ultimoQuitar) {
      ultimoQuitar = e.newValue;
      quitarDePantalla();
    }
  });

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
    if (datos.estilo.startsWith("papel")) cuerpo.style.clipPath = bordeRasgado();
    else {
      for (const pos of ["si", "sd", "ii", "id"]) {
        cuerpo.appendChild(crearElemento("span", `remache ${pos}`));
      }
    }

    if (datos.etiquetaPrime) cuerpo.appendChild(crearElemento("div", "corona"));
    const titulo = crearElemento("div", "titulo", datos.titulo);
    if (datos.titulo.length > 9) titulo.classList.add("largo");
    cuerpo.appendChild(titulo);
    const sub = crearElemento("div", "subtitulo", datos.subtitulo);
    if (datos.subtitulo.length > 28) sub.classList.add("largo");
    cuerpo.appendChild(sub);
    if (datos.etiquetaPrime) {
      cuerpo.appendChild(crearElemento("div", "banda-prime", datos.etiquetaPrime));
    }

    if (datos.tipo === "vip" || datos.tipo === "vipnuevo") cuerpo.appendChild(crearElemento("div", "estrella-sheriff"));
    if (datos.tipo === "duelo") {
      cuerpo.appendChild(construirDuelo(datos, avatar));
    }
    const marco = crearElemento("div", "marco");
    if (datos.tipo === "duelo" || datos.sinFoto) marco.hidden = true;
    if (datos.tipo === "apuestainicio" || datos.tipo === "apuesta") cuerpo.appendChild(crearElemento("div", "fichas-apuesta", "🪙🂡🪙"));
    const img = document.createElement("img");
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.src = avatar || SILUETA;
    img.onerror = () => {
      img.onerror = null;
      img.src = SILUETA;
    };
    marco.appendChild(img);
    if (datos.tipo === "novas") {
      marco.appendChild(crearElemento("span", "cadena a"));
      marco.appendChild(crearElemento("span", "cadena b"));
      marco.appendChild(crearElemento("span", "candado"));
    }
    cuerpo.appendChild(marco);

    const nombre = crearElemento("div", "nombre", datos.nombre);
    if (datos.esVip) nombre.appendChild(crearElemento("span", "insignia-vip", "★"));
    if (datos.nombre.length > 12) nombre.classList.add("largo");
    if (datos.nombre.length > 20) nombre.classList.add("muy-largo");
    cuerpo.appendChild(nombre);
    if (datos.etiquetaBits) {
      cuerpo.appendChild(crearElemento("div", "banda-bits", datos.etiquetaBits));
    }
    if (datos.rango) cuerpo.appendChild(crearElemento("div", "rango", `— ${datos.rango} —`));
    cuerpo.appendChild(crearElemento("div", "delito", datos.delito));
    const tMsg = global.SeBusca.mezclarTextos(textos);
    const verMensaje = tMsg.mensajes === "si" || (tMsg.mensajes === "subs" && datos.tipo !== "bits") ||
      (tMsg.mensajes === "bits" && datos.tipo === "bits") || ["castigo", "novas"].includes(datos.tipo);
    if (datos.mensaje && verMensaje) {
      // Mensaje de la resub o de los bits, con sus emotes como imagen.
      const msg = crearElemento("div", "mensaje", "");
      global.SeBusca.emotes.pintarMensaje(msg, datos.mensaje, datos.emotesMensaje, true);
      const largo = datos.mensaje.length;
      if (largo > 70) msg.classList.add("largo");
      if (largo > 110) msg.classList.add("muy-largo");
      const tam = Number(tMsg.mensajeTam) || 100;
      if (tam !== 100) msg.style.fontSize = `calc(var(--msg-base, 15px) * ${tam / 100})`;
      if (tMsg.mensajeColor) msg.style.color = tMsg.mensajeColor;
      if (tMsg.mensajeFuente) msg.style.fontFamily = `"${tMsg.mensajeFuente}", var(--fuente-texto)`;
      msg.style.setProperty("--lineas", String(Number(tMsg.mensajeLineas) || 3));
      cuerpo.appendChild(msg);
    }

    let cifra = null;
    if (!datos.sinRecompensa) {
      cuerpo.appendChild(crearElemento("div", "etiqueta-recompensa", datos.etiquetaRecompensa));
      const recompensa = crearElemento("div", "recompensa");
      const c = crearCifra(datos.monedaInfo, "0");
      cifra = c.numero;
      recompensa.appendChild(c.el);
      cuerpo.appendChild(recompensa);
    }
    if (datos.plus) cuerpo.appendChild(construirPlus(datos.plus));
    if (datos.pie) cuerpo.appendChild(crearElemento("div", "pie", datos.pie));

    if (datos.estilo.startsWith("oro")) {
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

  // Duelo: dos fotos frente a frente, cuenta atrás y el perdedor cae.
  function construirDuelo(datos, avatar) {
    const caja = crearElemento("div", "duelo-caja");
    const lado = (src, clase, nombre) => {
      const l = crearElemento("div", `duelista ${clase}`);
      const m = crearElemento("div", "marco");
      const i = document.createElement("img");
      i.alt = ""; i.referrerPolicy = "no-referrer";
      i.src = src || SILUETA;
      i.onerror = () => { i.onerror = null; i.src = SILUETA; };
      m.appendChild(i);
      l.append(m, crearElemento("div", "duelista-nombre", nombre));
      return l;
    };
    // El ganador sale a la izquierda o a la derecha al azar.
    const ganaIzq = Math.random() < 0.5;
    const g = lado(avatar, "ganador", datos.nombre);
    const p = lado(datos.rivalAvatar, "perdedor", datos.rival);
    const vs = crearElemento("div", "vs", "3");
    if (ganaIzq) caja.append(g, vs, p);
    else caja.append(p, vs, g);
    ["3", "2", "1", "¡FUEGO!"].forEach((t, i) => setTimeout(() => { vs.textContent = t; vs.classList.toggle("fuego", i === 3); }, 700 + i * 650));
    setTimeout(() => {
      caja.classList.add("resuelto");
      const banda = crearElemento("div", "banda-ganador", datos.etiquetaDuelo);
      g.appendChild(banda);
    }, 700 + 3 * 650 + 200);
    return caja;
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

  // Emotes de adorno elegidos en Ajustes → Diseño para este tipo de cartel.
  function ponerEmotes(cartel, datos) {
    const t = global.SeBusca.mezclarTextos(textos);
    const k = global.SeBusca.diseno.grupoDe(datos.estilo);
    const nombres = String(t["emotes_" + k] || "").split(/\s+/).filter(Boolean);
    if (!nombres.length) return;
    const tabla = global.SeBusca.emotes.mapa();
    const urls = nombres.map((n) => tabla.get(n)).filter(Boolean);
    if (!urls.length) return;
    const modo = t["emotesModo_" + k] || "esquinas";
    const caja = crearElemento("div", `adorno-emotes ${modo}`, "");
    caja.style.setProperty("--emote", `${Number(t.emotesTam) || 56}px`);
    const cuantos = modo === "lluvia" ? 18 : modo === "esquinas" ? 4 : Math.min(urls.length, 6);
    for (let i = 0; i < cuantos; i++) {
      const img = document.createElement("img");
      img.src = urls[i % urls.length];
      img.alt = "";
      if (modo === "lluvia") {
        img.style.left = `${Math.random() * 100}%`;
        img.style.animationDelay = `${0.6 + Math.random() * 3}s`;
        img.style.animationDuration = `${2.5 + Math.random() * 2}s`;
      }
      caja.appendChild(img);
    }
    cartel.appendChild(caja);
  }

  // Lapoblet sheriff de cuerpo entero junto al cartel (castigo, raid, VIP, duelo).
  // Lado de serie pensado para que mire o señale hacia el cartel.
  const SHERIFF_DE_SERIE = { castigo: "derecha", novas: "derecha", raid: "izquierda", vip: "izquierda", duelo: "derecha" };
  function ponerSheriff(cartel, datos) {
    const t = global.SeBusca.mezclarTextos(textos);
    const k = global.SeBusca.diseno.grupoDe(datos.estilo);
    const elegido = t["sheriff_" + k];
    if (elegido === "no" || (!elegido && !SHERIFF_DE_SERIE[k])) return;
    let propia = "";
    try { propia = localStorage.getItem("seBusca.sheriff." + k) || ""; } catch (_e) { /* nada */ }
    const pose = k === "novas" ? "castigo" : SHERIFF_DE_SERIE[k] ? k : "castigo";
    const juego = t.sheriffJuego === "clasica" ? "clasica" : "chaleco";
    const img = document.createElement("img");
    let lado = t["sheriffLado_" + k] || SHERIFF_DE_SERIE[k] || "derecha";
    // Si el cartel está pegado a un lado de la pantalla, ella se pone en el otro.
    const horizontal = String(escenario.style.placeItems || "").split(" ")[1] || "center";
    if (horizontal === "end") lado = "izquierda";
    else if (horizontal === "start") lado = "derecha";
    img.className = `sheriff-lapoblet ${lado} ${t["sheriffAlto_" + k] || "abajo"}`;
    img.src = propia || `img/sheriff/${juego}-${pose}.png`;
    img.alt = "";
    const tam = Number(t["sheriffTam_" + k]);
    img.style.setProperty("--sheriff", String(tam >= 20 && tam <= 200 ? tam / 100 : 1));
    cartel.appendChild(img);
  }

  function reproducirSonido(datos) {
    if (config.mudo) return;
    // Un sonido=... en la URL sustituye a los sonidos por tier del panel.
    if (config.sonido) {
      global.SeBusca.sonidos.reproducir(config.sonido, config.volumen);
      return;
    }
    global.SeBusca.sonidos.sonarCartel(datos, textos);
  }

  // Lista de privacidad: quien no quiere foto sale con silueta.
  function sinFotoSiToca(evento) {
    const P = global.SeBusca.privacidad;
    if (!P) return evento;
    if (evento.avatar) evento.avatar = P.foto(evento.avatar, evento.login, evento.usuario);
    if (evento.rivalAvatar) evento.rivalAvatar = P.foto(evento.rivalAvatar, evento.rivalLogin, evento.rival);
    return evento;
  }

  // --- Anti-spam: misma persona y mismo tipo de cartel en poco tiempo --------
  const vistosHace = new Map();
  const TIPOS_SIN_REPETIR = ["castigo", "novas", "duelo", "fianza", "raid", "vip", "vipnuevo", "aniversario"];
  function repetido(evento) {
    if (evento.guardar === false || !TIPOS_SIN_REPETIR.includes(evento.tipo)) return false;
    const t = global.SeBusca.mezclarTextos(textos);
    const segundos = Math.max(0, Number(t.repeticionSegundos) || 0);
    if (!segundos) return false;
    const clave = `${evento.tipo}:${String(evento.login || evento.usuario || "").toLowerCase()}`;
    const antes = vistosHace.get(clave) || 0;
    if (Date.now() - antes < segundos * 1000) return true;
    vistosHace.set(clave, Date.now());
    return false;
  }

  function mostrar(evento) {
    if (repetido(evento)) return Promise.resolve();
    sinFotoSiToca(evento);
    return new Promise((resolver) => {
      const datos = construirCartel(evento, {
        textos,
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
      datos.emotesMensaje = evento.emotesMensaje || [];
      const tAj = global.SeBusca.mezclarTextos(textos);
      datos.esVip = tAj.vipInsignia !== "no" && Boolean(datos.login) && vips.has(String(datos.login).toLowerCase()) &&
        !["vip", "vipnuevo"].includes(datos.tipo);
      // Los follows no van al álbum (es el álbum de la banda), pero sí a los créditos.
      if (evento.guardar !== false && historial && datos.tipo === "follow") historial.guardarFollow(evento);
      if (evento.guardar !== false && config.album && historial && !["follow", "primero", "apuestainicio"].includes(datos.tipo)) {
        historial.guardar(evento, datos, {
          puntosPlus: datos.plus ? datos.plus.suma : puntosPlus(evento),
          objetivoAlcanzado: Boolean(datos.plus && datos.plus.alcanzado),
        });
      }
      if (enPausa() || evento.soloGuardar) {
        resolver();
        return;
      }
      disponerPara(datos);
      const { cartel, cifra } = construirDom(datos, evento.avatar);
      ponerEmotes(cartel, datos);
      ponerSheriff(cartel, datos);
      if (global.SeBusca.temporada) global.SeBusca.temporada.decorar(cartel, global.SeBusca.mezclarTextos(textos));
      if (datos.hito) {
        cartel.appendChild(crearElemento("div", "cinta-objetivo cinta-hito", datos.cintaHito));
        cartel.classList.add("objetivo");
        lanzarEstrellas(cartel, 40, 1800);
      }
      if (datos.plus && datos.plus.alcanzado) {
        const cinta = crearElemento("div", "cinta-objetivo", datos.cinta);
        cartel.appendChild(cinta);
        cartel.classList.add("objetivo");
        lanzarEstrellas(cartel, 60, 2000);
      } else if (datos.plus && datos.plus.suma > 0) {
        lanzarEstrellas(cartel, 8 + datos.plus.suma * 4, 2000);
      }
      const caja = crearElemento("div", "caja-cartel");
      caja.appendChild(cartel);
      escenario.replaceChildren(caja);
      global.SeBusca.diseno.ajustarTitulo(cartel);
      // Si la tipografía aún se está cargando, se vuelve a medir al terminar.
      document.fonts.ready.then(() => global.SeBusca.diseno.ajustarTitulo(cartel));
      reproducirSonido(datos);
      requestAnimationFrame(() => cartel.classList.add("entrando"));
      if (cifra) animarCifra(cifra, datos.recompensa, 1100);

      const t1 = setTimeout(() => {
        cartel.classList.remove("entrando");
        cartel.classList.add("saliendo");
        actual.t2 = setTimeout(terminar, 900);
      }, datos.tipo === "follow" ? Math.min(config.duracion, 5000) : config.duracion);
      const actual = { t1, t2: null };
      function terminar() {
        clearTimeout(actual.t1);
        clearTimeout(actual.t2);
        caja.remove();
        cartelActual = null;
        resolver();
      }
      actual.terminar = terminar;
      cartelActual = actual;
    });
  }

  function calcularPlus(evento) {
    if (evento.plus) return evento.plus; // datos simulados desde las pruebas
    if (!["nuevo", "renovacion", "regalo", "regalado"].includes(evento.tipo)) return null;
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

  // Prioridad cuando se juntan muchos: raids y subs primero, follows al final.
  const PRIORIDAD = { raid: 0, nuevo: 1, renovacion: 1, regalo: 1, regalado: 1, bits: 1, follow: 4, primero: 3, aniversario: 3 };
  const prioridad = (e) => (e.tipo in PRIORIDAD ? PRIORIDAD[e.tipo] : 2);
  function siguiente() {
    const t = global.SeBusca.mezclarTextos(textos);
    const maximo = Math.max(3, Number(t.colaMaxima) || 0);
    // Cola llena: los de menos prioridad (follows primero) no salen, pero se guardan.
    if (t.colaMaxima && cola.length > maximo) {
      const ordenados = cola.filter((e) => !e.soloGuardar).sort((a, b) => prioridad(b) - prioridad(a));
      for (const e of ordenados) {
        if (cola.filter((x) => !x.soloGuardar).length <= maximo || prioridad(e) < 3) break;
        e.soloGuardar = true;
      }
    }
    if (cola.length <= 2 || t.colaPrioridad === "no") return cola.shift();
    let mejor = 0;
    for (let i = 1; i < cola.length; i++) if (prioridad(cola[i]) < prioridad(cola[mejor])) mejor = i;
    return cola.splice(mejor, 1)[0];
  }

  async function procesarCola() {
    if (mostrando) return;
    mostrando = true;
    while (cola.length) {
      const e = siguiente();
      await mostrar(e);
      if (!e.soloGuardar && !enPausa()) await new Promise((r) => setTimeout(r, 400));
    }
    mostrando = false;
  }

  const seguidoresVistos = new Set();
  function encolar(evento) {
    const t = global.SeBusca.mezclarTextos(textos);
    if (evento.tipo === "follow") {
      if (t.follows === "no") return;
      // Quien deja de seguir y vuelve a seguir no repite cartel en el directo.
      const clave = (evento.login || evento.usuario || "").toLowerCase();
      if (seguidoresVistos.has(clave)) return;
      seguidoresVistos.add(clave);
    }
    if ((evento.tipo === "castigo" || evento.tipo === "novas") && t.castigos === "no") return;
    if (evento.tipo === "canje") return alCanje(evento);
    if (evento.tipo === "apuestainicio" && t.apuestas !== "si") return;
    if (evento.tipo === "apuesta" && t.apuestas === "no") return;
    // Aviso para el saco del objetivo de subs (objetivo.html): que se actualice ya.
    if (["nuevo", "renovacion", "regalo", "regalado"].includes(evento.tipo)) {
      try { localStorage.setItem("seBusca.subsEvento", String(Date.now())); } catch (_e) { /* sin sitio */ }
    }
    if (evento.tipo === "raid" && (t.raids === "no" || Number(evento.viewers) < Number(t.raidsMinimo || 1))) return;
    if (evento.tipo === "vipnuevo") {
      if (evento.login) vips.add(String(evento.login).toLowerCase());
      if (t.vipNuevo === "no") return;
    }
    if (evento.tipo === "bits") {
      if (t.bits === "no") return;
      if (Number(evento.bits) < Number(t.bitsMinimo || 1)) return;
    }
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
    if (d.escala || d.posicion) {
      forzado = { escala: Number(d.escala) || null, posicion: d.posicion || null };
    } else if (d.textos) {
      forzado = null;
    }
    if (d.textos) {
      textos = d.textos;
      global.SeBusca.textos.aplicarFuentes(global.SeBusca.mezclarTextos(d.textos));
      aplicarDisenoGuardado();
    }
    if (d.escala || d.posicion) aplicarDisenoGuardado();
    if (d.limpiar) {
      cola.length = 0;
      if (cartelActual) cartelActual.terminar();
      return;
    }
    if (d.evento && d.evento.tipo === "lurk") {
      lanzarDiligencia(d.evento.usuario, d.evento.avatar, global.SeBusca.mezclarTextos(textos));
      return;
    }
    // En pruebas se muestra siempre lo que se pide, sin filtrar regalos.
    cola.push({ ...d.evento, guardar: Boolean(d.guardar) });
    procesarCola();
  });

  // --- VIP: lista del canal, «Sheriff del pueblo» una vez por directo -----
  const vips = new Set();
  let sesionDirecto = new Date().toDateString();
  let enDirecto = false;
  function vipsVistos() {
    try {
      const d = JSON.parse(localStorage.getItem("seBusca.vipVistos") || "{}");
      return d.sesion === sesionDirecto ? d : { sesion: sesionDirecto, logins: [] };
    } catch (_e) {
      return { sesion: sesionDirecto, logins: [] };
    }
  }
  async function saludarVip(m) {
    const t = global.SeBusca.mezclarTextos(textos);
    vips.add(String(m.login).toLowerCase());
    if (t.vipSheriff === "no") return;
    const d = vipsVistos();
    const clave = String(m.login).toLowerCase();
    if (d.logins.includes(clave)) return;
    d.logins.push(clave);
    try { localStorage.setItem("seBusca.vipVistos", JSON.stringify(d)); } catch (_e) { /* sin sitio */ }
    const avatar = cliente ? await cliente.obtenerAvatar(clave) : null;
    cola.push({ tipo: "vip", usuario: m.nombre, login: clave, avatar });
    procesarCola();
  }

  // --- Duelos: «!duelo @usuario» --------------------------------------------
  let ultimoDuelo = 0;
  async function retarDuelo(m) {
    const t = global.SeBusca.mezclarTextos(textos);
    if (t.duelos === "no") return;
    if (t.duelosQuien === "mods" && !(m.esEmisor || m.esMod || m.esVip)) return;
    const espera = Math.max(0, Number(t.duelosEspera) || 0) * 1000;
    if (Date.now() - ultimoDuelo < espera) return;
    const partes = m.texto.trim().split(/\s+/);
    const rivalLogin = (partes[1] || "").replace(/^@/, "").toLowerCase();
    const retador = String(m.login).toLowerCase();
    if (!/^[a-z0-9_]{3,25}$/.test(rivalLogin) || rivalLogin === retador) return;
    ultimoDuelo = Date.now();
    let a = { login: retador, nombre: m.nombre, avatar: null };
    let b = { login: rivalLogin, nombre: rivalLogin, avatar: null };
    if (cliente) {
      const [ua, ub] = await Promise.all([cliente.buscarUsuario(retador), cliente.buscarUsuario(rivalLogin)]);
      if (!ub) return; // el rival no existe
      a = ua || a;
      b = ub;
    }
    const [ganador, perdedor] = Math.random() < 0.5 ? [a, b] : [b, a];
    cola.push({
      tipo: "duelo",
      usuario: ganador.nombre,
      login: ganador.login,
      avatar: ganador.avatar,
      rival: perdedor.nombre,
      rivalAvatar: perdedor.avatar,
      rivalLogin: perdedor.login,
    });
    procesarCola();
  }

  // --- Fianza: canje de puntos del canal ------------------------------------
  async function alCanje(ev) {
    const t = global.SeBusca.mezclarTextos(textos);
    if (t.fianza === "no") return;
    if (String(ev.recompensa).trim().toLowerCase() !== String(t.recompensaFianza).trim().toLowerCase()) return;
    const hace12h = new Date(Date.now() - 12 * 3600 * 1000);
    const castigados = (historial ? historial.desde(hace12h) : [])
      .filter((r) => r.tipo === "castigo" || r.tipo === "novas");
    const pedido = String(ev.texto || "").trim().split(/\s+/)[0].replace(/^@/, "").toLowerCase();
    const preso = pedido
      ? castigados.reverse().find((r) => String(r.login || r.usuario).toLowerCase() === pedido)
      : castigados[castigados.length - 1];
    if (!preso) {
      mostrarEstado(`Fianza: «${pedido || "?"}» no está castigado hoy.`, true);
      return;
    }
    const avatar = preso.avatar || (cliente ? await cliente.obtenerAvatar(preso.login) : null);
    cola.push({ tipo: "fianza", usuario: preso.usuario, login: preso.login, avatar, pagador: ev.usuario });
    procesarCola();
  }

  // --- Castigos: «!castigo @usuario» y «!novas @usuario» -------------------
  let cliente = null;
  const BOTS = ["nightbot", "streamelements", "streamlabs", "moobot", "fossabot", "wizebot", "soundalerts", "sery_bot", "botrixoficial"];
  const recientes = []; // últimos que han escrito en el chat (para el panel de castigos)
  function anotarChat(login, nombre) {
    const clave = String(login || "").toLowerCase();
    if (!clave || BOTS.includes(clave)) return;
    const i = recientes.findIndex((r) => r.login === clave);
    if (i >= 0) recientes.splice(i, 1);
    recientes.unshift({ login: clave, nombre: nombre || login, t: Date.now() });
    recientes.length = Math.min(recientes.length, 15);
    try {
      localStorage.setItem("seBusca.chat.recientes", JSON.stringify(recientes));
    } catch (_e) { /* sin almacenamiento */ }
  }

  async function lanzarCastigo(tipo, login, motivo, nombre) {
    const t = global.SeBusca.mezclarTextos(textos);
    if (t.castigos === "no" || !login) return;
    let usuario = { login, nombre: nombre || login, avatar: null };
    if (cliente) {
      const encontrado = await cliente.buscarUsuario(login);
      if (!encontrado) {
        mostrarEstado(`No existe el usuario «${login}» en Twitch.`, true);
        return;
      }
      usuario = encontrado;
    } else {
      const r = recientes.find((x) => x.login === String(login).toLowerCase());
      if (r) usuario.nombre = r.nombre;
    }
    cola.push({
      tipo,
      usuario: usuario.nombre,
      login: usuario.login,
      avatar: usuario.avatar,
      mensaje: motivo || "",
    });
    procesarCola();
  }

  // Ranking del chat de este directo (mensajes y emotes por persona) para los créditos.
  let estadisticas = null;
  let guardarEstadisticas = null;
  function contarChat(m, t) {
    const login = String(m.login || "").toLowerCase();
    const bots = new Set([...BOTS, ...String(t.chatBots || "").toLowerCase().split(/[\s,]+/).filter(Boolean)]);
    if (!login || m.esEmisor || bots.has(login)) return;
    if (!estadisticas || estadisticas.sesion !== sesionDirecto) {
      try { estadisticas = JSON.parse(localStorage.getItem("seBusca.chat.ranking") || "null"); } catch (_e) { estadisticas = null; }
      if (!estadisticas || estadisticas.sesion !== sesionDirecto) estadisticas = { sesion: sesionDirecto, inicio: Date.now(), usuarios: {} };
    }
    const u = estadisticas.usuarios[login] || (estadisticas.usuarios[login] = { nombre: m.nombre || login, mensajes: 0, emotes: 0 });
    u.mensajes++;
    u.emotes += Number(m.emotes) || 0;
    if (!guardarEstadisticas) {
      guardarEstadisticas = setTimeout(() => {
        guardarEstadisticas = null;
        try { localStorage.setItem("seBusca.chat.ranking", JSON.stringify(estadisticas)); } catch (_e) { /* sin sitio */ }
      }, 3000);
    }
  }

  // --- Extras del chat: primer forajido, aniversario de follow y !lurk ------
  function esBot(login, t) {
    const l = String(login || "").toLowerCase();
    return BOTS.includes(l) || String(t.chatBots || "").toLowerCase().split(/[\s,]+/).includes(l);
  }
  function leerJson(clave, porDefecto) {
    try { return JSON.parse(localStorage.getItem(clave)) || porDefecto; } catch (_e) { return porDefecto; }
  }
  function guardarJson(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (_e) { /* sin sitio */ }
  }
  async function primerForajido(m, t) {
    if (t.primerForajido === "no" || !enDirecto) return;
    const d = leerJson("seBusca.primero", {});
    if (d.sesion === sesionDirecto) return;
    const login = String(m.login).toLowerCase();
    guardarJson("seBusca.primero", { sesion: sesionDirecto, login });
    const avatar = cliente ? await cliente.obtenerAvatar(login) : null;
    cola.push({ tipo: "primero", usuario: m.nombre || login, login, avatar });
    procesarCola();
  }
  // Las consultas a Twitch de fechas de follow van de una en una.
  let colaFollows = Promise.resolve();
  function aniversarioFollow(m, t) {
    if (t.aniversarios === "no" || !cliente) return;
    const login = String(m.login).toLowerCase();
    const hoy = new Date();
    const claveHoy = hoy.toDateString();
    const vistos = leerJson("seBusca.aniversarios", { dia: "", logins: [] });
    if (vistos.dia !== claveHoy) { vistos.dia = claveHoy; vistos.logins = []; }
    if (vistos.logins.includes(login)) return;
    vistos.logins.push(login);
    guardarJson("seBusca.aniversarios", vistos);
    colaFollows = colaFollows.then(async () => {
      const fechas = leerJson("seBusca.followFechas", {});
      let fecha = fechas[login];
      if (fecha === undefined) {
        fecha = await cliente.obtenerFollow(login);
        fechas[login] = fecha || null;
        guardarJson("seBusca.followFechas", fechas);
        await new Promise((r) => setTimeout(r, 1200));
      }
      if (!fecha) return;
      const f = new Date(fecha);
      const anos = hoy.getFullYear() - f.getFullYear();
      if (anos < 1 || f.getMonth() !== hoy.getMonth() || f.getDate() !== hoy.getDate()) return;
      const felicitados = leerJson("seBusca.aniversariosFelicitados", {});
      if (felicitados[login] === hoy.getFullYear()) return;
      felicitados[login] = hoy.getFullYear();
      guardarJson("seBusca.aniversariosFelicitados", felicitados);
      const avatar = await cliente.obtenerAvatar(login);
      cola.push({ tipo: "aniversario", usuario: m.nombre || login, login, avatar, anos });
      procesarCola();
    }).catch(() => {});
  }
  const ultimoLurk = new Map();
  async function lurk(m, t) {
    if (t.lurk === "no") return;
    const login = String(m.login).toLowerCase();
    if (Date.now() - (ultimoLurk.get(login) || 0) < 5 * 60 * 1000) return;
    ultimoLurk.set(login, Date.now());
    const avatar = cliente ? await cliente.obtenerAvatar(login) : null;
    const P = global.SeBusca.privacidad;
    lanzarDiligencia(m.nombre || login, P ? P.foto(avatar, login, m.nombre) : avatar, t);
  }
  // La diligencia va por su cuenta: no espera a los carteles ni los tapa.
  let diligenciasEnCamino = 0;
  function lanzarDiligencia(nombre, avatar, t) {
    if (enPausa()) return;
    const d = document.createElement("div");
    d.className = `diligencia ${t.lurkAltura === "arriba" ? "arriba" : "abajo"}`;
    const tam = Math.min(200, Math.max(40, Number(t.lurkTamano) || 100)) / 100;
    d.style.setProperty("--tam", String(tam));
    d.style.setProperty("--viaje", `${Math.max(5, Number(t.lurkSegundos) || 11)}s`);
    if (diligenciasEnCamino > 0) d.style.animationDelay = `${diligenciasEnCamino * 3}s`;
    diligenciasEnCamino++;
    const coche = crearElemento("div", "coche", "");
    let propia = null;
    try { propia = localStorage.getItem("seBusca.lurkImagen"); } catch (_e) { /* nada */ }
    if (propia) {
      // Imagen o GIF subido por Lapoblet: la foto va en un medallón encima.
      const img = document.createElement("img");
      img.className = "diligencia-propia";
      img.src = propia;
      img.alt = "";
      coche.appendChild(img);
      const medallon = document.createElement("img");
      medallon.className = "medallon-lurk";
      medallon.src = avatar || SILUETA_LURK;
      medallon.alt = "";
      coche.appendChild(medallon);
    } else if (t.lurkEstilo === "dibujo") {
      coche.innerHTML = global.SeBusca.diligencia.svg(avatar || "");
    } else {
      // Diligencia de Lapoblet: la foto del que se va va detrás de la ventana
      // y los caballos galopan por su cuenta (dos capas).
      coche.classList.add("lapoblet");
      const foto = document.createElement("img");
      foto.className = "ventana-lurk";
      foto.src = avatar || SILUETA_LURK;
      foto.alt = "";
      const dibujoCarro = document.createElement("img");
      dibujoCarro.className = "dibujo";
      dibujoCarro.src = "img/diligencia-coche.png";
      dibujoCarro.alt = "";
      const carro = crearElemento("div", "capa-carro", "");
      carro.append(foto, dibujoCarro);
      const caballos = document.createElement("img");
      caballos.className = "capa-caballos dibujo";
      caballos.src = "img/diligencia-caballos.png";
      caballos.alt = "";
      coche.append(carro, caballos);
    }
    // Polvo que levantan las ruedas y los cascos.
    for (let i = 0; i < 14; i++) {
      const p = crearElemento("span", "polvo", "");
      p.style.left = `${Math.random() * 90}%`;
      p.style.animationDelay = `${(Math.random() * 1.2).toFixed(2)}s`;
      p.style.setProperty("--s", (0.6 + Math.random() * 0.9).toFixed(2));
      coche.appendChild(p);
    }
    const texto = crearElemento("div", "texto-lurk", global.SeBusca.plantilla(t.textoLurk, { usuario: nombre, canal: nombreCanal }));
    d.append(coche, texto);
    document.body.appendChild(d);
    if (!config.mudo) global.SeBusca.sonidos.sonarCartel({ tipo: "lurk" }, textos);
    d.addEventListener("animationend", (e) => {
      if (e.target !== d) return;
      d.remove();
      diligenciasEnCamino = Math.max(0, diligenciasEnCamino - 1);
    });
  }
  const SILUETA_LURK = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><rect width='10' height='10' fill='%23e9d3a1'/><circle cx='5' cy='4' r='2' fill='%233a2410'/><path d='M1.5 10a3.5 3.5 0 0 1 7 0z' fill='%233a2410'/></svg>";

  function alChat(m) {
    const t = global.SeBusca.mezclarTextos(textos);
    contarChat(m, t);
    const P = global.SeBusca.privacidad;
    const primeraPalabra = m.texto.trim().split(/\s+/)[0].toLowerCase();
    // !nofoto (para uno mismo) o !nofoto @usuario (emisora y mods); !sifoto lo deshace.
    const cmdNoFoto = String(t.comandoNoFoto || "!nofoto").trim().toLowerCase();
    const cmdSiFoto = String(t.comandoSiFoto || "!sifoto").trim().toLowerCase();
    if (P && (primeraPalabra === cmdNoFoto || primeraPalabra === cmdSiFoto)) {
      const otro = (m.texto.trim().split(/\s+/)[1] || "").replace(/^@/, "");
      const manda = m.esEmisor || m.esMod;
      const quien = otro && manda ? otro : m.login;
      if (primeraPalabra === cmdNoFoto) P.anadir(quien, { fuera: (P.leer()[P.limpio(quien)] || {}).fuera });
      else P.quitar(quien);
      return;
    }
    if (m.esEmisor || m.esMod) {
      const cmd = (k, d) => String(t[k] || d).trim().toLowerCase();
      if (primeraPalabra === cmd("comandoPausa", "!pausa")) return ponerPausa(true);
      if (primeraPalabra === cmd("comandoSeguir", "!seguir")) return ponerPausa(false);
      if (primeraPalabra === cmd("comandoQuitar", "!quitar")) return pedirQuitar();
    }
    if (!m.esEmisor && !esBot(m.login, t) && !(P && P.fuera(m.login, m.nombre))) global.SeBusca.rankings.anotarChat(m.login, m.nombre, m.emotes);
    if (!m.esEmisor && !esBot(m.login, t)) {
      primerForajido(m, t);
      aniversarioFollow(m, t);
    }
    if (m.esVip) saludarVip(m);
    const primera = m.texto.trim().split(/\s+/)[0].toLowerCase();
    if (primera === String(t.comandoLurk || "!lurk").trim().toLowerCase()) {
      lurk(m, t);
      return;
    }
    if (primera === String(t.comandoDuelo).trim().toLowerCase()) {
      retarDuelo(m);
      return;
    }
    const permitido = m.esEmisor || (m.esMod && t.castigosMods !== "no");
    if (permitido && m.texto.trim().startsWith("!")) {
      const ultimo = recientes.find((r) => r.login !== String(m.login).toLowerCase());
      const orden = global.SeBusca.interpretarComando(m.texto, textos, ultimo && ultimo.login);
      if (orden) {
        lanzarCastigo(orden.tipo, orden.login, orden.motivo);
        return;
      }
    }
    if (!m.esEmisor && !m.texto.trim().startsWith("!")) anotarChat(m.login, m.nombre);
  }

  // Órdenes desde el panel de castigos (castigos.html, mismo equipo o Centro de mando).
  let ultimaOrden = 0;
  globalThis.addEventListener("storage", (e) => {
    if (e.key !== "seBusca.orden" || !e.newValue) return;
    try {
      const o = JSON.parse(e.newValue);
      if (!o || Date.now() - o.t > 15000 || o.t === ultimaOrden) return;
      ultimaOrden = o.t;
      lanzarCastigo(o.tipo === "novas" ? "novas" : "castigo", String(o.login || "").replace(/^@/, "").toLowerCase(), o.motivo, o.nombre);
    } catch (_e) { /* orden no válida */ }
  });

  // --- «Probar en OBS» desde el panel de ajustes (mismo equipo o Centro) -----
  let ultimaPrueba = 0;
  globalThis.addEventListener("storage", (e) => {
    if (e.key !== "seBusca.prueba" || !e.newValue) return;
    try {
      const { evento, t } = JSON.parse(e.newValue);
      if (!evento || Date.now() - t > 15000 || t === ultimaPrueba) return;
      ultimaPrueba = t;
      if (evento.tipo === "lurk") {
        lanzarDiligencia(evento.usuario, evento.avatar, global.SeBusca.mezclarTextos(textos));
        return;
      }
      cola.push({ ...evento, guardar: false });
      procesarCola();
    } catch (_e) { /* aviso no válido */ }
  });

  // --- Arranque -------------------------------------------------------------
  if (config.demo) {
    mostrarEstado("Modo prueba: usa los controles de prueba.html");
  } else {
    // Cumpleaños del chat: viene incluido (carpeta cumple/), en la misma fuente.
    // Se enciende o apaga y se edita en Ajustes → 🎂 Cumpleaños.
    const cumple = document.createElement("iframe");
    const datos = new URLSearchParams({ client_id: config.clientId, token: config.token });
    if (config.depurar) datos.set("depurar", "1");
    cumple.src = `cumple/index.html#${datos}`;
    cumple.title = "Cumpleaños";
    cumple.id = "marco-cumple";
    cumple.setAttribute("allowtransparency", "true");
    cumple.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;background:transparent;pointer-events:none;z-index:5";
    document.body.appendChild(cumple);
    aplicarPausa();

    cliente = crearClienteTwitch({
      clientId: config.clientId,
      token: config.token,
      canal: config.canal,
      onEstado: (texto, error) => {
        if (cliente && cliente.canal) nombreCanal = cliente.canal;
        mostrarEstado(texto, error);
      },
      onEvento: encolar,
      onChat: alChat,
    });
    cliente.iniciar();
    // Copia en el disco y Centro de mando del PC (si está instalado).
    if (global.SeBusca.sincronizar) global.SeBusca.sincronizar.iniciar(20000);
    // Órdenes rápidas del Centro de mando (pausa, quitar, probar): cada 2 s.
    if (global.SeBusca.emergencia) global.SeBusca.emergencia.escuchar();

    // Puntos actuales para el objetivo Plus (se resincronizan cada 5 min).
    const sincronizarPuntos = async () => {
      if (!config.objetivo) return;
      if (Date.now() - ultimoEvento < 3 * 60 * 1000) return;
      const puntos = await cliente.obtenerPuntos();
      if (puntos != null) puntosActuales = puntos;
    };
    sincronizarPuntos();
    setInterval(sincronizarPuntos, 5 * 60 * 1000);

    // Lista de VIP (para la estrella) y sesión del directo (sheriff una vez por directo).
    const sincronizarVips = async () => {
      const lista = await cliente.obtenerVips();
      if (lista) lista.forEach((v) => vips.add(v));
      const inicio = await cliente.obtenerInicioDirecto();
      if (inicio) sesionDirecto = inicio;
      enDirecto = Boolean(inicio);
    };
    sincronizarVips();
    setInterval(sincronizarVips, 10 * 60 * 1000);
    // ¿Está en directo? (para el «primer forajido»): cada 2 minutos.
    setInterval(async () => {
      const inicio = await cliente.obtenerInicioDirecto();
      if (inicio) sesionDirecto = inicio;
      enDirecto = Boolean(inicio);
    }, 2 * 60 * 1000);

    // Emotes del canal: se guardan para el panel de ajustes y los mensajes.
    const sincronizarEmotes = async () => {
      const lista = await cliente.obtenerEmotes();
      if (lista) global.SeBusca.emotes.guardarCanal(lista);
    };
    sincronizarEmotes();
    setInterval(sincronizarEmotes, 30 * 60 * 1000);
  }
})(globalThis);
