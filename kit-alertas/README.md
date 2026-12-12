# Alertas Temáticas · kit de alertas de Twitch para OBS

Alertas para OBS que convierten lo que pasa en tu directo (subs, bits, follows, raids, castigos, duelos, cumpleaños…) en carteles **con el tema que elijas**. Se instala en 5 minutos con un asistente sin tecnicismos y se cambia todo desde un panel dentro de OBS.

![Los siete temas](ejemplos/temas.png)

## Temas

| Tema | Carteles | Moneda | `!lurk` |
| --- | --- | --- | --- |
| 🤠 Lejano Oeste | «SE BUSCA» de papel, plata y oro | dólares | diligencia |
| 🚀 Espacio | órdenes holográficas, titanio y plasma | créditos | nave |
| 🐉 Fantasía medieval | edictos en pergamino, acero y oro con gemas | monedas de oro | dragón |
| 🏴‍☠️ Piratas | carteles de la Armada, plata de galeón, cofres | doblones | barco |
| 🌆 Cyberpunk | neón, cromo cian y oro holográfico con glitch | créditos | moto |
| 👻 Terror | avisos de desaparecido, lápidas, oro maldito | almas | fantasma |
| ✨ Básico | tarjetas limpias, para crear tu tema desde cero | puntos | globo |

- El tema cambia **todo a la vez**: textos, rangos, tipografías, colores, sonidos, animaciones, la moneda y el vehículo del `!lurk`.
- Se elige en el **primer paso del instalador** y se cambia cuando quieras en **Ajustes → 🎨 Tema**.
- **Tus temas:** copia uno de serie para retocarlo o crea uno desde cero. Cada tema guarda sus propios textos, colores e imágenes; se puede **guardar en un archivo** (`.tema.json`) y pasárselo a otra persona.
- **Tus imágenes:** sube tu personaje (sale junto a castigos, raids, VIP y duelos), tu vehículo del `!lurk` y tu moneda.
- **Ambientación de temporada** encima de cualquier tema: primavera, verano, otoño, invierno, lluvia, Halloween, Navidad, San Valentín, Año nuevo o la tuya. En «Automático» cambia sola según la fecha.

## Qué hace

- **Subs:** Tier 1, 2 y 3 (básico, plata y oro con el aspecto del tema), Prime y regalos, con la **foto de Twitch**. **Recompensa** = `base × meses × tier` (×1, ×2, ×5) y **rango** según la antigüedad.
- **Bits, follows, raids, VIP, hitos** (6, 12, 24, 36 meses) y **objetivo Plus** aproximado.
- **Comandos del chat:** `!castigo` y `!novas` (emisión y mods), `!duelo`, `!lurk`, `!fianza`, `!nofoto`/`!sifoto` y `!cumple 15/03`. Se pueden renombrar.
- **Extras:** primera persona del directo, aniversario de follow, apuestas (predicciones), fianza con puntos del canal.
- **Cumpleaños:** con un Excel o apuntándose cada cual con `!cumple 15/03` (solo se guarda día y mes; `!cumple borrar` para quitarse).
- **Créditos de final de directo**, **ranking del mes**, **saco del objetivo de subs** y **álbum** de todos los carteles.
- **Privacidad:** quien escribe `!nofoto` sale siempre con silueta; opción «Fuera de rankings y créditos».
- **Accesibilidad y anti-spam:** modo con menos movimiento y sin destellos, volumen por tipo de cartel, sin repetir lo mismo en X segundos, máximo de carteles en cola y prioridad para subs, regalos y raids.

## Antes y después del directo

