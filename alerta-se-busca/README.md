# Alerta de suscripciones «SE BUSCA» · Lapoblet

Alerta para OBS que muestra cada suscripción de Twitch como un cartel del Oeste.

![Carteles de Tier 1, 2 y 3](ejemplos/tres-tiers.png)


| Tier | Cartel | Avatar |
| --- | --- | --- |
| Tier 1 (y Prime) | Papel antiguo con bordes rasgados | Sepia |
| Tier 2 | Placa de plata con remaches y brillo | Blanco y negro |
| Tier 3 | Placa de oro con brillo y destellos | Dorado |

**Recompensa** = `base × meses × multiplicador del tier` (×1, ×2, ×5).
Con la base por defecto (1.000): 1 mes de Tier 1 = $1.000; 12 meses de Tier 2 = $24.000; 36 meses de Tier 3 = $180.000.
El rango crece con la antigüedad: Forastero (1), Cuatrero (2+), Forajido (6+), Bandido peligroso (12+), Leyenda del Oeste (24+), Mito de la frontera (36+).

Eventos que escucha (Twitch EventSub por WebSocket):

- `channel.subscribe`: suscripción nueva.
- `channel.subscription.message`: renovación compartida en el chat, con los meses acumulados y el mensaje.
- `channel.subscription.gift`: regalo de suscripciones; el cartel es del que regala (o «Forajido anónimo»).

> Twitch solo avisa de una renovación cuando el suscriptor la comparte en el chat. Las renovaciones silenciosas no generan alerta.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La alerta. Es lo que se carga en OBS. |
| `prueba.html` | Panel para simular cualquier tier, meses o regalos sin estar en directo. |
| `configurar.html` | Instalador paso a paso: conecta Twitch, lo comprueba y da la URL para OBS. |
| `js/recompensa.js` | Cálculo de la recompensa, rangos y textos. |
| `js/twitch.js` | Conexión con EventSub y avatares (Helix). |
| `js/alerta.js` | Dibujo del cartel, animaciones y cola. |

## Probar sin directo

Abre `prueba.html` con doble clic en el navegador. Usa los atajos o el formulario para lanzar carteles.
Para ver avatares reales en las pruebas, abre `prueba.html#client_id=…&token=…` y escribe el login de Twitch del usuario.

## Instalación (5 minutos, sin descargar nada)

1. Abre el instalador: **<https://gpc286.netlify.app/alerta-se-busca/configurar.html>**
2. Sigue los 5 pasos de la pantalla. El asistente:
   - te dice qué copiar y pegar para crear la «llave» en Twitch (solo la primera vez);
   - conecta con la cuenta de **Lapoblet** con un botón;
   - comprueba de verdad que Twitch envía las suscripciones;
   - te da la dirección para OBS con un botón «Copiar».
3. En OBS: **Fuentes → + → Navegador**, pega la dirección en **URL** («Archivo local» sin marcar), ancho `1920`, alto `1080`.

> La dirección de OBS lleva el permiso de Twitch: trátala como una contraseña y no la enseñes en directo.

### Actualizar

**No hay que hacer nada.** La alerta se sirve desde Netlify, que publica automáticamente cada cambio que se fusiona en `main`. OBS carga la versión nueva la próxima vez que abre la escena. Para verla al momento: clic derecho en la fuente → **Propiedades** → **Actualizar la caché de la página actual**.

La configuración (canal, permiso y ajustes) va dentro de la dirección de OBS, así que una actualización nunca la borra. Solo hay que volver al instalador si Twitch caduca el permiso (la alerta lo avisa en pantalla al cargar): se repite el paso 3 y se pega la nueva dirección en OBS.

### Instalación manual (sin Netlify)

Si prefieres usar los archivos desde tu PC: sirve la carpeta con `python -m http.server 3000`, abre `http://localhost:3000/configurar.html` y registra esa misma URL como redirección en la aplicación de Twitch. Sigue el asistente igual; la dirección resultante apuntará a `localhost`, así que para OBS cámbiala por `file:///C:/ruta/a/alerta-se-busca/index.html#…` (mismo texto tras `#`). Con esta opción las actualizaciones son manuales (descargar la carpeta de nuevo).

### Opciones de la URL

Añádelas tras `#`, separadas por `&`:

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `canal` | `lapoblet` | Canal que se escucha (debe ser el del token). |
| `duracion` | `9` | Segundos que el cartel está en pantalla. |
| `base` | `1000` | Recompensa por mes en Tier 1. |
| `moneda` | `$` | Símbolo delante de la recompensa (`€`, `🪙`…). |
| `regalos` | `agrupado` | `agrupado`: un cartel por regalo. `individual`: un cartel por cada sub regalada. |
| `sonido` | — | URL o ruta `file:///…` de un audio que suena al aparecer el cartel. |
| `volumen` | `0.6` | Volumen del sonido, de 0 a 1. |
| `depurar` | `0` | `1` muestra el estado de la conexión en una esquina. |

## Problemas frecuentes

- **No aparece nada:** añade `&depurar=1` a la URL y mira el mensaje de la esquina. Los errores también se ven 20 segundos al cargar la fuente.
- **«Token no válido o caducado»:** abre el instalador, repite el paso 3 y pega la nueva dirección en OBS. Los tokens de este tipo caducan pasado un tiempo.
- **«El token es de X, pero el canal es Y»:** el token se generó con otra cuenta; repítelo iniciando sesión como Lapoblet.
- **Fuentes tipográficas distintas:** la alerta usa Google Fonts (Rye y Special Elite); OBS necesita conexión a internet.
