# Alerta de suscripciones «SE BUSCA» · Lapoblet

Alerta para OBS que convierte cada suscripción de Twitch en un cartel del Oeste.

![Carteles de Tier 1, 2 y 3](ejemplos/tres-tiers.png)

| Tier | Cartel | Avatar |
| --- | --- | --- |
| Tier 1 | Papel antiguo con bordes rasgados | Sepia |
| Prime | Papel antiguo con tinta morada, corona y banda «PRIME» (o el de Tier 1, a elegir) | Sepia morado |
| Tier 2 | Placa de plata con remaches y brillo | Blanco y negro |
| Tier 3 | Placa de oro con brillo y destellos | Dorado |
| Bits | Papel, plata u oro según la cantidad (1.000+ plata, 5.000+ oro), con banda morada de bits | Según el metal |
| Follow | Aviso pequeño de papel, «FORASTERO», sin recompensa (se puede desactivar) | Sepia |

- **Recompensa** = `base × meses × multiplicador del tier` (×1, ×2, ×5). Con la base por defecto (1.000): 12 meses de Tier 2 = 24.000.
- **Moneda:** por defecto, los **poblets**, la moneda propia de Lapoblet (una moneda de oro con estrella de sheriff). También puede ser «puntos del canal», «bits» o cualquier símbolo, con tu propio icono y nombre.
- **Rango** según la antigüedad: Forastero (1), Cuatrero (2+), Forajido (6+), Bandido peligroso (12+), Leyenda del Oeste (24+), Mito de la frontera (36+).
- **Objetivo Plus:** cada cartel muestra cuántos puntos Plus suma la sub (Tier 1 = 1, Tier 2 = 2, Tier 3 = 6) y una barra hacia la meta (300 o 100). Si la sub suma, salen estrellas; si completa la meta, aparece la cinta «¡OBJETIVO PLUS CONSEGUIDO!» con lluvia de estrellas.
- **Tamaño:** por defecto el cartel ocupa el 60 % y aparece a la derecha. Se puede cambiar en el instalador.
- **Sonidos:** uno distinto por tipo de cartel (campana, monedas, disparo, silbido, espuelas o tu propio MP3), cada uno con su volumen.
- **Panel de ajustes:** cambia títulos, frases, rangos, tipografías y sonidos, y activa o desactiva Prime, follows y bits. Tiene vista previa y un botón para probar el cartel en OBS.
- **Diseño editable:** colores de letras, papel o metal y marco de cada cartel, una textura propia, tamaño y posición, desde el panel.
- **Castigos:** carteles de broma CASTIGADO (rejas) y NO VAS (cadena y candado) con la foto de quien elijas, por comando de chat (`!castigo @usuario`, `!novas @usuario`), desde el panel 🔒 Castigos o desde el Stream Deck.
- **Cumpleaños:** viene incluido (carpeta `cumple/`). Cargas un Excel con usuarios y fechas en la pestaña 🎂 Cumpleaños y, cuando alguien que cumple años escribe en el chat, sale su cartel una vez al día.
- **Álbum:** todos los carteles quedan guardados y se pueden consultar por días en un panel de OBS.
- **Raids, duelos, hitos, fianza y VIP:** cartel de raid con los espectadores, duelos con `!duelo @usuario`, cinta en las renovaciones de 6, 12, 24 y 36 meses, fianza pagada con puntos del canal y «Sheriff del pueblo» para los VIP.
- **Extras del directo:** cartel del **primer forajido** (primer mensaje del directo), **aniversario de follow**, **apuestas** (predicciones de Twitch, al abrirlas y con el resultado) y una **diligencia** con la foto de quien escribe `!lurk`. Todo se enciende, se apaga y se edita en Ajustes.
- **Mensajes y emotes:** los mensajes de resubs y bits salen en el cartel con sus emotes como imagen; los largos se encogen y se cortan con «…». Letra, tamaño, color y líneas se eligen en el panel. Los emotes del canal se cargan solos y se pueden **subir emotes propios** (PNG o GIF) para usarlos de adorno en cada cartel.
- **Sitio y tamaño:** en una pantalla en miniatura se pulsa dónde va cada cartel; cada tipo puede tener su propio sitio y tamaño.
- **Ranking del mes y saco del objetivo de subs:** dos fuentes de OBS aparte (`ranking.html` y `objetivo.html`), con sitio y tamaño editables.
- **Créditos:** al final del directo, los «más buscados del día» por secciones (oro, plata, papel, Prime, regalos, bits, cumpleaños, seguidores nuevos, VIP, raids, duelos, **el más charlatán del saloon** y **el rey de los emotes** del chat y, si quieres, castigados). Cuando hay muchas personas del mismo tipo, se juntan en una cuadrícula de fotos pequeñas (el número se elige en el panel).

> **Puntos Plus:** Twitch no publica los puntos Plus por API. La barra parte de los puntos de sub del canal y suma 1/2/6 por cada sub de pago que llega; los regalos no suman. Es una guía aproximada, no la cifra oficial del panel de creador.

