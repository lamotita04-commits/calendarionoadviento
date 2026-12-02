# PROMPT v2 — Calendario de No Adviento (GitHub Pages)

> Versión mejorada del prompt original. Al final está la lista de cambios y por qué.

## 0. Contexto
Web personal llamada **"Calendario de No Adviento"**: cada día del 1 al 31 de diciembre
se abre un regalo digital distinto (juegos, imágenes, textos, audios, videos). Sigue las
reglas de un calendario de adviento: **solo se abre el día que toca y los anteriores**.
Si alguien intenta abrir un día futuro (con el botón con candado o escribiendo la URL),
se muestra una **pantalla de bloqueo con un video** (o un mensaje animado si no hay
video) y el regalo **no se carga**.
El 1 de enero el hub se transforma y aparece el botón **"Especial"**.
Nada de dinero: todo es digital.

Hosting: GitHub Pages, repo público, sin backend ni base de datos.

## 1. Stack
- HTML + CSS + JavaScript vanilla. Sin frameworks, sin build, sin dependencias.
- **Scripts clásicos (`<script src>`), no módulos ES**: los módulos ES no funcionan al
  abrir `index.html` con doble clic (`file://`), y el prompt pide que funcione así.
- Los regalos se cargan bajo demanda inyectando `<script>` y se registran con
  `Advent.registerGift(n, { render(container, ctx) { …; return cleanup } })`.
- Un namespace global `window.Advent` (State, Audio, Background, UI, Views, Router).
- Compatible con GitHub Pages: rutas relativas, `.nojekyll`, nombres en minúsculas.

## 2. Fechas y zona horaria
- Todo en `config.js`: `startDate`, `lastDayDate`, `specialDate`, `timeZone`.
- La fecha se calcula en la zona **`America/Lima`** con `Intl.DateTimeFormat`, no en UTC
  ni dependiendo de la zona del celular.
- **Hora del servidor**: en GitHub Pages se lee la cabecera `Date` de una petición
  `HEAD` a la propia página (mismo origen, sin APIs externas). Así no basta con
  adelantar el reloj del teléfono. Si falla, se usa el reloj local.
- **Modo prueba**: `?fecha=AAAA-MM-DD` simula cualquier día, pero **solo en local**
  (`file://` o `localhost`). En GitHub Pages se ignora.
- Fases: `antes` (cuenta regresiva) → `activo` (días 1..hoy) → `especial` (todo abierto
  como recuerdo, sin rasca, con botón Especial).
- Si la página queda abierta y pasa la medianoche, se actualiza sola.

## 3. Rutas (SPA con router por hash)
| Ruta | Vista |
|---|---|
| `#/` | Hub (o cuenta regresiva antes del día 1) |
| `#/rango/1`, `/11`, `/21`, `/31` | Días del rango |
| `#/dia/:n` | Regalo del día n **o pantalla de bloqueo** si no toca |
| `#/rasca` | Rasca y gana |
| `#/especial` | Regalo final (bloqueo si aún no es 1 de enero) |
| otra | 404 amigable |

El router: llama al `cleanup()` de la vista anterior, quita el silencio forzado del
audio, hace fundido de 220 ms y usa un **token de navegación** para descartar cargas
que terminan tarde (evita doble apertura y regalos montados en la vista equivocada).

## 4. Archivos
```
index.html  .nojekyll  PROMPT.md  README.md
css/  base.css (tema, fondo, overlay, botones)  hub.css  gift.css  scratch.css
js/   config.js  ui.js  state.js  audio.js  background.js
      views.js (hub, rango, día, bloqueo, especial, cuenta regresiva, 404)
      scratch.js  router.js  app.js (arranque)
js/gifts/  dia-01.js  dia-02.js  especial.js  _plantilla.js
assets/img  assets/audio  assets/video   (cada una con README.md)
```

## 5. Config
Todo lo editable vive en `config.js`: textos, fechas, zona horaria, hash de la clave,
WhatsApp, pantalla de bloqueo (video local o id de YouTube + mensajes), rangos, listas
de audio, 10 capas del fondo, rasca y gana y regalos.

Tipos de regalo:
- `module` → archivo JS propio (`file`), para juegos o escenas.
- `texto`, `imagen`, `youtube`, `video`, `audio` → **sin programar**, solo config.
- Comunes: `title`, `mute` (calla la música), `audio` (lista propia del día).
- Un día sin entrada muestra "Este regalo todavía se está envolviendo".

**Regla**: añadir un día = una entrada en `config.js` (+ `js/gifts/dia-XX.js` si es módulo).

## 6. Fondo persistente (10 capas)
Un `#background` fijo con 10 capas que se encienden por `fromDay` con fundido de 800 ms:
cielo, luna, colinas, estrellas (+ estrella fugaz), pinos, nieve 1, luces, nieve 2,
cabaña con humo, aurora final. Nunca se recarga al navegar. En modo especial el cielo
pasa a amanecer violeta/naranja. Respeta `prefers-reduced-motion`.

## 7. Audio
- Un único `<audio id="bgm" loop>`. `AudioManager`: `playList`, `next`, `stop`,
  `setMute` (usuario, se guarda) y `setForcedMute` (regalo/video; se quita al salir).
- Si un archivo no existe, se marca como fallido y se prueba otro; nunca rompe la página.
- Overlay inicial "Toca para entrar 🎄": ese clic desbloquea el audio.
- Regalos `youtube`, `video` y `audio` silencian la música automáticamente.

## 7b. Pantalla de bloqueo
- Video local (`bloqueo.video`) o YouTube (`bloqueo.youtubeId`) con autoplay; si el
  navegador lo bloquea con sonido, se reproduce en silencio.