- **🎭 Modo ensayo** (`ensayo.html`): en 2 minutos simula una sub, una raid, un castigo, un duelo y a alguien sin foto, y revisa imágenes, sonido, privacidad y créditos.
- **🛡️ Hoja rápida para mods** (`hoja-mods.html`): una página con los comandos que tienes puestos, quién puede usarlos, privacidad y qué hacer si aparece algo inapropiado. Para la segunda pantalla o imprimir.
- **🎙️ En directo** (pestaña del Centro de mando): buscador, comandos con botón de copiar, «Probar este cartel» en OBS y versión instalada.
- **🖼️ Tablón** (`tablon.html`): imagen para compartir con lo mejor del directo (primera persona del chat, campeón de duelos, liberados con fianza, rankings). Solo nombres, nunca fotos.
- **🎛️ Stream Deck** (carpeta `streamdeck/`): iconos de cada tema para «Castigar», «No vas», «Duelo», «Pagar fianza» y «Lurk», con instrucciones en `LEEME.txt`.

> **Puntos Plus:** Twitch no publica los puntos Plus por API. La barra parte de los puntos de sub del canal y suma 1/2/6 por cada sub de pago; los regalos no suman. Es una guía aproximada.

## Instalación

Elige **una** de las opciones. Todas usan el mismo asistente de 6 pasos (el primero es elegir tu tema), que te dice exactamente qué copiar y dónde pegarlo, con dibujos de las ventanas de OBS y un apartado «Si algo falla».

### Opción 0 · Instalador de Windows (.exe)

1. Doble clic en **`AlertasTematicas-Instalador.exe`** → Siguiente → Instalar. Se instala en tu usuario (no pide permisos de administrador) y crea un acceso directo **Alertas Temáticas** en el escritorio y en el menú Inicio.
2. Al terminar, deja marcada la casilla para abrir el asistente.

**Actualizar:** doble clic en el `.exe` nuevo que te pasen. Detecta la instalación y la actualiza en la misma carpeta.

### Opción A · Desde internet (lo más fácil)

1. Abre **<https://gpc286.netlify.app/kit-alertas/configurar.html>**.
2. Sigue los pasos de la pantalla.

**Actualizar:** no hay que hacer nada. Cada cambio que se fusiona en `main` se publica solo y OBS lo carga la próxima vez que abre la escena.

### Opción B · En tu PC, en tu Drive o en tu propio hosting

1. Descarga la carpeta `kit-alertas` (en GitHub: **Code → Download ZIP**, o el `.zip` que te hayan pasado) y descomprímela donde quieras: en tu PC, en tu carpeta de Google Drive para escritorio, OneDrive, etc.
2. Haz doble clic en **`INSTALAR-WINDOWS.bat`** (en Mac: **`INSTALAR-MAC.command`**). Se abre el asistente en el navegador.
3. Sigue los pasos. Al terminar, cierra la ventana negra: OBS carga la alerta directamente desde tu carpeta, sin servidor.

**Actualizar con el ZIP que te pasen:** guarda el `.zip` (sin descomprimirlo) en **Descargas** o en el **Escritorio** y haz doble clic en **`ACTUALIZAR-WINDOWS.bat`** (o **`ACTUALIZAR-MAC.command`**). Lo encuentra solo y reemplaza los archivos. También puedes arrastrar el `.zip` encima de `ACTUALIZAR-WINDOWS.bat`. Si no encuentra ningún `.zip`, descarga la última versión de internet (ver abajo).

> **No se pierde nada al actualizar:** ajustes, álbum, castigos, cumpleaños (el Excel), sonidos, imágenes, emotes y la conexión con Twitch viven dentro de OBS, no en los archivos de la carpeta. Lo único importante es actualizar **en la misma carpeta**.

- **Repositorio privado:** la primera vez, abre `herramientas/actualizacion.txt` y pega un token de solo lectura (dentro tienes los 4 pasos para crearlo).
- **Desde tu Drive o tu hosting:** en ese mismo archivo, pon en `zip=` el enlace directo a un `.zip` con la carpeta.
- **Hosting propio:** basta con subir la carpeta tal cual a cualquier web estática con `https` y abrir `configurar.html` desde allí.

