/* =====================================================================
   Día 2 — Mini jardín
   Escena contemplativa: una flor brota (tallo → hojas → pétalos → foto)
   y aparece un mensaje. El botón "Regar 💧" repite la animación.
   Opciones (config.js → gifts[2]): imagen, mensaje, petalos, colorPetalo
   ===================================================================== */

Advent.registerGift(2, {
  render(container, ctx) {
    const { el, imagen, confettiFrom } = ctx.ui;
    const cfg = Object.assign({
      imagen: "assets/img/dia-02.jpg",
      mensaje: "🌱",
      petalos: 8,
      colorPetalo: "#ff9db5"
    }, ctx.config);

    const timers = [];

    // Pétalos repartidos en círculo (cada uno con su ángulo en --ang)
    const petalos = el("div", { class: "petalos" });
    for (let i = 0; i < cfg.petalos; i++) {
      petalos.append(el("span", {
        class: "petalo",
        style: { "--ang": (360 / cfg.petalos) * i + "deg", "--retraso": 1.5 + i * 0.08 + "s" }
      }));
    }

    const centro = el("div", { class: "flor-centro" }, imagen(cfg.imagen, "Foto del día 2", "💛"));

    const pasto = el("div", { class: "pasto" });
    for (let i = 0; i < 26; i++) {
      pasto.append(el("i", { style: { left: (i / 26) * 100 + Math.random() * 2 + "%", height: 12 + Math.random() * 16 + "px", animationDelay: Math.random() * 2 + "s" } }));
    }

    const gotas = el("div", { class: "gotas", "aria-hidden": "true" });
    const mariposa = el("div", { class: "mariposa", "aria-hidden": "true" }, "🦋");

    const escena = el("div", { class: "jardin brota", style: { "--petalo": cfg.colorPetalo }, role: "img", "aria-label": "Una flor brotando en un pequeño jardín" },
      el("div", { class: "sol" }),
      el("div", { class: "nube n1" }),
      el("div", { class: "nube n2" }),
      mariposa,
      el("div", { class: "flor" },
        el("div", { class: "tallo" }),
        el("div", { class: "hoja izq" }),
        el("div", { class: "hoja der" }),
        el("div", { class: "cabeza" }, petalos, centro)
      ),
      el("div", { class: "tierra" }, pasto),
      gotas
    );

    const mensaje = el("p", { class: "texto-regalo jardin-mensaje" }, cfg.mensaje);
    const regar = el("button", { class: "btn btn-regar", type: "button", "aria-label": "Regar la flor" }, "Regar 💧");

    container.append(escena, mensaje, regar);

    // Al terminar de brotar, un poco de confeti la primera vez
    timers.push(setTimeout(() => {
      if (!ctx.data.get()?.visto) {
        confettiFrom(centro, 40);
        ctx.data.set({ visto: true });
      }
    }, 2700));

    regar.addEventListener("click", () => {
      regar.disabled = true;
      // Gotas cayendo
      gotas.innerHTML = "";
      for (let i = 0; i < 14; i++) {
        gotas.append(el("i", { style: { left: 38 + Math.random() * 24 + "%", animationDelay: Math.random() * 0.6 + "s" } }));
      }
      // Reinicia la animación de la flor
      timers.push(setTimeout(() => {
        escena.classList.remove("brota");
        mensaje.classList.remove("ver");
        void escena.offsetWidth; // fuerza al navegador a "olvidar" la animación
        escena.classList.add("brota");
        mensaje.classList.add("ver");
      }, 700));
      timers.push(setTimeout(() => (regar.disabled = false), 3600));
    });

    mensaje.classList.add("ver");

    return () => timers.forEach(clearTimeout);
  }
});
