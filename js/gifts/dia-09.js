/* =====================================================================
   Día 9 — Tres vales
   - Tres sobres. Al tocar cada uno sale su vale (canvas con diseño propio).
   - Cada vale se puede descargar en PNG (igual a lo que se ve).
   - Los sobres abiertos quedan guardados.
   Vales: config.js → gifts[9].vales  (cada uno: numero, tema, icono,
   titulo, texto, condiciones (opcional), para, de)
   ===================================================================== */

Advent.registerGift(9, {
  render(container, ctx) {
    const { el, confettiFrom, descargarCanvas } = ctx.ui;
    const cfg = ctx.config;
    const st = Object.assign({ abiertos: [], fecha: ctx.hoy }, ctx.data.get());
    const fecha = ctx.ui.fechaCorta(st.fecha);
    const guardar = () => ctx.data.set(st);
    if (!ctx.data.get()) guardar();

    const lista = el("div", { class: "d09-lista" });
    container.append(el("p", { class: "d09-intro" }, cfg.intro), lista);

    const slug = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    function pintarVale(hueco, v, animar) {
      const canvas = ctx.piezas.vale(v, { fecha });
      canvas.classList.add("vale-canvas");
      if (animar) canvas.classList.add("desenrollar");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `${v.titulo}. ${v.texto}`);
      const bajar = el("button", { class: "btn", type: "button" }, "Descargar PNG 📥");
      bajar.addEventListener("click", () => descargarCanvas(canvas, slug(v.titulo)));
      hueco.innerHTML = "";
      hueco.append(el("div", { class: "vale-caja" }, canvas, bajar));
      return canvas;
    }

    cfg.vales.forEach((v, i) => {
      const hueco = el("div", { class: "d09-hueco", style: { animationDelay: i * 120 + "ms" } });
      lista.append(hueco);
      if (st.abiertos.includes(i)) {
        pintarVale(hueco, v, false);
        return;
      }
      const sobre = el("button", { class: `d09-sobre tema-${v.tema}`, type: "button", "aria-label": `Abrir el vale ${i + 1}` },
        el("span", { class: "d09-solapa" }),
        el("span", { class: "d09-sello" }, v.icono),
        el("span", { class: "d09-sobre-texto" }, `Vale ${i + 1} de ${cfg.vales.length}`)
      );
      sobre.addEventListener("click", () => {
        sobre.classList.add("abierto");
        setTimeout(() => {
          if (!st.abiertos.includes(i)) st.abiertos.push(i);
          guardar();
          const c = pintarVale(hueco, v, true);
          confettiFrom(c, 50);
          if (st.abiertos.length === cfg.vales.length) ctx.ui.toast("¡Los tres son tuyos! Guárdalos bien 🎟️");
        }, 550);
      }, { once: true });
      hueco.append(sobre);
    });

    // Si las fuentes cargan tarde, se redibujan los vales abiertos
    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => {
        if (!container.isConnected) return;
        cfg.vales.forEach((v, i) => { if (st.abiertos.includes(i)) pintarVale(lista.children[i], v, false); });
      });
    }
  }
});