> Windows puede avisar de que el archivo viene de internet. Pulsa **Más información → Ejecutar de todas formas**. Los scripts solo sirven la carpeta en `localhost` y descargan la actualización; puedes leerlos en `herramientas/`.

## Qué te da el asistente

Al final del asistente tienes cuatro botones de copiar:

| Qué | Dónde se pone en OBS |
| --- | --- |
| **La alerta** | Fuente «Navegador», 1920 × 1080, en todas las escenas donde la quieras ver. |
| **Los créditos** | Fuente «Navegador» en una escena «Créditos», con «Actualizar el navegador cuando la escena se active» marcado. |
| **El álbum** | Menú **Paneles → Paneles de navegador personalizados** (en OBS antiguos: **Ver → Paneles**). |
| **Los ajustes** | Igual que el álbum, en otra fila del mismo menú. Ábrelo siempre desde OBS: en Chrome los cambios no llegan a la alerta. |

> **¿Ya la tenías instalada?** Prime, follows y bits necesitan permisos nuevos de Twitch. Abre el instalador, repite el **paso 3 (Conectar)** y vuelve a pegar las direcciones de la alerta y de los créditos en OBS. Sin eso, la alerta sigue funcionando con las subs, pero sin esos extras.

La dirección de la alerta y la de los créditos llevan el permiso de Twitch: **trátalas como una contraseña** y no las enseñes en directo.

### El álbum y los créditos

- Los carteles se guardan **dentro de OBS, en este ordenador**. La alerta, los créditos y el álbum los comparten porque se abren desde la misma dirección. Si cambias de opción (A ↔ B), empezarás un álbum nuevo.
- En el álbum: **Exportar copia** descarga un archivo con todo y lo puedes guardar en tu Drive; **Importar copia** lo recupera en otro PC.
- Los créditos muestran las subs del directo en curso (desde que empezó el stream). Si no estás en directo, las de las últimas 12 horas.

## Privacidad: gente sin foto

En **Ajustes → Privacidad** hay una lista de gente que no quiere que salga su foto. Quien está en ella sale siempre con una silueta y su nombre (carteles, duelos, castigos, `!lurk`, cumpleaños, álbum, créditos, rankings y tablón). Con **«Fuera de rankings y créditos»** tampoco aparece en ninguna clasificación ni en los créditos.

Desde el chat: `!nofoto` (cada uno para sí mismo), `!sifoto` para deshacerlo, y quien emite o sus mods `!nofoto @usuario`. Los comandos se pueden renombrar en Ajustes.

## Centro de mando (fuera de OBS)

Icono **«Alertas Temáticas - Centro de mando»** en el escritorio (o `CENTRO-DE-MANDO-WINDOWS.bat` si se instaló con el ZIP). Se abre en el navegador con:

- **En directo:** comandos instalados con copiar y probar, hoja para mods y modo ensayo.
- **Rankings** del día, del mes y del año: recompensa, meses, bits, regalos, mensajes, emotes, castigos y duelos.
- **Tablón**, **Álbum**, **Ajustes** y **Guía** interactiva para quien emite y los mods.

Un programa pequeño (`herramientas/centro.ps1`, sin ventana) arranca con Windows, sincroniza los datos con OBS cada pocos segundos y guarda una copia en `%APPDATA%\AlertasTematicas` (copia diaria, las 7 últimas). Esa carpeta no se borra al actualizar ni al desinstalar.

## Cambiar textos, letras y sonidos

1. Abre el panel **Ajustes** en OBS.
2. Elige el tema arriba y cambia lo que quieras: se guarda solo, en ese tema. Un campo vacío usa el texto del tema.
3. Pulsa un ejemplo (Sub nueva, Prime, Bits, Follow…) para verlo en la vista previa.
4. Pulsa **📺 Probar este cartel en OBS** para verlo en tu escena real. Las pruebas no se guardan en el álbum.
5. ¿Te has liado? **Restaurar textos originales** (pulsa dos veces) lo deja todo como al principio.

