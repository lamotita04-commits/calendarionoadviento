/* =====================================================================
   Especial — el regalo del 1 de enero.
   Fuegos artificiales en canvas + carta final. Tocar la pantalla lanza
   más cohetes. Opciones (config.js → gifts.especial): imagen, mensaje
   ===================================================================== */

Advent.registerGift("especial", {
  render(container, ctx) {
    const { el, imagen } = ctx.ui;
    const cfg = Object.assign({ imagen: "assets/img/especial.jpg", mensaje: "Feliz año 🎆" }, ctx.config);

    const canvas = el("canvas", { class: "fuegos", "aria-hidden": "true" });
    const carta = el("div", { class: "tarjeta especial-carta aparecer" },
      imagen(cfg.imagen, "Regalo especial", "🎆", "img-regalo"),
      el("p", { class: "texto-regalo" }, cfg.mensaje),
      el("p", { class: "sello" }, "Toca la pantalla para más fuegos ✨")
    );
    const zona = el("div", { class: "especial-zona" }, canvas, carta);
    container.append(zona);

    const c = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particulas = [];
    let animacion = null;
    let auto = null;

    function ajustar() {
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    }

    function explotar(x, y) {
      const hue = Math.random() * 360;
      const n = 60 + Math.floor(Math.random() * 40);
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n;
        const vel = (1.5 + Math.random() * 3.5) * dpr;
        particulas.push({
          x, y,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel,
          vida: 1,
          color: `hsl(${hue + Math.random() * 40}, 100%, ${60 + Math.random() * 20}%)`
        });
      }
    }

    function cuadro() {
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = "rgba(0,0,0,.18)";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = "lighter";
      for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045 * dpr; // gravedad
        p.vx *= 0.985;
        p.vida -= 0.012;
        if (p.vida <= 0) { particulas.splice(i, 1); continue; }
        c.globalAlpha = p.vida;
        c.fillStyle = p.color;
        c.beginPath();
        c.arc(p.x, p.y, 2.2 * dpr, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
      animacion = requestAnimationFrame(cuadro);
    }

    const alTocar = (e) => {
      const r = canvas.getBoundingClientRect();
      explotar((e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr);
    };

    ajustar();
    window.addEventListener("resize", ajustar);
    zona.addEventListener("pointerdown", alTocar);

    if (!ctx.ui.reducedMotion()) {
      cuadro();
      const lanzar = () => explotar(canvas.width * (0.15 + Math.random() * 0.7), canvas.height * (0.1 + Math.random() * 0.35));
      lanzar();
      auto = setInterval(lanzar, 1100);
    }

    return () => {
      cancelAnimationFrame(animacion);
      clearInterval(auto);
      window.removeEventListener("resize", ajustar);
    };
  }
});
