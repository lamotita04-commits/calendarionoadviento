/* =====================================================================
   audio.js — AudioManager global.
   Usa UN SOLO <audio id="bgm"> para toda la página, así nunca se
   solapan dos canciones.

   Dos tipos de silencio:
     - silencio del usuario (botón 🔊/🔇): se guarda en localStorage
     - silencio forzado: lo pide un regalo (mute: true) o un video;
       el router lo quita al cambiar de vista
   ===================================================================== */

window.Advent = window.Advent || {};

(function () {
  const A = {};
  let el = null;           // el <audio>
  let boton = null;        // botón flotante de mute
  let listaActual = null;  // nombre de la lista sonando
  let pistas = [];         // archivos de la lista actual
  let respaldo = null;     // lista que suena si ninguna pista de la actual existe
  let desbloqueado = false;
  let silencioUsuario = false;
  let silencioForzado = false;
  const fallidos = new Set(); // archivos que no existen, para no reintentarlos

  A.init = function () {
    el = document.getElementById("bgm");
    boton = document.getElementById("btn-mute");
    el.volume = window.CONFIG.volumen ?? 0.6;
    silencioUsuario = Advent.State.get().muted;

    // Si un archivo no existe, se marca y se intenta otro de la lista.
    el.addEventListener("error", () => {
      const src = el.dataset.src;
      if (!src || fallidos.has(src)) return;
      fallidos.add(src);
      console.warn("[audio] No se encontró", src, "(pon el archivo en assets/audio/)");
      elegirPista();
    });

    boton.addEventListener("click", () => A.setMute(!silencioUsuario));

    // Precarga ligera solo de la música del hub
    (window.CONFIG.audios.hub || []).forEach((src) => {
      const l = document.createElement("link");
      l.rel = "prefetch";
      l.href = src;
      document.head.append(l);
    });

    aplicar();
  };

  function aplicar() {
    if (!el) return;
    const mudo = silencioUsuario || silencioForzado;
    el.muted = mudo;
    if (mudo) el.pause();
    else intentarTocar();
    if (boton) {
      boton.textContent = silencioUsuario ? "🔇" : "🔊";
      boton.setAttribute("aria-pressed", String(silencioUsuario));
      boton.setAttribute("aria-label", silencioUsuario ? "Activar música" : "Silenciar música");
      boton.classList.toggle("forzado", silencioForzado && !silencioUsuario);
    }
  }

  function intentarTocar() {
    if (!desbloqueado || !el.src || silencioUsuario || silencioForzado) return;
    const p = el.play();
    if (p && p.catch) p.catch(() => {}); // el navegador puede negarse; no pasa nada
  }

  function elegirPista() {
    const disponibles = pistas.filter((s) => !fallidos.has(s));
    // Ningún archivo de esta lista existe → se usa la lista de respaldo
    if (!disponibles.length && respaldo) {
      listaActual = respaldo;
      pistas = window.CONFIG.audios[respaldo] || [];
      respaldo = null;
      return elegirPista();
    }
    if (!disponibles.length) {
      el.pause();
      el.removeAttribute("src");
      delete el.dataset.src;
      return;
    }
    let src = disponibles[Math.floor(Math.random() * disponibles.length)];
    if (disponibles.length > 1 && src === el.dataset.src) {
      src = disponibles.find((s) => s !== el.dataset.src);
    }
    el.dataset.src = src;
    el.preload = listaActual === "hub" ? "auto" : "none";
    el.src = src;
    intentarTocar();
  }

  /* Llamar tras el primer clic del usuario (overlay "Toca para entrar") */
  A.unlock = function () {
    desbloqueado = true;
    intentarTocar();
  };

  /* Reproduce una pista al azar de la lista "nombre".
     "personalizada": array propio (p. ej. la música de un día).
     "listaRespaldo": nombre de la lista que suena si esos archivos no existen. */
  A.playList = function (nombre, personalizada, listaRespaldo) {
    const nueva = personalizada || window.CONFIG.audios[nombre] || [];
    // Si ya suena esa misma lista (o su respaldo), no la reiniciamos
    if ((nombre === listaActual || (listaRespaldo && listaRespaldo === listaActual && nueva.every((s) => fallidos.has(s)))) && el.dataset.src) {
      intentarTocar();
      return;
    }
    listaActual = nombre;
    pistas = nueva;
    respaldo = listaRespaldo || null;
    elegirPista();
  };

  A.next = () => elegirPista();

  A.stop = function () {
    el.pause();
    el.removeAttribute("src");
    delete el.dataset.src;
    listaActual = null;
  };

  /* Silencio del usuario (botón flotante) */
  A.setMute = function (v) {
    silencioUsuario = !!v;
    Advent.State.setMuted(silencioUsuario);
    aplicar();
  };

  /* Silencio pedido por un regalo o un video. El router lo pone en false
     al cambiar de vista, así la música se reanuda sola al salir. */
  A.setForcedMute = function (v) {
    if (silencioForzado === !!v) return;
    silencioForzado = !!v;
    aplicar();
  };

  A.isMuted = () => silencioUsuario || silencioForzado;

  Advent.Audio = A;
})();
