// La alerta (fuente de navegador de OBS): escucha el chat y felicita a quien cumple hoy.
(function (global) {
  "use strict";

  const C = global.Cumple;
  const almacen = C.almacen;
  const parametros = new URLSearchParams(location.search + "&" + location.hash.replace(/^#/, ""));
  const modoVista = parametros.get("vista") === "1"; // vista previa dentro del panel
  const depurar = parametros.get("depurar") === "1";

  const escenario = document.getElementById("escenario");
  const estadoEl = document.getElementById("estado");
  let ajustes = almacen.ajustes();
  let estadoChat = "Conectando…";

  function mostrarEstado(texto, error) {
    estadoChat = texto;
    (error ? console.warn : console.info)("[Cumpleaños]", texto);
    if (!estadoEl) return;
    estadoEl.textContent = texto;
    estadoEl.classList.toggle("error", Boolean(error));
    estadoEl.hidden = !(depurar || error);
    clearTimeout(mostrarEstado.t);
    if (error && !depurar) mostrarEstado.t = setTimeout(() => { estadoEl.hidden = true; }, 20000);
  }

  function aplicarDisposicion() {
    const pos = String(ajustes.posicion).toLowerCase();
    const v = pos.includes("arriba") ? "start" : pos.includes("abajo") ? "end" : "center";
    const h = pos.includes("izquierda") ? "start" : pos.includes("derecha") ? "end" : "center";
    escenario.style.placeItems = `${v} ${h}`;
    escenario.style.setProperty("--escala", ajustes.escala);
  }

  // --- Avatar ---------------------------------------------------------------
  const SILUETA = "data:image/svg+xml;utf8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#d9c49a"/><circle cx="50" cy="40" r="18" fill="#3b2a17"/><path d="M14 100c4-24 18-36 36-36s32 12 36 36z" fill="#3b2a17"/><path d="M22 30h56l-6-8H28z" fill="#3b2a17"/><rect x="34" y="8" width="32" height="18" rx="4" fill="#3b2a17"/></svg>`,
  );
  const cacheAvatar = new Map();

  function conTiempo(promesa, ms) {
    return Promise.race([promesa, new Promise((_, no) => setTimeout(() => no(new Error("tiempo")), ms))]);
  }

  /** Busca la foto de perfil: Twitch oficial si hay permiso; si no, servicios públicos. */
  // Lista de privacidad de «Se busca»: sin foto para quien está en ella.
  const sinFoto = (u) => Boolean(globalThis.SeBusca && globalThis.SeBusca.privacidad && globalThis.SeBusca.privacidad.enLista(u));
  async function buscarAvatar(usuario) {
    if (sinFoto(usuario)) return null;
    if (cacheAvatar.has(usuario)) return cacheAvatar.get(usuario);
    let url = null;
    // Acceso oficial: el que le pasa la alerta «Se busca» en la dirección.
    const clientId = parametros.get("client_id") || ajustes.clientId;
    const token = (parametros.get("token") || ajustes.token || "").replace(/^oauth:/, "");
    if (clientId && token) {
      try {
        const r = await conTiempo(fetch(`https://api.twitch.tv/helix/users?login=${encodeURIComponent(usuario)}`, {
          headers: { "Client-Id": clientId, Authorization: `Bearer ${token}` },
        }), 5000);
        if (r.ok) url = ((await r.json()).data[0] || {}).profile_image_url || null;
      } catch (_e) { /* seguimos con el plan B */ }
    }
    if (!url) {
      try {
        const r = await conTiempo(fetch(`https://decapi.me/twitch/avatar/${encodeURIComponent(usuario)}`), 5000);
        const t = (await r.text()).trim();
        if (r.ok && /^https:\/\//.test(t)) url = t;
      } catch (_e) { /* plan C */ }
    }
    if (!url) url = `https://unavatar.io/twitch/${encodeURIComponent(usuario)}?fallback=false`;
    cacheAvatar.set(usuario, url);
    return url;
  }

  // --- Dibujo del cartel ----------------------------------------------------
  function el(etiqueta, clase, texto) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function bordeRasgado() {
    const p = [];
    const r = () => (Math.random() * 1.6).toFixed(2);
    for (let x = 0; x <= 100; x += 4) p.push(`${x}% ${r()}%`);
    for (let y = 4; y <= 100; y += 4) p.push(`${100 - r()}% ${y}%`);
    for (let x = 96; x >= 0; x -= 4) p.push(`${x}% ${100 - r()}%`);
    for (let y = 96; y > 0; y -= 4) p.push(`${r()}% ${y}%`);
    return `polygon(${p.join(",")})`;
  }

  const COLORES = ["#c3141b", "#e0a526", "#2f6f8f", "#3f7d3a", "#8a3fa0", "#f2e3c0"];

  function banderines() {
    const caja = el("div", "banderines");
    const n = 9;
    let svg = `<svg viewBox="0 0 440 46" preserveAspectRatio="none"><path d="M0 4 Q220 26 440 4" fill="none" stroke="#3a2410" stroke-width="2"/>`;
    for (let i = 0; i < n; i++) {
      const x = 22 + i * ((440 - 44) / (n - 1));
      const y = 4 + 22 * (1 - Math.pow((x - 220) / 220, 2));
      svg += `<g class="bandera" style="animation-delay:${(-i * 0.27).toFixed(2)}s;transform-box:fill-box">` +
        `<path d="M${x - 15} ${y - 2} L${x + 15} ${y - 2} L${x} ${y + 26} Z" fill="${COLORES[i % 5]}" stroke="rgba(40,20,0,.45)" stroke-width="1"/></g>`;
    }
    caja.innerHTML = svg + "</svg>";
    return caja;
  }

  function gorro() {
    const g = el("div", "gorro");
    g.innerHTML = `<svg viewBox="0 0 74 92"><defs><clipPath id="cono"><path d="M37 8 L68 86 Q37 96 6 86 Z"/></clipPath></defs>
      <path d="M37 8 L68 86 Q37 96 6 86 Z" fill="#c3141b"/>
      <g clip-path="url(#cono)" stroke="#e0a526" stroke-width="7"><path d="M-10 40 L90 20 M-10 62 L90 42 M-10 84 L90 64"/></g>
      <path d="M6 86 Q37 96 68 86" fill="none" stroke="#fff6e4" stroke-width="7" stroke-linecap="round"/>
      <circle cx="37" cy="8" r="8" fill="#fff6e4"/></svg>`;
    return g;
  }

  function tarta() {
    const t = el("div", "tarta");
    for (const c of ["piso p1", "piso p2", "vela v1", "vela v2", "vela v3"]) t.appendChild(el("span", c));
    return t;
  }

  function construir(datos) {
    const a = ajustes;
    const relleno = { usuario: datos.nombre, edad: datos.edad ?? "", canal: datos.canal };
    const cartel = el("div", "cartel");
    cartel.appendChild(el("div", "clavo"));
    const cuerpo = el("div", "cuerpo");
    cuerpo.style.clipPath = bordeRasgado();
    cuerpo.appendChild(banderines());
    cuerpo.appendChild(el("div", "titulo", C.rellenar(a.titulo, relleno)));
    if (a.subtitulo) cuerpo.appendChild(el("div", "subtitulo", C.rellenar(a.subtitulo, relleno)));

    const marco = el("div", "marco");
    const img = document.createElement("img");
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.src = datos.avatar || SILUETA;
    img.onerror = () => { img.onerror = null; img.src = SILUETA; };
    marco.appendChild(img);
    marco.appendChild(gorro());
    cuerpo.appendChild(marco);

    const nombre = el("div", "nombre", datos.nombre);
    if (datos.nombre.length > 14) nombre.classList.add("largo");
    if (datos.nombre.length > 20) nombre.classList.add("muy-largo");
    cuerpo.appendChild(nombre);

    const conEdad = a.mostrarEdad && datos.edad;
    const delito = C.rellenar(conEdad ? a.delitoEdad : a.delitoSinEdad, relleno);
    if (delito) cuerpo.appendChild(el("div", "delito", delito));

    if (a.etiquetaRecompensa) cuerpo.appendChild(el("div", "etiqueta-recompensa", C.rellenar(a.etiquetaRecompensa, relleno)));
    const recompensa = el("div", "recompensa");
    recompensa.appendChild(tarta());
    if (a.recompensa) recompensa.appendChild(el("div", "texto", C.rellenar(a.recompensa, relleno)));
    cuerpo.appendChild(recompensa);
    if (a.pie) cuerpo.appendChild(el("div", "pie", C.rellenar(a.pie, relleno)));

    for (let i = 0; i < 26; i++) {
      const c = el("span", "confeti");
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = COLORES[i % COLORES.length];
      c.style.setProperty("--t", `${(2.4 + Math.random() * 2).toFixed(2)}s`);
      c.style.setProperty("--d", `${(1.4 + Math.random() * 3).toFixed(2)}s`);
      c.style.setProperty("--x", `${Math.round(Math.random() * 120 - 60)}px`);
      c.style.setProperty("--g", `${Math.round(Math.random() * 900 - 450)}deg`);
      if (i % 3 === 0) c.style.borderRadius = "50%";
      cuerpo.appendChild(c);
    }
    cartel.appendChild(cuerpo);
    if (a.cinta) {
      cartel.appendChild(el("div", "cinta", C.rellenar(a.cinta, relleno)));
      marco.classList.add("con-cinta");
    }
    return cartel;
  }

  // La cinta cruza el borde inferior de la foto, sin tapar la cara.
  function colocarCinta(cartel) {
    const cinta = cartel.querySelector(".cinta");
    const marco = cartel.querySelector(".marco");
    const poner = () => {
      if (cinta && marco) cinta.style.top = `${marco.offsetTop + marco.offsetHeight + 30 - cinta.offsetHeight / 2}px`;
    };
    poner();
    if (document.fonts) document.fonts.ready.then(poner);
    setTimeout(poner, 500);
  }

  function sonar() {
    if (!ajustes.sonido) return;
    try {
      const audio = new Audio(ajustes.sonido);
      audio.volume = Math.min(1, Math.max(0, Number(ajustes.volumen)));
      audio.play().catch(() => {});
    } catch (_e) { /* sin sonido */ }
  }

  function mostrar(datos) {
    return new Promise((listo) => {
      aplicarDisposicion();
      const cartel = construir(datos);
      const caja = el("div", "caja-cartel");
      caja.appendChild(cartel);
      escenario.replaceChildren(caja);
      colocarCinta(cartel);
      sonar();
      requestAnimationFrame(() => cartel.classList.add("entrando"));
      const duracion = Math.max(4, Number(ajustes.duracion) || 10) * 1000;
      setTimeout(() => {
        cartel.classList.remove("entrando");
        cartel.classList.add("saliendo");
        setTimeout(() => { caja.remove(); listo(); }, 900);
      }, duracion);
    });
  }

  const cola = [];
  let ocupado = false;
  async function procesar() {
    if (ocupado) return;
    ocupado = true;
    while (cola.length) {
      const d = cola.shift();
      if (sinFoto(d.usuario)) d.avatar = null;
      else if (!d.avatar && d.usuario) d.avatar = await buscarAvatar(d.usuario);
      await mostrar(d);
      await new Promise((r) => setTimeout(r, 400));
    }
    ocupado = false;
  }
  function encolar(d) {
    cola.push(d);
    procesar();
  }

  // --- Quién cumple hoy -------------------------------------------------------
  let cumplenHoy = new Map();
  let diaCalculado = "";
  function recalcular() {
    const hoy = new Date();
    diaCalculado = C.claveDia(hoy);
    cumplenHoy = new Map();
    for (const e of almacen.lista().lista || []) {
      if (C.cumpleHoy(e, hoy)) cumplenHoy.set(e.usuario, e);
    }
  }

  const enEspera = new Set(); // evita dobles si llegan dos mensajes seguidos
  function felicitar(usuario, nombre) {
    if (ajustes.activo === false) return;
    if (C.claveDia() !== diaCalculado) recalcular();
    const entrada = cumplenHoy.get(usuario);
    if (!entrada || enEspera.has(usuario) || almacen.yaMostrado(usuario)) return;
    enEspera.add(usuario);
    almacen.marcarMostrado(usuario, nombre);
    encolar({ usuario, nombre: nombre || usuario, edad: C.edad(entrada), canal: nombreCanal() });
  }

  function nombreCanal() {
    const c = String(ajustes.canal || "Lapoblet");
    return c.charAt(0).toUpperCase() + c.slice(1);
  }

  // --- Pruebas desde el panel -------------------------------------------------
  let ultimaPrueba = (almacen.prueba() || {}).id;
  function revisarPrueba() {
    const p = almacen.prueba();
    if (!p || p.id === ultimaPrueba) return;
    ultimaPrueba = p.id;
    if (Date.now() - Math.floor(p.id) > 20000) return; // prueba antigua
    ajustes = almacen.ajustes();
    encolar({ usuario: p.usuario, nombre: p.nombre || p.usuario, edad: p.edad, canal: nombreCanal() });
  }

  if (modoVista) {
    // Vista previa: el panel manda los ajustes y los datos por postMessage.
    global.addEventListener("message", (e) => {
      const d = e.data;
      if (!d || d.origen !== "cumple-panel") return;
      if (d.ajustes) ajustes = { ...almacen.POR_DEFECTO, ...d.ajustes };
      if (d.fijo) {
        // Cartel quieto, sin entrar ni salir (para ver los cambios al momento).
        aplicarDisposicion();
        const cartel = construir({ ...d.datos, canal: nombreCanal() });
        cartel.style.opacity = "1";
        cartel.querySelector(".cinta") && (cartel.querySelector(".cinta").style.animationDelay = "0s");
        const caja = el("div", "caja-cartel");
        caja.appendChild(cartel);
        escenario.replaceChildren(caja);
        colocarCinta(cartel);
        const img = cartel.querySelector(".marco img");
        if (!d.datos.avatar && d.datos.usuario) buscarAvatar(d.datos.usuario).then((u) => { if (u) img.src = u; });
      } else if (d.datos) {
        encolar({ ...d.datos, canal: nombreCanal() });
      }
    });
    return;
  }

  // --- «!cumple 14/03» y «!cumple borrar» --------------------------------------
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const ultimoComando = new Map();
  function alComandoCumple(m) {
    const orden = C.interpretarCumple(m.texto, ajustes.comando, ajustes.palabraBorrar);
    if (!orden) return false;
    const usuario = C.limpiarUsuario(m.usuario);
    if (!usuario) return true;
    // Una vez cada 30 s por persona (evita que se llene la pantalla de rótulos).
    if (Date.now() - (ultimoComando.get(usuario) || 0) < 30000) return true;
    ultimoComando.set(usuario, Date.now());
    const nombre = m.nombre || usuario;
    const cmd = String(ajustes.comando || "!cumple").trim();
    let texto;
    if (orden.accion === "anotar") {
      almacen.anotarCumple(usuario, orden.dia, orden.mes);
      recalcular();
      texto = `🎂 ${nombre}: apuntado el ${orden.dia} de ${MESES[orden.mes - 1]}`;
    } else if (orden.accion === "borrar") {
      almacen.borrarCumple(usuario);
      recalcular();
      texto = `🎂 ${nombre}: borrado de la lista de cumpleaños`;
    } else {
      texto = `🎂 ${nombre}: escribe ${cmd} día/mes, por ejemplo ${cmd} 14/03`;
    }
    if (ajustes.avisoComando !== false && ajustes.activo !== false) rotulo(texto);
    return true;
  }
  function rotulo(texto) {
    if (localStorage.getItem("seBusca.pausa") === "1") return;
    const r = el("div", "rotulo-cumple", texto);
    document.body.appendChild(r);
    setTimeout(() => r.classList.add("fuera"), 5000);
    setTimeout(() => r.remove(), 6000);
  }

  // --- Arranque normal (OBS) --------------------------------------------------
  aplicarDisposicion();
  recalcular();
  let chat = null;
  let canalConectado = "";
  function conectar() {
    if (chat) chat.detener();
    canalConectado = ajustes.canal;
    chat = C.conectarChat({
      canal: ajustes.canal,
      onEstado: mostrarEstado,
      onMensaje: (m) => {
        if (alComandoCumple(m)) return;
        if (ajustes.modo === "saludo" && !C.esSaludo(m.texto, String(ajustes.saludos).split(","))) return;
        felicitar(m.usuario, m.nombre);
      },
      onEntrada: (m) => { if (ajustes.entrada) felicitar(m.usuario, null); },
    });
  }
  conectar();

  function refrescar() {
    ajustes = almacen.ajustes();
    recalcular();
    aplicarDisposicion();
    if (ajustes.canal !== canalConectado) conectar();
    revisarPrueba();
  }
  global.addEventListener("storage", refrescar);
  setInterval(refrescar, 3000);
  setInterval(() => almacen.latir({ estado: estadoChat, canal: ajustes.canal, hoy: [...cumplenHoy.keys()] }), 5000);
  almacen.latir({ estado: estadoChat, canal: ajustes.canal, hoy: [...cumplenHoy.keys()] });
})(globalThis);
