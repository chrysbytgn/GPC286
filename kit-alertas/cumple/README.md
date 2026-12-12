# Alerta de cumpleaños · Alertas Temáticas

Cuando alguien que **cumple años hoy** escribe en el chat de Twitch, aparece en OBS una felicitación **con el estilo del tema elegido** (Oeste, espacio, piratas…), su foto de perfil, banderines, confeti, tarta con velas y una cinta de «¡FELIZ CUMPLEAÑOS!».

Forma parte de Alertas Temáticas: se instala con todo lo demás y se ajusta en la pestaña **🎂 Cumpleaños** del panel.

- **Una sola felicitación por persona y día**, aunque escriba muchas veces o reinicies OBS.
- **Cuándo sale:** con su primer mensaje del día (recomendado) o solo cuando saluda («hola», «buenas», «holiii»…). Opcional: también al entrar en el chat.
- **Edad:** si el Excel tiene el año de nacimiento, el cartel la dice (por ejemplo «Acusado de cumplir 31 años» en el Oeste). Si no, una frase sin edad.
- **Cada persona se puede apuntar sola** escribiendo en el chat `!cumple 15/03` (y quitarse con `!cumple borrar`). Solo se guarda el día y el mes, nunca el año. Se puede apagar en el panel.
- **Los nacidos el 29 de febrero** se felicitan el 28 en los años no bisiestos.
- **No necesita contraseñas ni permisos de Twitch:** lee el chat como un espectador invitado.

## Instalación (10 minutos, solo la primera vez)

1. Viene dentro de la carpeta de Alertas Temáticas (subcarpeta `cumple`). Si usaste el instalador, ya está en tu PC.
2. Haz **doble clic en `panel.html`**. Se abre en tu navegador con dos direcciones y un botón **Copiar** en cada una.
3. **La alerta:** en OBS, en la escena donde quieras verla: **+** → **Navegador** → nombre «Cumpleaños» → Aceptar. Desmarca «Archivo local», pega la **primera** dirección en **URL**, pon **Ancho 1920** y **Alto 1080**, y Aceptar.
4. **El panel:** en OBS, menú **Docks** (en versiones antiguas, **Ver → Paneles**) → **Paneles de navegador personalizados…**. Nombre «Cumpleaños», pega la **segunda** dirección en URL y pulsa **Aplicar**. El panel aparece dentro de OBS.
5. En el panel de OBS, **carga el Excel** (paso 1 del panel) y pulsa **Probar en OBS**.

> Importante: el Excel se carga **desde el panel que está dentro de OBS**, no desde el navegador. Así la alerta y el panel comparten la lista.

## El Excel de cumpleaños

Solo hacen falta **dos columnas**: el usuario de Twitch y la fecha. El orden, los títulos y las columnas de más dan igual.

| Usuario de Twitch | Fecha de cumpleaños |
| --- | --- |
| mi_canal | 12/12/1995 |
| ana_gamer | 15/03 |
| pepe_streams | 7 de julio |

- Fechas válidas: `15/03`, `15/03/1995`, `15-3-95`, `1995-03-15`, `15 de marzo`, `15 mar 1995` o una fecha normal de Excel.
- El usuario puede llevar `@`, mayúsculas o ser el enlace `twitch.tv/usuario`.
- Archivos: `.xlsx`, `.xls`, `.ods` o `.csv`. Si el Excel tiene varias hojas, se usa la que tiene cumpleaños.
- Si alguna fila no se entiende, el panel dice cuál y por qué; las demás funcionan igual.
- ¿No se puede elegir el archivo? Selecciona las dos columnas en Excel, **Ctrl+C**, y pégalas en «Cópialo y pégalo».
- Plantillas: `plantilla-cumpleanos.xlsx` y `plantilla-cumpleanos.csv`.

**Si el Excel cambia**, vuelve a cargarlo. También se pueden añadir o quitar personas a mano en «Ver la lista completa».

## Qué se puede cambiar en el panel

| Apartado | Qué ajusta |
| --- | --- |
| 1 · Lista | Cargar el Excel, ver quién cumple hoy, probar con una persona, añadir o quitar. |
| 2 · Cuándo sale | Canal, primer mensaje o solo saludos, palabras de saludo, al entrar, autoinscripción con `!cumple`. |
| 3 · Textos | Título, subtítulo, cinta, frase con y sin edad, recompensa y pie. Vacíos = los del tema. Admiten `{usuario}`, `{edad}` y `{canal}`. |
| 4 · Aspecto | Tamaño, posición, segundos en pantalla y sonido. |
| 5 · Felicitados hoy | Quién ha salido hoy y botón para permitir que salga otra vez. |
| Opcional | Pegar la dirección de la alerta «Alertas Temáticas» para usar la foto oficial de Twitch. |

La vista previa de la derecha cambia al momento con cada ajuste.

## Problemas frecuentes

- **«No encuentro la alerta en OBS»:** la fuente «Cumpleaños» tiene que estar en la escena actual y el panel abierto dentro de OBS (paso 4).
- **No sale la foto:** se busca sola en servicios públicos; si alguno falla, sale una silueta. Para usar la foto oficial, pega la dirección de la alerta «Alertas Temáticas» en el apartado opcional.
- **Ver el estado de la conexión:** añade `?depurar=1` al final de la dirección de la alerta.
- **Letras distintas:** las letras de cada tema vienen de Google Fonts, así que OBS necesita internet.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La alerta (fuente de navegador de OBS). |
| `panel.html` | Panel de ajustes (dock de OBS). |
| `plantilla-cumpleanos.*` | Plantillas de la lista. |
| `js/cumpleanos.js` | Fechas, columnas, saludos (con pruebas en `cumpleanos_test.js`). |
| `js/chat.js` | Lectura del chat de Twitch como invitado. |
| `js/ajustes.js` | Ajustes y lista guardados dentro de OBS. |
| `vendor/xlsx.core.min.js` | Lector de Excel (SheetJS, licencia Apache 2.0). |
