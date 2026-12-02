/* =====================================================================
   Día 7 — La ruleta
   - 10 casillas: 2 del premio mayor 🌟, 2 del premio menor ⭐ y 6 de
     consuelo (chistes, abrazos psicológicos, etc.).
   - Máximo 3 giros EN TOTAL. Se guardan antes de girar: recargar no
     devuelve giros.
   - Si llega al 3.er giro sin ningún premio, ese giro cae en un premio sí o sí.
   - Un premio ya ganado no vuelve a salir (sus casillas se saltan).
   - El premio mayor entrega un vale (pase dorado) + la pista de la caja fuerte.
   Estado: { usados, resultados[], ganados{mayor,menor}, angulo }
   ===================================================================== */

Advent.registerGift(7, {
  render(container, ctx) {
    const { el, modal, confettiFrom, imagen, descargarCanvas } = ctx.ui;
    const cfg = ctx.config;
    const GIROS = cfg.giros || 3;
    const timers = [];

    // Distribución de las 10 casillas (los premios quedan separados)
    const C = cfg.consuelos;
    const casillas = [
      { tipo: "mayor" }, { tipo: "consuelo", i: 0 }, { tipo: "menor" }, { tipo: "consuelo", i: 1 }, { tipo: "consuelo", i: 2 },
      { tipo: "mayor" }, { tipo: "consuelo", i: 3 }, { tipo: "menor" }, { tipo: "consuelo", i: 4 }, { tipo: "consuelo", i: 5 }
    ];
    const N = casillas.length;
    const ARCO = 360 / N;
    const COLORES = ["#ff7a8a", "#ffcf5c", "#7ad7ff", "#9dff9a", "#d5a6ff", "#ffa96b", "#7af0d0", "#ffd0e0", "#a6b8ff", "#f6e27a"];
    const etiqueta = (c) => c.tipo === "mayor" ? cfg.premioMayor.etiqueta : c.tipo === "menor" ? cfg.premioMenor.etiqueta : C[c.i].etiqueta;

    const st = Object.assign({ usados: 0, resultados: [], ganados: { mayor: false, menor: false }, angulo: 0 }, ctx.data.get());
    const guardar = () => ctx.data.set(st);

    /* ---------- Ruleta (canvas) ---------- */
    const canvas = el("canvas", { class: "d07-canvas", role: "img", "aria-label": "Ruleta de 10 casillas" });
    const rueda = el("div", { class: "d07-rueda" }, canvas, el("div", { class: "d07-centro", "aria-hidden": "true" }, "★"));
    const puntero = el("div", { class: "d07-puntero", "aria-hidden": "true" });
    const zona = el("div", { class: "d07-zona" }, puntero, rueda);
    const boton = el("button", { class: "btn btn-primario d07-girar", type: "button" }, "🎡 Girar");
    const fichas = el("p", { class: "d07-fichas", "aria-live": "polite" });
    const lista = el("div", { class: "d07-lista" });
    container.append(el("p", { class: "d07-intro" }, cfg.intro), zona, boton, fichas, lista);

    function dibujar() {
      const tam = canvas.clientWidth || 300;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(tam * dpr);
      const x = canvas.getContext("2d");
      const r = canvas.width / 2;
      x.translate(r, r);
      casillas.forEach((c, i) => {
        const a0 = ((-90 + i * ARCO) * Math.PI) / 180;
        const a1 = ((-90 + (i + 1) * ARCO) * Math.PI) / 180;
        x.beginPath();
        x.moveTo(0, 0);
        x.arc(0, 0, r - 4 * dpr, a0, a1);
        x.closePath();
        x.fillStyle = COLORES[i % COLORES.length];
        x.fill();
        x.lineWidth = 3 * dpr;
        x.strokeStyle = "rgba(255,255,255,.85)";
        x.stroke();
        // emoji de la casilla
        const am = (a0 + a1) / 2;
        x.save();
        x.rotate(am);
        x.translate(r * 0.68, 0);
        x.rotate(Math.PI / 2);
        x.font = `${Math.round(r * 0.17)}px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`;
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(etiqueta(c), 0, 0);
        x.restore();
      });
      // borde con "focos"
      x.beginPath();
      x.arc(0, 0, r - 2 * dpr, 0, Math.PI * 2);
      x.lineWidth = 6 * dpr;
      x.strokeStyle = "#ffd65c";
      x.stroke();
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        x.beginPath();
        x.arc(Math.cos(a) * (r - 3 * dpr), Math.sin(a) * (r - 3 * dpr), 3.2 * dpr, 0, Math.PI * 2);
        x.fillStyle = k % 2 ? "#fff" : "#ff7a8a";
        x.fill();
      }
    }

    function pintarEstado() {
      const quedan = GIROS - st.usados;
      fichas.textContent = quedan > 0
        ? `Giros: ${"●".repeat(quedan)}${"○".repeat(st.usados)}  (te quedan ${quedan})`
        : cfg.sinGiros;
      boton.disabled = quedan <= 0;
      lista.innerHTML = "";
      st.resultados.forEach((res, k) => {
        const c = casillas[res];
        const b = el("button", { class: "d07-chip " + c.tipo, type: "button" }, `${k + 1}. ${etiqueta(c)} ${titulo(c)}`);
        b.addEventListener("click", () => mostrarPremio(c, false));
        lista.append(b);
      });
    }

    const titulo = (c) => c.tipo === "mayor" ? cfg.premioMayor.titulo : c.tipo === "menor" ? cfg.premioMenor.titulo : C[c.i].titulo;

    /* Elige la casilla ganadora (antes de girar) */
    function elegir() {
      const sinPremio = !st.ganados.mayor && !st.ganados.menor;
      const ultimo = st.usados === GIROS - 1;
      let opciones = casillas.map((c, i) => i).filter((i) => {
        const t = casillas[i].tipo;
        return t === "consuelo" || !st.ganados[t];
      });
      if (ultimo && sinPremio) opciones = opciones.filter((i) => casillas[i].tipo !== "consuelo");
      return opciones[Math.floor(Math.random() * opciones.length)];
    }

    let girando = false;
    async function girar() {
      if (girando || st.usados >= GIROS) return;
      girando = true;
      boton.disabled = true;

      const i = elegir();
      const c = casillas[i];
      st.usados++;
      st.resultados.push(i);
      if (c.tipo !== "consuelo") st.ganados[c.tipo] = true;
      // Ángulo final: la casilla i queda bajo el puntero (arriba)
      const destino = (360 - (i + 0.5) * ARCO + 360) % 360;
      const actual = ((st.angulo % 360) + 360) % 360;
      const ruido = (Math.random() - 0.5) * ARCO * 0.6;
      st.angulo = st.angulo + (360 * 6) + ((destino - actual + 360) % 360) + ruido;
      guardar(); // ¡antes de animar!

      rueda.style.transition = "transform 4.6s cubic-bezier(.12,.72,.18,1)";
      rueda.style.transform = `rotate(${st.angulo}deg)`;
      await new Promise((res) => timers.push(setTimeout(res, 4800)));
      if (!container.isConnected) return;

      pintarEstado();
      girando = false;
      await mostrarPremio(c, true);
    }

    async function mostrarPremio(c, nuevo) {
      if (c.tipo === "mayor") {
        const pm = cfg.premioMayor;
        const vale = ctx.piezas.vale(pm.vale, { sellado: true, fecha: ctx.ui.fechaCorta(ctx.hoy) });
        vale.classList.add("vale-canvas", "d07-vale");
        const bajar = el("button", { class: "btn", type: "button" }, "Descargar PNG 📥");
        bajar.addEventListener("click", () => descargarCanvas(vale, "pase-dorado"));
        if (nuevo) confettiFrom(zona, 150);
        await modal({ icono: "🌟", titulo: pm.titulo, contenido: el("div", { class: "vale-caja" }, vale, bajar), boton: nuevo ? "¡¿Y la sorpresa?!" : "Cerrar" });
        if (pm.pista) {
          if (nuevo || !ctx.pistas.tiene(pm.pista)) await ctx.pistas.entregar(pm.pista);
          else await ctx.pistas.ver(pm.pista);
        }
      } else if (c.tipo === "menor") {
        const pm = cfg.premioMenor;
        if (nuevo) confettiFrom(zona, 90);
        await modal({ icono: "⭐", titulo: pm.titulo, texto: pm.texto, contenido: pm.imagen ? imagen(pm.imagen, pm.titulo, "🎁", "d07-img") : null, boton: "¡Bacán!" });
      } else {
        const k = C[c.i];
        await modal({ icono: k.etiqueta, titulo: k.titulo, texto: k.texto, boton: "Ya, ya 😂" });
      }
    }

    boton.addEventListener("click", girar);
    requestAnimationFrame(() => {
      dibujar();
      rueda.style.transform = `rotate(${st.angulo}deg)`;
    });
    const alRedimensionar = () => dibujar();
    window.addEventListener("resize", alRedimensionar);
    pintarEstado();

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", alRedimensionar);
    };
  }
});
