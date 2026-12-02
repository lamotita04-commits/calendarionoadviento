/* =====================================================================
   app.js — Arranque. Se carga el último.
   ===================================================================== */

(async function () {
  const { State, UI, Audio, Background, Router } = Advent;

  State.load();
  document.title = CONFIG.titulo;
  Background.init();
  Background.initTema();
  Background.update(State.backgroundDay(), State.phase()); // con el reloj local, de momento

  // Mientras se muestra "Toca para entrar", se consulta la hora del servidor
  const sincronizando = State.syncTime();
  Audio.init();
  await Promise.all([UI.entrada(), sincronizando]);
  Audio.unlock();

  Background.update(State.backgroundDay(), State.phase());

  if (!State.isPersistent()) UI.toast("Estás en modo incógnito: tu progreso no se guardará 🙈", 5000);
  if (State.timeSource === "simulada") UI.toast("🧪 Fecha simulada: " + State.todayLocalISO(), 4000);

  Router.start();
  State.touchVisit();

  // Si la página queda abierta y cambia el día (medianoche), se actualiza sola
  let diaVisto = State.todayLocalISO();
  setInterval(() => {
    const hoy = State.todayLocalISO();
    if (hoy === diaVisto) return;
    diaVisto = hoy;
    Background.update(State.backgroundDay(), State.phase());
    const ruta = Router.current();
    // No interrumpimos un regalo abierto; el resto de vistas se repinta
    if (!ruta.startsWith("/dia/") && ruta !== "/especial") Router.refresh();
    UI.toast("🌙 Pasó la medianoche: ¡hay algo nuevo!");
  }, 30000);
})();