En las frases puedes usar `{canal}`, `{meses}`, `{cantidad}`, `{subs}` y `{bits}`; se cambian solos por el dato real.

## Castigos desde el Stream Deck

1. Instala en el Stream Deck el plugin oficial **Twitch** de Elgato (gratis, en el Marketplace).
2. Arrastra la acción **«Chat Message»** a un botón e inicia sesión con la cuenta del canal (o la del mod).
3. Escribe `!castigo` en el texto del botón: castiga al **último que escribió** en el chat.
4. Otros botones con `!novas`, `!fianza` (libera al último castigado), `!duelo @usuario` y `!lurk`.
5. Pon los iconos de tu tema de la carpeta `streamdeck/` (instrucciones en `LEEME.txt`).

Los mismos pasos están en la pestaña 🔒 Castigos del panel.

## Prueba en directo real

Antes del primer directo con la alerta, haz el **modo ensayo** y después esta prueba de 10 minutos. Marca cada punto:

1. ☐ En OBS, añade `&depurar=1` al final de la dirección de la alerta. Abajo a la izquierda debe poner **«Escuchando suscripciones de tu canal»**. Si sale un error en rojo, mira «Problemas frecuentes».
2. ☐ En el panel **Ajustes**, pulsa **📺 Probar este cartel en OBS** con cada ejemplo. Deben salir en la escena y sonar (si no suena, mira el punto 8).
3. ☐ Empieza un directo (puede ser en privado o con poco aviso).
4. ☐ **Follow:** pide a alguien de confianza que te siga. Debe salir el cartel pequeño de follow.
5. ☐ **Bits:** que alguien mande unos pocos bits (o pon «Bits mínimos» en 1). Debe salir el cartel de bits.
6. ☐ **Sub o regalo:** regala tú una sub a un amigo desde otra cuenta, o espera la primera sub. Debe salir el cartel con su foto. Si es de Prime, el cartel de Prime.
7. ☐ **Renovación:** cuando alguien comparta su renovación en el chat, debe salir con sus meses y su mensaje.
8. ☐ **Sonido:** en las propiedades de la fuente, marca **«Controlar audio mediante OBS»** y ajusta su volumen en el mezclador.
9. ☐ **Álbum y créditos:** abre el panel Álbum (deben estar los carteles de la prueba) y pasa a la escena Créditos.
10. ☐ Quita `&depurar=1` de la dirección. ¡Lista para el directo!

## Probar sin directo

- `ajustes.html`: vista previa de todos los carteles con tus textos, letras y sonidos.
- `prueba.html`: lanza carteles de cualquier tier, meses, regalo o meta Plus, y prueba el tamaño, la posición y la moneda.
- `album.html?demo=1` y `creditos.html?demo=1`: el álbum y los créditos con datos de ejemplo.

## Opciones de la dirección

El asistente las rellena; aquí están por si quieres retocarlas a mano. Van tras `#`, separadas por `&`:

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `escala` | `0.6` | Tamaño del cartel (0.2 a 1.5). |
| `posicion` | `derecha` | `centro`, `izquierda`, `derecha`, `arriba-izquierda`, `arriba-derecha`, `abajo-izquierda`, `abajo-derecha`. |
| `duracion` | `9` | Segundos en pantalla. |
| `base` | `1000` | Recompensa por mes en Tier 1. |
| `moneda` | `propia` | `propia` (la del tema), `puntos`, `bits` o cualquier símbolo (`€`, `🪙`…). |
| `tema` | el del instalador | Tema inicial (`oeste`, `espacio`, `fantasia`, `piratas`, `cyberpunk`, `terror`, `neutro`). Solo se usa si en Ajustes no se ha elegido otro. |
| `nombre_moneda` | según la moneda | Texto bajo la cifra. `-` para no mostrar ninguno. |
| `icono` | — | Dirección de una imagen para usarla como icono de la moneda (por ejemplo, el de tus puntos de canal). |
| `objetivo` | `300` | Meta de puntos Plus. `0` oculta la barra. |
| `regalos` | `agrupado` | `agrupado`: un cartel para quien regala. `individual`: uno por cada sub regalada. |
| `album` | `1` | `0` para no guardar carteles en el álbum. |
| `sonido` | — | Dirección de un audio para **todos** los carteles. Sustituye a los sonidos del panel de ajustes. |
| `volumen` | `0.6` | Volumen de ese audio, de 0 a 1. |
| `depurar` | `0` | `1` muestra el estado de la conexión en una esquina. |