- Si el video no existe, se ve una mano ✋ y un candado animados.
- Mensaje al azar de `bloqueo.mensajes` + "El día N se abre en X días".

## 8. Estado y login
- `localStorage["advent.state.v1"]`: `openedDays`, `scratchByDate`, `giftData`,
  `lastVisit`, `unlocked`, `muted`. Si no hay localStorage → memoria + aviso.
- Clave: se guarda **solo su hash** (`passwordHash`, cyrb53) y se genera con
  `Advent.hash("clave")` en la consola. No distingue mayúsculas. `""` = sin clave.
- Ayudas de consola: `Advent.hash()`, `Advent.reset()`.
- **Honestidad**: no es seguridad real. El repo es público y el código de cada regalo
  se puede leer. La única protección real es **subir cada regalo el día que toca**.

## 9. Hub
Título con brillo animado, subtítulo, "Hoy toca el día N de 31", barra de progreso,
4 rangos con estado (🔒 bloqueado / ✨ nuevo / ✔ visto + "x/10 abiertos"), Rasca y Gana
(solo en diciembre) y Especial (desde el 1 de enero).

## 10. Rasca y gana
6 bolitas con canvas, una partida por día. Los símbolos se deciden y **se guardan al
primer rascado**: recargar no da otra oportunidad ni cambia el resultado. Se destapa
cada bolita al 50 % rascado. 6 iguales → "¡Pide un deseo!" + confeti; 5 iguales →
"¡Pide tu premio por WhatsApp!" con botón `wa.me` si hay número; otro → mensaje estilo
consola "casi… mañana otra". Táctil sin scroll (`touch-action:none` + `preventDefault`)
y accesible con teclado.

## 11. Regalos definidos
- **Día 1 — El botón que huye**: se mueve al *intentar* pulsarlo (`pointerdown`, no hover),
  siempre dentro del área, con burbujas burlonas. Tras 5 movimientos se rinde
  ("Vale, me rindo 🏳️ ábreme"); al pulsarlo aparece imagen + mensaje + "Regalo obtenido ✔".
  Queda guardado.
- **Día 2 — Mini jardín**: cielo con sol y nubes, pasto que se mece, flor que brota
  (tallo → hojas → 8 pétalos → foto en el centro), mariposa, mensaje y botón "Regar 💧".
- **Especial**: fuegos artificiales en canvas (tocar lanza más) + carta final.
- Primera apertura de cualquier día: animación de caja de regalo que se abre + confeti.

## 12. UI / UX
Móvil primero, botones ≥ 48 px, tarjetas con cristal esmerilado, variables CSS de tema,
fundidos entre vistas, botón "Volver" en cada vista, mute flotante, foco visible,
`aria-label`, imágenes con respaldo (emoji) si falta el archivo.

## 13. Bugs prevenidos
Autoplay (overlay) · zona horaria (Intl + Lima) · reloj adelantado (hora del servidor) ·
doble tap (flag + token del router) · sin localStorage (memoria + aviso) · scroll al
rascar · audio solapado (un solo `<audio>`) · rutas en Pages (relativas + `.nojekyll`) ·
recarga para repetir el rasca (resultado guardado) · último clic del día 1 abría el
regalo sin querer (pausa antes de rendirse) · clave en texto plano (hash) · archivos
que faltan (respaldo en imágenes, audio y video).

---

## Cambios respecto al prompt original y por qué
1. **Título** "Calendario de No Adviento" y **pantalla de bloqueo con video** para días futuros (pedido nuevo).
2. **Módulos ES → scripts clásicos.** Con `export render()` el sitio no abre con doble clic (`file://` bloquea módulos). Se mantiene la idea de "un archivo por día".
3. **Hora del servidor.** Con solo el reloj del navegador, adelantar la fecha del celular abría todo.
4. **Zona horaria explícita** (`America/Lima`) en vez de "la fecha del navegador".
5. **`?fecha=` solo en local**, para probar cualquier día sin hacer trampa posible en producción.
6. **Rasca guarda el resultado** desde el primer rascado (antes, recargar daba otra tirada).
7. **Clave como hash**, sin crypto-js.
8. **Tipos de regalo sin código** (`texto`, `imagen`, `youtube`, `video`, `audio`).
9. Nuevos archivos `views.js` y `app.js` para no mezclar responsabilidades en `router.js`.
10. **Aviso honesto**: en un repo público todo es legible; sube cada regalo en su día.


---

## v3 (01/12/2026) — Días 1 a 10 y menú
Decisiones de Franck sobre el prompt «Calendario interactivo de amistad» (se adoptó solo en parte):
- Se mantienen los botones de la base. Se añade **Caja fuerte** (por ahora solo visual) y el botón
  **día / tarde / noche** para el fondo.
- Sin corazones ni estética romántica. Descargas solo en PNG (canvas).
- Días: 1 botón que huye · 2 botella + vale · 3 cajita de 20 frases · 4 adivina + video · 5 bingo ·
  6 tragamonedas · 7 ruleta · 8 certificado (foto) · 9 tres vales · 10 jardín de letras.
- Pistas = mensajes premio, una sola vez. Una revela que la caja fuerte es para el cumpleaños (14 de enero).
- Ruleta: 10 casillas, 2 premios (4 casillas), 3 giros, premio asegurado en el tercero si no ganó.
- Tragamonedas: siempre cumplido; triple real → pista + fondo de pantalla; triple garantizado en la jugada 10.
- Llaves de la caja fuerte: etapa futura.
