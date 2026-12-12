# Alerta de suscripciones «SE BUSCA» · Lapoblet

Alerta para OBS que convierte cada suscripción de Twitch en un cartel del Oeste.

![Carteles de Tier 1, 2 y 3](ejemplos/tres-tiers.png)

| Tier | Cartel | Avatar |
| --- | --- | --- |
| Tier 1 (y Prime) | Papel antiguo con bordes rasgados | Sepia |
| Tier 2 | Placa de plata con remaches y brillo | Blanco y negro |
| Tier 3 | Placa de oro con brillo y destellos | Dorado |

- **Recompensa** = `base × meses × multiplicador del tier` (×1, ×2, ×5). Con la base por defecto (1.000): 12 meses de Tier 2 = 24.000.
- **Moneda:** por defecto, los **poblets**, la moneda propia de Lapoblet (una moneda de oro con estrella de sheriff). También puede ser «puntos del canal», «bits» o cualquier símbolo, con tu propio icono y nombre.
- **Rango** según la antigüedad: Forastero (1), Cuatrero (2+), Forajido (6+), Bandido peligroso (12+), Leyenda del Oeste (24+), Mito de la frontera (36+).
- **Objetivo Plus:** cada cartel muestra cuántos puntos Plus suma la sub (Tier 1 = 1, Tier 2 = 2, Tier 3 = 6) y una barra hacia la meta (300 o 100). Si la sub suma, salen estrellas; si completa la meta, aparece la cinta «¡OBJETIVO PLUS CONSEGUIDO!» con lluvia de estrellas.
- **Tamaño:** por defecto el cartel ocupa el 60 % y aparece a la derecha. Se puede cambiar en el instalador.
- **Álbum:** todos los carteles quedan guardados y se pueden consultar por días en un panel de OBS.
- **Créditos:** al final del directo, una escena con los «más buscados del día», con fotos, tiers y la recompensa total.

> **Puntos Plus:** Twitch no publica los puntos Plus por API. La barra parte de los puntos de sub del canal y suma 1/2/6 por cada sub de pago que llega; los regalos no suman. Es una guía aproximada, no la cifra oficial del panel de creador.

## Instalación

Elige **una** de las dos opciones. Las dos usan el mismo asistente de 5 pasos, que te dice exactamente qué copiar y dónde pegarlo.

### Opción A · Desde internet (lo más fácil)

1. Abre **<https://gpc286.netlify.app/alerta-se-busca/configurar.html>**.
2. Sigue los pasos de la pantalla.

**Actualizar:** no hay que hacer nada. Cada cambio que se fusiona en `main` se publica solo y OBS lo carga la próxima vez que abre la escena.

### Opción B · En tu PC, en tu Drive o en tu propio hosting

1. Descarga la carpeta `alerta-se-busca` (en GitHub: **Code → Download ZIP**, o el `.zip` que te hayan pasado) y descomprímela donde quieras: en tu PC, en tu carpeta de Google Drive para escritorio, OneDrive, etc.
2. Haz doble clic en **`INSTALAR-WINDOWS.bat`** (en Mac: **`INSTALAR-MAC.command`**). Se abre el asistente en el navegador.
3. Sigue los pasos. Al terminar, cierra la ventana negra: OBS carga la alerta directamente desde tu carpeta, sin servidor.

**Actualizar:** doble clic en **`ACTUALIZAR-WINDOWS.bat`** (o **`ACTUALIZAR-MAC.command`**). Descarga la última versión y reemplaza los archivos. La configuración y el álbum no se pierden.

- **Repositorio privado:** la primera vez, abre `herramientas/actualizacion.txt` y pega un token de solo lectura (dentro tienes los 4 pasos para crearlo).
- **Desde tu Drive o tu hosting:** en ese mismo archivo, pon en `zip=` el enlace directo a un `.zip` con la carpeta.
- **Hosting propio:** basta con subir la carpeta tal cual a cualquier web estática con `https` y abrir `configurar.html` desde allí.

> Windows puede avisar de que el archivo viene de internet. Pulsa **Más información → Ejecutar de todas formas**. Los scripts solo sirven la carpeta en `localhost` y descargan la actualización; puedes leerlos en `herramientas/`.

## Qué te da el asistente

Al final del asistente tienes tres botones de copiar:

| Qué | Dónde se pone en OBS |
| --- | --- |
| **La alerta** | Fuente «Navegador», 1920 × 1080, en todas las escenas donde la quieras ver. |
| **Los créditos** | Fuente «Navegador» en una escena «Créditos», con «Actualizar el navegador cuando la escena se active» marcado. |
| **El álbum** | Menú **Ver → Paneles → Paneles de navegador personalizados**. |

La dirección de la alerta y la de los créditos llevan el permiso de Twitch: **trátalas como una contraseña** y no las enseñes en directo.

### El álbum y los créditos

- Los carteles se guardan **dentro de OBS, en este ordenador**. La alerta, los créditos y el álbum los comparten porque se abren desde la misma dirección. Si cambias de opción (A ↔ B), empezarás un álbum nuevo.
- En el álbum: **Exportar copia** descarga un archivo con todo y lo puedes guardar en tu Drive; **Importar copia** lo recupera en otro PC.
- Los créditos muestran las subs del directo en curso (desde que empezó el stream). Si no estás en directo, las de las últimas 12 horas.

## Probar sin directo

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
| `sonido` | — | Dirección de un audio que suena al aparecer el cartel. |
| `volumen` | `0.6` | Volumen del sonido, de 0 a 1. |
| `depurar` | `0` | `1` muestra el estado de la conexión en una esquina. |

Créditos: `velocidad` (píxeles por segundo, 70), `horas` (12), `repetir=1` para que se repitan y `fondo=transparente`.

## Problemas frecuentes

- **No aparece nada:** añade `&depurar=1` a la dirección y mira la esquina. Los errores también se ven 20 segundos al cargar la fuente.
- **«Token no válido o caducado»:** abre el instalador, repite el paso 3 y pega la nueva dirección en OBS.
- **«El token es de X, pero el canal es Y»:** repite el paso 3 iniciando sesión como Lapoblet.
- **Las renovaciones no salen todas:** Twitch solo avisa de una renovación cuando el suscriptor la comparte en el chat.
- **Letras distintas:** la alerta usa Google Fonts (Rye y Special Elite), así que OBS necesita internet.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `configurar.html` | Instalador paso a paso. |
| `index.html` | La alerta (fuente de OBS). |
| `creditos.html` | Créditos de final de directo (fuente de OBS). |
| `album.html` | Álbum de carteles (panel de OBS). |
| `prueba.html` | Panel de pruebas. |
| `INSTALAR-*`, `ACTUALIZAR-*`, `herramientas/` | Instalación y actualización en local. |
| `js/` | Lógica: recompensa, moneda, Twitch (EventSub y Helix), historial y dibujo del cartel. |