Créditos: `velocidad` (píxeles por segundo, 70), `horas` (12), `repetir=1` para que se repitan y `fondo=transparente`.

## Problemas frecuentes

- **No aparece nada:** añade `&depurar=1` a la dirección y mira la esquina. Los errores también se ven 20 segundos al cargar la fuente.
- **«Token no válido o caducado»:** abre el instalador, repite el paso 3 y pega la nueva dirección en OBS.
- **«El token es de X, pero el canal es Y»:** repite el paso 3 iniciando sesión con la cuenta del canal.
- **Las renovaciones no salen todas:** Twitch solo avisa de una renovación cuando el suscriptor la comparte en el chat.
- **No salen Prime, follows, bits, raids, VIP, fianza, apuestas o aniversarios:** repite el paso 3 del instalador para dar los permisos nuevos y vuelve a pegar la dirección en OBS. Mira también que estén activados en el panel de ajustes.
- **No suena:** marca «Controlar audio mediante OBS» en la fuente de la alerta y sube su volumen en el mezclador. Mira que el sonido no esté en «Sin sonido» en los ajustes.
- **Cambio algo en Ajustes y la alerta no se entera:** abre el panel desde OBS, no desde Chrome.
- **Letras distintas:** las letras de cada tema vienen de Google Fonts, así que OBS necesita internet.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `configurar.html` | Instalador paso a paso. |
| `index.html` | La alerta (fuente de OBS). |
| `creditos.html` | Créditos de final de directo (fuente de OBS). |
| `album.html` | Álbum de carteles (panel de OBS). |
| `ajustes.html` | Panel de ajustes: tema, ambientación, imágenes, textos, letras, diseño, sonidos, accesibilidad y tipos de cartel (panel de OBS). |
| `temas/`, `js/temas.js`, `js/temas-serie.js` | Los temas: estilos y textos de cada uno. |
| `js/ambientes.js`, `ambientes.css` | Ambientaciones de temporada. |
| `ensayo.html`, `hoja-mods.html`, `vivo.html`, `tablon.html` | Modo ensayo, hoja para mods, pestaña «En directo» y tablón para compartir. |
| `streamdeck/` | Iconos de Stream Deck por tema. |
| `castigos.html` | Panel de castigos y guía del Stream Deck. |
| `cumple/` | Cumpleaños del chat (va dentro de la alerta; su panel es la pestaña 🎂). |
| `ranking.html` | Ranking del mes (fuente de OBS). |
| `objetivo.html` | Saco del objetivo de subs (fuente de OBS). |
| `prueba.html` | Panel de pruebas. |
| `centro.html`, `CENTRO-DE-MANDO-WINDOWS.bat`, `herramientas/centro.*` | Centro de mando fuera de OBS y su sincronización. |
| `guia.html` | Guía interactiva para quien emite y los mods. |
| `Guia-Alertas-Tematicas.pdf` | La guía para imprimir (3 páginas). Se genera con `guia.html?imprimir=1`. |
| `INSTALAR-*`, `ACTUALIZAR-*`, `herramientas/` | Instalación y actualización en local. |
| `herramientas/instalador/` | Instalador `.exe` de Windows (NSIS): `construir.sh` genera el `.exe` y el `.zip`. |
| `js/` | Lógica: recompensa, moneda, textos, sonidos, vehículos, Twitch (EventSub y Helix), historial y dibujo del cartel. |

---

© 2026 Cb21.IA