## Instalación

Elige **una** de las opciones. Todas usan el mismo asistente de 6 pasos, que te dice exactamente qué copiar y dónde pegarlo, con dibujos de las ventanas de OBS y un apartado «Si algo falla».

### Opción 0 · Instalador de Windows (.exe)

1. Doble clic en **`SeBusca-Instalador.exe`** → Siguiente → Instalar. Se instala en tu usuario (no pide permisos de administrador) y crea un acceso directo **Se busca** en el escritorio y en el menú Inicio.
2. Al terminar, deja marcada la casilla para abrir el asistente.

**Actualizar:** doble clic en el `.exe` nuevo que te pasen. Detecta la instalación y la actualiza en la misma carpeta.

### Opción A · Desde internet (lo más fácil)

1. Abre **<https://gpc286.netlify.app/alerta-se-busca/configurar.html>**.
2. Sigue los pasos de la pantalla.

**Actualizar:** no hay que hacer nada. Cada cambio que se fusiona en `main` se publica solo y OBS lo carga la próxima vez que abre la escena.

### Opción B · En tu PC, en tu Drive o en tu propio hosting

1. Descarga la carpeta `alerta-se-busca` (en GitHub: **Code → Download ZIP**, o el `.zip` que te hayan pasado) y descomprímela donde quieras: en tu PC, en tu carpeta de Google Drive para escritorio, OneDrive, etc.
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

En **Ajustes → Privacidad** hay una lista de gente que no quiere que salga su foto. Quien está en ella sale siempre con una silueta y su nombre (carteles, duelos, castigos, diligencia, cumpleaños, álbum, créditos y rankings). Con **«Fuera de rankings y créditos»** tampoco aparece en ninguna clasificación ni en los créditos.

Desde el chat: `!nofoto` (cada uno para sí mismo), `!sifoto` para deshacerlo, y Lapoblet o sus mods `!nofoto @usuario`. Los comandos se pueden renombrar en Ajustes.

## Ambientación de temporada

Los carteles se visten según la época sin perder el estilo del Oeste: adornos en las esquinas y cosas que caen o flotan (flores y mariposas en primavera; sol y pelotas de playa en verano; hojas en otoño; nieve y lluvia en invierno; calabazas y murciélagos en Halloween; luces, gorro y nieve en Navidad; corazones en San Valentín; confeti en Año Nuevo). Por defecto cambia sola según la fecha; las fiestas mandan sobre la estación.

En **Ajustes → Ambientación de temporada** se elige: automática, una fija o ninguna; cantidad (poca, normal, mucha); si caen cosas o solo adornos; si también sale en los créditos; y las fechas de cada ambiente (una línea por tema, `halloween 24/10-01/11`).

## Emergencia, práctica y extras (versión 1.1)

- **Pausa de emergencia:** `!pausa` / `!seguir` / `!quitar` (Lapoblet y mods) o los botones ⏸️ de Ajustes, Castigos y Centro de mando. Quita lo que hay en pantalla y no deja salir nada más; lo que llega se guarda igual en el álbum.
- **Cumpleaños por comando:** `!cumple 14/03` (día/mes) y `!cumple borrar`. Se guarda en la misma lista que el Excel; «Descargar lista en Excel» en la pestaña Cumpleaños.
- **Accesibilidad y anti-spam** (Ajustes): menos movimiento, no repetir el mismo cartel a la misma persona en N segundos, prioridad de raids y subs, cola máxima.
- **Copia de seguridad** (Ajustes): descargar y cargar todos los datos en un archivo.
- **Práctica «pueblo fantasma»** (`practica.html`), **hoja rápida para mods** (`hoja-mods.html`, PDF de una página), **tablón del directo** (`tablon.html`) e **iconos de Stream Deck** (`herramientas/streamdeck/`).

## Centro de mando (fuera de OBS)

Icono **«Se busca - Centro de mando»** en el escritorio (o `CENTRO-DE-MANDO-WINDOWS.bat` si se instaló con el ZIP). Se abre en el navegador con:

- **Rankings** del día, del mes y del año: recompensa, meses, bits, regalos, mensajes, emotes, castigos y duelos.
- **Álbum**, **Ajustes** y **Guía** interactiva para Lapoblet y los mods.

Un programa pequeño (`herramientas/centro.ps1`, sin ventana) arranca con Windows, sincroniza los datos con OBS cada pocos segundos y guarda una copia en `%APPDATA%\SeBusca` (copia diaria, las 7 últimas). Esa carpeta no se borra al actualizar ni al desinstalar.

## Cambiar textos, letras y sonidos

1. Abre el panel **Ajustes** en OBS.
2. Cambia lo que quieras: se guarda solo. Un campo vacío vuelve al texto original.
3. Pulsa un ejemplo (Sub nueva, Prime, Bits, Follow…) para verlo en la vista previa.
4. Pulsa **📺 Probar este cartel en OBS** para verlo en tu escena real. Las pruebas no se guardan en el álbum.
5. ¿Te has liado? **Restaurar textos originales** (pulsa dos veces) lo deja todo como al principio.

