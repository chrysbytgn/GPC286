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

- `channel.subscribe`: suscripción nueva («¡NUEVO FORAJIDO!»).
- `channel.subscription.message`: renovación compartida en el chat, con los meses acumulados y el mensaje.
- `channel.subscription.gift`: regalo de suscripciones; el cartel es del que regala (o «Forajido anónimo»).

> Twitch solo avisa de una renovación cuando el suscriptor la comparte en el chat. Las renovaciones silenciosas no generan alerta.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La alerta. Es lo que se carga en OBS. |
| `prueba.html` | Panel para simular cualquier tier, meses o regalos sin estar en directo. |
| `configurar.html` | Obtiene el token de Twitch y genera la URL para OBS. |
| `js/recompensa.js` | Cálculo de la recompensa, rangos y textos. |
| `js/twitch.js` | Conexión con EventSub y avatares (Helix). |
| `js/alerta.js` | Dibujo del cartel, animaciones y cola. |

## Probar sin directo

Abre `prueba.html` con doble clic en el navegador. Usa los atajos o el formulario para lanzar carteles.
Para ver avatares reales en las pruebas, abre `prueba.html#client_id=…&token=…` y escribe el login de Twitch del usuario.

## Puesta en marcha

### 1. Crear la aplicación en Twitch (una sola vez)

1. Entra en <https://dev.twitch.tv/console/apps> con cualquier cuenta y pulsa **Registrar tu aplicación**.
2. Nombre: el que quieras (por ejemplo, `Alerta Se Busca Lapoblet`).
3. URL de redirección OAuth: `http://localhost:3000/configurar.html`
4. Categoría: *Broadcaster Suite*. Tipo de cliente: *Público*.
5. Copia el **Client ID**. No hace falta ningún secreto.

### 2. Obtener el token (cuenta de Lapoblet)

El token debe ser **de la cuenta del canal**: Twitch solo envía las suscripciones al propio dueño del canal.

1. En una terminal, dentro de la carpeta `alerta-se-busca`, ejecuta:
   ```
   python -m http.server 3000
   ```
   (o `npx serve -l 3000`). Solo hace falta para este paso.
2. Abre <http://localhost:3000/configurar.html>, pega el Client ID y pulsa **Conectar con Twitch**.
3. Inicia sesión como **Lapoblet** y acepta el permiso `channel:read:subscriptions`.
4. Al volver verás «Token válido para Lapoblet». Cierra la terminal.

¿Sin Python ni Node? Abre `configurar.html` con doble clic y pega a mano un token de usuario con el permiso `channel:read:subscriptions`.

### 3. Añadirla a OBS

1. En `configurar.html`, escribe la carpeta de tu PC donde está `index.html` y copia la **URL para OBS**. Tendrá esta forma:
   ```
   file:///C:/ruta/alerta-se-busca/index.html#canal=lapoblet&client_id=XXXX&token=YYYY
   ```
2. En OBS: **Fuentes → + → Navegador**. **No** marques «Archivo local»; pega la URL en el campo URL.
3. Ancho `1920`, alto `1080`. Activa «Actualizar el navegador cuando la escena se active» si quieres.
4. El fondo es transparente; coloca la fuente encima de la escena.

La configuración (Client ID y token) vive solo en esa URL de OBS: no está en el código ni en el repositorio. **No la enseñes en pantalla ni la compartas.**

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
- **«Token no válido o caducado»:** repite el paso 2 y actualiza la URL en OBS. Los tokens de este tipo caducan pasado un tiempo.
- **«El token es de X, pero el canal es Y»:** el token se generó con otra cuenta; repítelo iniciando sesión como Lapoblet.
- **Fuentes tipográficas distintas:** la alerta usa Google Fonts (Rye y Special Elite); OBS necesita conexión a internet.
