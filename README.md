# 🎄 Calendario de No Adviento

Un regalo digital por día del 1 al 31 de diciembre y un regalo **Especial** el 1 de enero.
HTML + CSS + JS puro: sin frameworks, sin build y sin backend. Pensado para GitHub Pages.

---

## 1. Probarlo en tu computadora

**Opción A: doble clic en `index.html`.** Funciona, pero algunos navegadores limitan cosas en `file://`.

**Opción B (recomendada): un servidor local.** Abre una terminal en la carpeta y ejecuta:

```bash
python -m http.server 8000
```
Luego abre http://localhost:8000. En VS Code también puedes usar la extensión **Live Server**.

### Simular cualquier día (solo en local)
```
http://localhost:8000/?fecha=2026-12-15      → como si fuera el 15 de diciembre
http://localhost:8000/?fecha=2026-11-20      → cuenta regresiva
http://localhost:8000/?fecha=2027-01-01      → modo especial
```
En GitHub Pages `?fecha=` se ignora, así nadie puede hacer trampa con eso.

### Comandos útiles en la consola (F12 → Consola)
```js
Advent.hash("mi-clave")   // genera el hash para poner en passwordHash
Advent.reset()            // borra el progreso guardado y recarga la página
```

La clave de ejemplo es **`noadviento`**. Cámbiala antes de publicar (ver la sección 4).

---

## 2. Publicar en GitHub Pages

1. Crea una cuenta en https://github.com (si no tienes).
2. Pulsa **New repository** → ponle un nombre (p. ej. `no-adviento`) → **Public** → **Create repository**.
3. Sube los archivos (elige una opción):
   - **Desde la web:** en el repo vacío, pulsa *uploading an existing file*, arrastra **el contenido**
     de la carpeta (no la carpeta en sí: `index.html` tiene que quedar en la raíz) → **Commit changes**.
     ⚠️ La web de GitHub a veces no sube archivos que empiezan con punto, como `.nojekyll`. Si
     no aparece, créalo a mano: **Add file → Create new file**, nombre `.nojekyll`, vacío, **Commit**.
   - **Con Git:**
     ```bash
     git init
     git add .
     git commit -m "Calendario de No Adviento"
     git branch -M main
     git remote add origin https://github.com/TU_USUARIO/no-adviento.git
     git push -u origin main
     ```
4. En el repo: **Settings → Pages**.
5. En *Build and deployment* → **Source: Deploy from a branch** → Branch **main**, carpeta **/ (root)** → **Save**.
6. Espera 1–2 minutos y recarga esa página: aparecerá
   `https://TU_USUARIO.github.io/no-adviento/`. Ese es el enlace para compartir.
7. Cada vez que subas cambios (commit/push), la web se actualiza sola en 1–2 minutos.
   Si no ves el cambio, recarga con **Ctrl + F5** (en el celular, abre el enlace en una pestaña nueva).

### Checklist antes de compartir el enlace
- [ ] Cambiaste la clave (`passwordHash`) y la pista.
- [ ] Revisaste las fechas en `js/config.js`.
- [ ] Subiste solo los regalos que ya pueden verse (ver la sección 5).
- [ ] Lo probaste en el celular: entrar, día 1, un día con candado y el rasca y gana.

---

## 3. Añadir un día

**Sin programar** (texto, imagen, video de YouTube, video corto o audio): solo `js/config.js`:
```js
gifts: {
  3: { type: "texto",   title: "Una carta", texto: "Hola…\nSegunda línea" },
  4: { type: "imagen",  title: "Recuerdo",  src: "assets/img/dia-04.jpg", texto: "¿Te acuerdas?" },
  5: { type: "youtube", title: "Míralo",    id: "dQw4w9WgXcQ", texto: "Dale play" },
  6: { type: "audio",   title: "Escucha",   src: "assets/audio/dia-06.mp3" },
}
```
`id` es lo que va después de `v=` en el enlace de YouTube. Sube el video como **No listado**.

**Con un minijuego o escena propia:**
1. Copia `js/gifts/_plantilla.js` → `js/gifts/dia-07.js`.
2. Cambia `registerGift(7, …)` por el número del día.
3. En `config.js`: `7: { type: "module", title: "…", file: "js/gifts/dia-07.js" }`.
4. Si necesitas estilos, añádelos al final de `css/gift.css` con un prefijo propio (`.d07-…`).

---

## 4. Cambiar la clave
1. Abre la página → F12 → Consola → `Advent.hash("nueva-clave")`.
2. Copia el resultado en `passwordHash` de `js/config.js`.
3. Para no pedir clave: `passwordHash: ""`.

> No es seguridad real: el repo es público. Solo frena a curiosos.

---

## 5. Lo que hay que saber (seguridad y trampas)
- **Todo lo que subes a un repo público se puede leer**, incluidos los regalos de días futuros
  (`js/gifts/dia-20.js`, `assets/img/dia-20.jpg`…). La pantalla de bloqueo frena a quien usa la
  web normal, no a quien abre el código.
  👉 **Si quieres sorpresa real, sube cada regalo el día que toca** (o la noche anterior).
- La fecha sale de la **hora del servidor** de GitHub (cabecera `Date`), en la zona `America/Lima`.
  Cambiar la hora del celular no abre días futuros. Si no hay conexión, usa el reloj del teléfono.
- El progreso (días abiertos, rasca y gana) se guarda en el navegador. En otro navegador o en
  modo incógnito se empieza de cero.

---

## 6. Estructura
```
index.html            una sola página (SPA)
.nojekyll             para que GitHub Pages no procese los archivos
css/base.css          tema (colores en :root), fondo de 10 capas, botones, overlay
css/hub.css           hub, rangos, cuadrícula de días, cuenta regresiva
css/gift.css          caja que se abre, bloqueo, día 1, día 2, especial
css/scratch.css       rasca y gana
js/config.js          ← TODO lo editable
js/ui.js              helpers: el(), toast, confeti, overlay de entrada, carga de scripts
js/state.js           fecha (Lima + servidor), progreso, clave, candados
js/audio.js           AudioManager (un solo <audio>)
js/background.js      10 capas del fondo
js/views.js           hub, rango, día, bloqueo, especial, cuenta regresiva
js/scratch.js         rasca y gana
js/router.js          rutas #/…
js/app.js             arranque
js/gifts/             un archivo por regalo
assets/img|audio|video
```

## 7. Problemas comunes
| Síntoma | Causa probable |
|---|---|
| Página en blanco en GitHub | `index.html` no está en la raíz, o Pages no está activado |
| Una imagen sale como emoji | El nombre no coincide. **Mayúsculas importan** (`Dia-01.JPG` ≠ `dia-01.jpg`) |
| No suena música | Falta el mp3 en `assets/audio/`, o el botón 🔊 está en mute |
| "Ups, este regalo no se pudo abrir" | Ruta de `file` mal escrita o error en el JS del día (mira la consola) |
| El celular no muestra el cambio | Caché: abre el enlace en una pestaña nueva o espera unos minutos |