En las frases puedes usar `{canal}`, `{meses}`, `{cantidad}`, `{subs}` y `{bits}`; se cambian solos por el dato real.

## Castigos desde el Stream Deck

1. Instala en el Stream Deck el plugin oficial **Twitch** de Elgato (gratis, en el Marketplace).
2. Arrastra la acción **«Chat Message»** a un botón e inicia sesión con la cuenta de Lapoblet.
3. Escribe `!castigo` en el texto del botón: castiga al **último que escribió** en el chat.
4. Otro botón con `!novas` para el cartel NO VAS. Para alguien concreto: `!castigo @usuario`.

Los mismos pasos están en la pestaña 🔒 Castigos del panel.

## Prueba en directo real (lista para Lapoblet)

Antes del primer directo con la alerta, haz esta prueba de 10 minutos. Marca cada punto:

1. ☐ En OBS, añade `&depurar=1` al final de la dirección de la alerta. Abajo a la izquierda debe poner **«Escuchando suscripciones de Lapoblet»**. Si sale un error en rojo, mira «Problemas frecuentes».
2. ☐ En el panel **Ajustes**, pulsa **📺 Probar este cartel en OBS** con cada ejemplo. Deben salir en la escena y sonar (si no suena, mira el punto 8).
3. ☐ Empieza un directo (puede ser en privado o con poco aviso).
4. ☐ **Follow:** pide a alguien de confianza que te siga. Debe salir el cartel pequeño «FORASTERO».
5. ☐ **Bits:** que alguien mande unos pocos bits (o pon «Bits mínimos» en 1). Debe salir el cartel de bits.
6. ☐ **Sub o regalo:** regala tú una sub a un amigo desde otra cuenta, o espera la primera sub. Debe salir el cartel con su foto. Si es de Prime, el cartel morado.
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
| `moneda` | `propia` | `propia` (poblets), `puntos`, `bits` o cualquier símbolo (`€`, `🪙`…). |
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
- **«El token es de X, pero el canal es Y»:** repite el paso 3 iniciando sesión como Lapoblet.
- **Las renovaciones no salen todas:** Twitch solo avisa de una renovación cuando el suscriptor la comparte en el chat.
- **No salen Prime, follows, bits, raids, VIP, fianza, apuestas o aniversarios:** repite el paso 3 del instalador para dar los permisos nuevos y vuelve a pegar la dirección en OBS. Mira también que estén activados en el panel de ajustes.
- **No suena:** marca «Controlar audio mediante OBS» en la fuente de la alerta y sube su volumen en el mezclador. Mira que el sonido no esté en «Sin sonido» en los ajustes.
- **Cambio algo en Ajustes y la alerta no se entera:** abre el panel desde OBS, no desde Chrome.
- **Letras distintas:** la alerta usa Google Fonts (Rye y Special Elite), así que OBS necesita internet.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `configurar.html` | Instalador paso a paso. |
| `index.html` | La alerta (fuente de OBS). |
| `creditos.html` | Créditos de final de directo (fuente de OBS). |
| `album.html` | Álbum de carteles (panel de OBS). |
| `ajustes.html` | Panel de ajustes: textos, letras, diseño, sonidos y tipos de cartel (panel de OBS). |
| `castigos.html` | Panel de castigos y guía del Stream Deck. |
| `cumple/` | Cumpleaños del chat (va dentro de la alerta; su panel es la pestaña 🎂). |
| `ranking.html` | Ranking del mes (fuente de OBS). |
| `objetivo.html` | Saco del objetivo de subs (fuente de OBS). |
| `prueba.html` | Panel de pruebas. |
| `centro.html`, `CENTRO-DE-MANDO-WINDOWS.bat`, `herramientas/centro.*` | Centro de mando fuera de OBS y su sincronización. |
| `guia.html` | Guía interactiva para Lapoblet y los mods. |
| `Guia-Se-busca-v1.1.pdf` | La guía para imprimir (4 páginas). Se genera con `guia.html?imprimir=1`. |
| `Hoja-rapida-mods-v1.1.pdf` | Hoja de una página para los mods (se genera desde `hoja-mods.html`). |
| `practica.html` | Práctica «pueblo fantasma» antes del directo. |
| `tablon.html` | Tablón del directo para compartir (imagen). |
| `herramientas/streamdeck/` | Iconos y textos para los botones de Stream Deck. |
| `img/` | Diligencia de Lapoblet para `!lurk`. |
| `INSTALAR-*`, `ACTUALIZAR-*`, `herramientas/` | Instalación y actualización en local. |
| `herramientas/instalador/` | Instalador `.exe` de Windows (NSIS): `construir.sh` genera el `.exe` y el `.zip`. |
| `js/` | Lógica: recompensa, moneda, textos, sonidos, Twitch (EventSub y Helix), historial y dibujo del cartel. |

---

© 2026 Cb21.IA
