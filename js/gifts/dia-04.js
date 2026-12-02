/* =====================================================================
   Día 4 — Adivina, adivinador (+ video de premio)
   - 5 preguntas con opciones. Si falla, puede volver a intentar (nunca
     se queda bloqueada). Cada pregunta tiene una pista opcional.
   - Al terminar se desbloquea el video (mp4 local o YouTube no listado).
   - Si ya terminó antes, va directo al video (y puede volver a jugar).
   Preguntas: config.js → gifts[4].preguntas
   ===================================================================== */

Advent.registerGift(4, {
  render(container, ctx) {
    const { el, confettiFrom } = ctx.ui;
    const cfg = ctx.config;
    const preguntas = cfg.preguntas || [];
    const timers = [];
    let video = null;

    function jugar() {
      container.innerHTML = "";
      let i = 0;

      const puntos = el("div", { class: "d04-puntos", "aria-hidden": "true" },
        preguntas.map(() => el("i")));
      const num = el("p", { class: "d04-num" });
      const enunciado = el("h3", { class: "d04-pregunta" });
      const opciones = el("div", { class: "d04-opciones" });
      const pistaTxt = el("p", { class: "d04-pista", hidden: true });
      const btnPista = el("button", { class: "btn d04-btn-pista", type: "button" }, "💡 Pista");
      const feedback = el("p", { class: "d04-feedback", "aria-live": "polite" });
      const tarjeta = el("div", { class: "tarjeta d04-tarjeta" }, num, enunciado, opciones, feedback, btnPista, pistaTxt);

      container.append(el("p", { class: "d04-intro" }, cfg.intro), puntos, tarjeta);

      btnPista.addEventListener("click", () => {
        pistaTxt.hidden = false;
        btnPista.hidden = true;
      });

      function pintar() {
        const p = preguntas[i];
        num.textContent = `Pregunta ${i + 1} de ${preguntas.length}`;
        enunciado.textContent = p.pregunta;
        pistaTxt.textContent = "💡 " + (p.pista || "Esta no tiene pista. Confía en ti 😌");
        pistaTxt.hidden = true;
        btnPista.hidden = false;
        feedback.textContent = "";
        opciones.innerHTML = "";
        tarjeta.classList.remove("aparecer");
        void tarjeta.offsetWidth;
        tarjeta.classList.add("aparecer");
        p.opciones.forEach((texto, k) => {
          const b = el("button", { class: "d04-opcion", type: "button" }, texto);
          b.addEventListener("click", () => responder(b, k));
          opciones.append(b);
        });
        [...puntos.children].forEach((d, k) => d.className = k < i ? "ok" : k === i ? "actual" : "");
      }

      const fallos = ["Nop 🙃 Intenta otra.", "Casi… (mentira, nada que ver). Otra vez.", "Uy. Respira y prueba de nuevo.", "Esa no es, pero igual eres crack 😂"];

      function responder(boton, k) {
        const p = preguntas[i];
        if (k !== p.correcta) {
          boton.classList.add("mal");
          boton.disabled = true;
          feedback.textContent = fallos[Math.floor(Math.random() * fallos.length)];
          return;
        }
        boton.classList.add("bien");
        opciones.querySelectorAll("button").forEach((b) => (b.disabled = true));
        feedback.textContent = "¡Esa es! ✔";
        confettiFrom(boton, 30);
        timers.push(setTimeout(() => {
          i++;
          if (i < preguntas.length) pintar();
          else terminar();
        }, 900));
      }

      pintar();
    }

    function terminar() {
      ctx.data.set({ completado: true });
      mostrarVideo(true);
    }

    function mostrarVideo(nuevo) {
      container.innerHTML = "";
      const caja = el("div", { class: "video-caja d04-video" });
      if (cfg.youtubeId) {
        caja.append(el("iframe", {
          src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cfg.youtubeId)}?rel=0&playsinline=1`,
          title: "Video del día 4",
          allow: "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture",
          allowfullscreen: true
        }));
        ctx.audio.setForcedMute(true); // con YouTube no sabemos cuándo da play: se calla la música
      } else {
        video = el("video", { src: cfg.video, controls: true, playsinline: true, preload: "metadata" });
        // La música de fondo se calla mientras el video suena
        video.addEventListener("play", () => ctx.audio.setForcedMute(true));
        video.addEventListener("pause", () => ctx.audio.setForcedMute(false));
        video.addEventListener("ended", () => ctx.audio.setForcedMute(false));
        video.addEventListener("error", () => {
          caja.replaceWith(el("div", { class: "tarjeta d04-sin-video" },
            el("div", { class: "emoji-grande", "aria-hidden": "true" }, "🎬"),
            el("p", {}, "El video está en camino… Franck lo está terminando 👀")));
        }, { once: true });
        caja.append(video);
      }
      const titulo = el("h3", { class: "d04-final" }, cfg.final);
      const otraVez = el("button", { class: "btn d04-otra", type: "button" }, "Jugar otra vez 🔁");
      otraVez.addEventListener("click", () => { if (video) video.pause(); ctx.audio.setForcedMute(false); jugar(); });
      container.append(titulo, caja, otraVez);
      if (nuevo) confettiFrom(titulo, 90);
    }

    if (ctx.data.get()?.completado) mostrarVideo(false);
    else jugar();

    return () => {
      timers.forEach(clearTimeout);
      if (video) video.pause();
    };
  }
});
