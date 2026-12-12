// Panel de ajustes: carga del Excel, textos, pruebas y estado de la alerta.
(function (global) {
  "use strict";

  const C = global.Cumple;
  const almacen = C.almacen;
  const $ = (id) => document.getElementById(id);
  const enOBS = Boolean(global.obsstudio);

  // --- Instalación: direcciones para OBS --------------------------------------
  const base = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
  $("url-alerta").value = base + "index.html";
  $("url-panel").value = base + "panel.html";
  if (enOBS) $("instalar").classList.add("oculto");
  document.querySelectorAll("[data-copiar]").forEach((b) => {
    b.addEventListener("click", async () => {
      const campo = $(b.dataset.copiar);
      campo.select();
      try { await navigator.clipboard.writeText(campo.value); } catch (_e) { document.execCommand("copy"); }
      b.textContent = "¡Copiado!";
      setTimeout(() => { b.textContent = "Copiar"; }, 1500);
    });
  });

  // --- Ajustes: cada campo se guarda al cambiarlo ---------------------------------
  function pintarAjustes() {
    const a = almacen.ajustes();
    document.querySelectorAll("[data-ajuste]").forEach((campo) => {
      const v = a[campo.dataset.ajuste];
      if (campo.type === "checkbox") campo.checked = Boolean(v);
      else if (campo.type === "radio") campo.checked = campo.value === v;
      else campo.value = v ?? "";
    });
    $("escala-valor").textContent = `${Math.round(a.escala * 100)} %`;
    $("caja-saludos").classList.toggle("oculto", a.modo !== "saludo");
  }

  function leerCampo(campo) {
    if (campo.type === "checkbox") return campo.checked;
    if (campo.type === "number" || campo.type === "range") return Number(campo.value);
    if (campo.dataset.ajuste === "canal") return C.limpiarUsuario(campo.value);
    return campo.value;
  }

  document.querySelectorAll("[data-ajuste]").forEach((campo) => {
    const guardar = () => {
      if (campo.type === "radio" && !campo.checked) return;
      almacen.guardarAjustes({ [campo.dataset.ajuste]: leerCampo(campo) });
      $("escala-valor").textContent = `${Math.round(almacen.ajustes().escala * 100)} %`;
      $("caja-saludos").classList.toggle("oculto", almacen.ajustes().modo !== "saludo");
      vistaFija();
    };
    campo.addEventListener("input", guardar);
    campo.addEventListener("change", guardar);
  });

  $("restaurar-textos").addEventListener("click", () => {
    const d = almacen.POR_DEFECTO;
    const textos = ["titulo", "subtitulo", "cinta", "delitoEdad", "delitoSinEdad", "etiquetaRecompensa", "recompensa", "pie", "mostrarEdad"];
    almacen.guardarAjustes(Object.fromEntries(textos.map((k) => [k, d[k]])));
    pintarAjustes();
    vistaFija();
  });

  // --- Carga del Excel ----------------------------------------------------------
  function aplicarFilas(filas, nombreArchivo) {
    const { lista, errores } = C.filasALista(filas);
    const caja = $("resultado");
    if (!lista.length) {
      caja.innerHTML = `<div class="aviso mal">❌ No he encontrado ningún cumpleaños en <b>${escapar(nombreArchivo)}</b>. Comprueba que tiene una columna con el usuario de Twitch y otra con la fecha, o usa la plantilla.</div>`;
      return;
    }
    almacen.guardarLista(lista, nombreArchivo);
    let html = `<div class="aviso ok">✅ <b>${lista.length}</b> cumpleaños cargados de <b>${escapar(nombreArchivo)}</b>. Ya está: la alerta los usa al momento.</div>`;
    if (errores.length) {
      html += `<details class="aviso"><summary>⚠ ${errores.length} ${errores.length === 1 ? "fila no se ha podido leer" : "filas no se han podido leer"} (pulsa para verlas)</summary><ul>` +
        errores.slice(0, 50).map((e) => `<li>Fila ${e.fila}: ${escapar(e.texto)}</li>`).join("") +
        (errores.length > 50 ? `<li>… y ${errores.length - 50} más</li>` : "") +
        "</ul><p class='ayuda'>Corrígelas en el Excel y vuelve a cargarlo. Las demás ya funcionan.</p></details>";
    }
    caja.innerHTML = html;
    pintarLista();
  }

  async function leerArchivo(archivo) {
    try {
      if (/\.(csv|txt|tsv)$/i.test(archivo.name)) {
        aplicarFilas(C.leerTexto(await archivo.text()), archivo.name);
        return;
      }
      const libro = global.XLSX.read(await archivo.arrayBuffer(), { type: "array", cellDates: true });
      // Usa la primera hoja que tenga cumpleaños reconocibles.
      let mejor = null;
      for (const nombre of libro.SheetNames) {
        const filas = global.XLSX.utils.sheet_to_json(libro.Sheets[nombre], { header: 1, raw: true, defval: "" });
        const r = C.filasALista(filas);
        if (!mejor || r.lista.length > mejor.n) mejor = { filas, n: r.lista.length, hoja: nombre };
      }
      aplicarFilas(mejor ? mejor.filas : [], libro.SheetNames.length > 1 && mejor ? `${archivo.name} (hoja «${mejor.hoja}»)` : archivo.name);
    } catch (e) {
      $("resultado").innerHTML = `<div class="aviso mal">❌ No he podido abrir <b>${escapar(archivo.name)}</b>. Guárdalo como «Libro de Excel (.xlsx)» o «CSV» y prueba otra vez.<br><span class="ayuda">${escapar(e.message)}</span></div>`;
    }
  }

  $("archivo").addEventListener("change", (e) => {
    if (e.target.files[0]) leerArchivo(e.target.files[0]);
    e.target.value = "";
  });
  const zona = $("zona");
  zona.addEventListener("dragover", (e) => { e.preventDefault(); zona.classList.add("encima"); });
  zona.addEventListener("dragleave", () => zona.classList.remove("encima"));
  zona.addEventListener("drop", (e) => {
    e.preventDefault();
    zona.classList.remove("encima");
    if (e.dataTransfer.files[0]) leerArchivo(e.dataTransfer.files[0]);
  });
  $("usar-pegado").addEventListener("click", () => aplicarFilas(C.leerTexto($("pegado").value), "lo pegado"));

  // --- Lista y cumpleaños de hoy ------------------------------------------------------
  function escapar(t) {
    return String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  }

  function pintarLista() {
    const datos = almacen.lista();
    const lista = datos.lista || [];
    $("total").textContent = lista.length;
    const filtro = C.limpiarUsuario($("buscar").value);
    const ordenada = [...lista].sort((a, b) => a.mes - b.mes || a.dia - b.dia || a.usuario.localeCompare(b.usuario));
    $("filas").innerHTML = ordenada
      .filter((e) => !filtro || e.usuario.includes(filtro))
      .slice(0, 500)
      .map((e) => `<tr><td>${escapar(e.usuario)}</td><td>${escapar(C.fechaBonita(e))}</td><td style="text-align:right"><button class="mini claro" data-borrar="${escapar(e.usuario)}" title="Quitar">✕</button></td></tr>`)
      .join("") || `<tr><td colspan="3" class="ayuda">Todavía no hay ninguna lista cargada.</td></tr>`;

    if (!lista.length && !$("resultado").innerHTML) {
      $("resultado").innerHTML = `<div class="aviso">Todavía no hay lista. Carga el Excel de cumpleaños para empezar.</div>`;
    } else if (lista.length && !$("resultado").innerHTML) {
      const cuando = datos.fecha ? new Date(datos.fecha).toLocaleDateString("es-ES") : "";
      $("resultado").innerHTML = `<div class="aviso ok">✅ <b>${lista.length}</b> cumpleaños cargados${datos.archivo ? ` de <b>${escapar(datos.archivo)}</b>` : ""}${cuando ? ` el ${cuando}` : ""}. Si el Excel cambia, vuelve a cargarlo.</div>`;
    }

    const hoy = lista.filter((e) => C.cumpleHoy(e));
    const yaHoy = almacen.mostradosHoy().usuarios.map((u) => u.usuario);
    $("hoy").innerHTML = hoy.length
      ? `<p><b>🎉 Hoy cumplen ${hoy.length}:</b></p>` + hoy.map((e) =>
        `<span class="chip">${escapar(e.usuario)}${C.edad(e) ? ` (${C.edad(e)})` : ""}${yaHoy.includes(e.usuario) ? " ✔" : ""}
          <button class="mini" data-probar="${escapar(e.usuario)}" data-edad="${C.edad(e) || ""}">Probar</button></span>`).join("")
      : lista.length ? `<p class="ayuda">Hoy no cumple nadie de la lista.</p>` : "";
  }

  $("buscar").addEventListener("input", pintarLista);
  document.addEventListener("click", (e) => {
    const borrar = e.target.closest("[data-borrar]");
    if (borrar) {
      const d = almacen.lista();
      almacen.guardarLista(d.lista.filter((x) => x.usuario !== borrar.dataset.borrar), d.archivo);
      pintarLista();
    }
    const probar = e.target.closest("[data-probar]");
    if (probar) {
      $("prueba-usuario").value = probar.dataset.probar;
      enviarPrueba(probar.dataset.probar, probar.dataset.edad ? Number(probar.dataset.edad) : null);
    }
    const permitir = e.target.closest("[data-permitir]");
    if (permitir) { almacen.olvidarMostrado(permitir.dataset.permitir); pintarFelicitados(); pintarLista(); }
  });

  $("anadir").addEventListener("click", () => {
    const usuario = C.limpiarUsuario($("nuevo-usuario").value);
    const fecha = C.parsearFecha($("nueva-fecha").value);
    if (!usuario || !fecha) {
      alertaSuave("Escribe el usuario y una fecha como 15/03 o 15/03/1995.");
      return;
    }
    const d = almacen.lista();
    const lista = (d.lista || []).filter((x) => x.usuario !== usuario);
    lista.push({ usuario, dia: fecha.dia, mes: fecha.mes, anio: fecha.anio });
    almacen.guardarLista(lista, d.archivo || "añadidos a mano");
    $("nuevo-usuario").value = "";
    $("nueva-fecha").value = "";
    pintarLista();
  });

  function alertaSuave(texto) {
    $("resultado").insertAdjacentHTML("afterbegin", `<div class="aviso mal">${escapar(texto)}</div>`);
  }

  // --- Felicitados hoy ----------------------------------------------------------------
  function pintarFelicitados() {
    const d = almacen.mostradosHoy();
    $("felicitados").innerHTML = d.usuarios.length
      ? d.usuarios.map((u) => `<span class="chip">🎂 ${escapar(u.nombre)} · ${new Date(u.hora).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
          <button class="mini claro" data-permitir="${escapar(u.usuario)}" title="Podrá salir otra vez hoy">↺</button></span>`).join("")
      : `<p class="ayuda">Todavía no se ha felicitado a nadie hoy.</p>`;
  }
  $("reiniciar-hoy").addEventListener("click", () => { almacen.olvidarMostrado(null); pintarFelicitados(); pintarLista(); });

  // --- Vista previa y pruebas -----------------------------------------------------------
  const marco = $("marco-vista");
  function escalarVista() {
    marco.style.transform = `scale(${$("vista").clientWidth / 1920})`;
  }
  global.addEventListener("resize", escalarVista);
  escalarVista();

  function datosPrueba() {
    const usuario = C.limpiarUsuario($("prueba-usuario").value) || "lapoblet";
    const entrada = (almacen.lista().lista || []).find((e) => e.usuario === usuario);
    return { usuario, nombre: usuario, edad: entrada ? C.edad(entrada) : 30 };
  }

  function vistaFija() {
    marco.contentWindow.postMessage({ origen: "cumple-panel", ajustes: almacen.ajustes(), fijo: true, datos: datosPrueba() }, "*");
  }
  marco.addEventListener("load", () => setTimeout(vistaFija, 300));
  $("prueba-usuario").addEventListener("change", vistaFija);
  $("animar").addEventListener("click", () => {
    marco.contentWindow.postMessage({ origen: "cumple-panel", ajustes: almacen.ajustes(), datos: datosPrueba() }, "*");
  });

  function enviarPrueba(usuario, edad) {
    almacen.pedirPrueba({ usuario, nombre: usuario, edad });
    const l = almacen.latido();
    const viva = l && Date.now() - l.hora < 15000;
    $("estado-alerta").innerHTML = viva
      ? `<div class="aviso ok">📺 Enviado a OBS. Debería aparecer en unos segundos.</div>`
      : `<div class="aviso mal">No encuentro la alerta en OBS. Comprueba que la fuente «Cumpleaños» está en la escena y que este panel está abierto <b>dentro de OBS</b> (paso de instalación 2).</div>`;
  }
  $("probar-obs").addEventListener("click", () => {
    const d = datosPrueba();
    enviarPrueba(d.usuario, d.edad);
  });

  function pintarLatido() {
    const l = almacen.latido();
    const viva = l && Date.now() - l.hora < 15000;
    const caja = $("estado-alerta");
    if (caja.dataset.fijo === "1") return;
    caja.innerHTML = `<p><span class="punto ${viva ? "si" : "no"}"></span>${viva
      ? `Alerta funcionando · ${escapar(l.estado)}`
      : enOBS ? "La alerta no está activa. ¿Está la fuente «Cumpleaños» en la escena actual?" : "Abre el panel dentro de OBS para ver si la alerta está funcionando."}</p>`;
  }

  // --- Foto oficial (acceso de la alerta «Se busca») ---------------------------------------
  function pintarSeBusca() {
    const a = almacen.ajustes();
    $("estado-se-busca").innerHTML = a.clientId && a.token
      ? `<div class="aviso ok">✅ Usando el acceso oficial de Twitch.</div>`
      : `<p class="ayuda">Ahora mismo la foto se busca con servicios públicos gratuitos.</p>`;
  }
  $("usar-se-busca").addEventListener("click", () => {
    const texto = $("url-se-busca").value;
    const p = new URLSearchParams((texto.split("#")[1] || "") + "&" + ((texto.split("?")[1] || "").split("#")[0]));
    const clientId = p.get("client_id");
    const token = (p.get("token") || "").replace(/^oauth:/, "");
    if (!clientId || !token) {
      $("estado-se-busca").innerHTML = `<div class="aviso mal">Esa dirección no tiene el acceso de Twitch. Cópiala del paso final del instalador de «Se busca».</div>`;
      return;
    }
    almacen.guardarAjustes({ clientId, token });
    $("url-se-busca").value = "";
    pintarSeBusca();
  });
  $("quitar-se-busca").addEventListener("click", () => { almacen.guardarAjustes({ clientId: "", token: "" }); pintarSeBusca(); });

  // --- Arranque ------------------------------------------------------------------------------
  pintarAjustes();
  pintarLista();
  pintarFelicitados();
  pintarSeBusca();
  pintarLatido();
  setInterval(() => { pintarLatido(); pintarFelicitados(); }, 4000);
  global.addEventListener("storage", (e) => {
    if (e.key === almacen.CLAVES.mostrados || e.key === almacen.CLAVES.lista) { pintarFelicitados(); pintarLista(); }
  });
})(globalThis);
