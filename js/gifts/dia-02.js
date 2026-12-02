/* =====================================================================
   Día 2 — Botella + vale
   1) Una botella flota en el mar. Al tocarla salta el corcho y sale el papel.
   2) El papel es un VALE (canvas) que se "desenrolla".
   3) Botón "Sellar": cae un sello OFICIAL y queda dibujado en el vale.
   4) Botón para descargar el vale en PNG (igual a lo que se ve).
   Estado guardado: { abierta, sellado }
   ===================================================================== */

Advent.registerGift(2, {
  render(container, ctx) {
    const { el, confettiFrom, descargarCanvas, toast } = ctx.ui;
    const cfg = ctx.config;
    const estado = Object.assign({ abierta: false, sellado: false, fecha: ctx.hoy }, ctx.data.get());
    const fecha = ctx.ui.fechaCorta(estado.fecha); // fecha de emisión = el día que lo abrió
    const timers = [];

    const intro = el("p", { class: "d02-intro" }, cfg.intro);
    const zona = el("div", { class: "d02-zona" });
    container.append(intro, zona);

    function mostrarVale(animar) {
      zona.innerHTML = "";
      let canvas = ctx.piezas.vale(cfg.vale, { sellado: estado.sellado, fecha });
      canvas.classList.add("vale-canvas");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `${cfg.vale.titulo}. ${cfg.vale.texto}`);
      if (animar) canvas.classList.add("desenrollar");

      const btnSellar = el("button", { class: "btn btn-primario d02-sellar", type: "button" }, "Sellar 🔖");
      const btnBajar = el("button", { class: "btn", type: "button" }, "Descargar PNG 📥");
      const nota = el("p", { class: "d02-nota" }, estado.sellado ? cfg.despuesDeSellar : "Para que sea válido, tiene que llevar el sello oficial 👇");
      const acciones = el("div", { class: "vale-acciones" }, estado.sellado ? null : btnSellar, btnBajar);
      const caja = el("div", { class: "vale-caja" }, canvas, nota, acciones);
      zona.append(caja);

      btnSellar.addEventListener("click", () => {
        btnSellar.disabled = true;
        const sello = el("div", { class: "sello-animado", "aria-hidden": "true" }, "OFICIAL");
        document.body.append(sello);
        timers.push(setTimeout(() => {
          estado.sellado = true;
          ctx.data.set(estado);
          const nuevo = ctx.piezas.vale(cfg.vale, { sellado: true, fecha });
          nuevo.className = canvas.className.replace("desenrollar", "");
          nuevo.setAttribute("role", "img");
          nuevo.setAttribute("aria-label", canvas.getAttribute("aria-label"));
          canvas.replaceWith(nuevo);
          canvas = nuevo;
          nota.textContent = cfg.despuesDeSellar;
          btnSellar.remove();
          confettiFrom(nuevo, 70);
        }, 420));
        timers.push(setTimeout(() => sello.remove(), 1000));
      });

      btnBajar.addEventListener("click", () => {
        if (!estado.sellado) toast("Ojo: todavía no tiene el sello 😏");
        descargarCanvas(canvas, "vale-ganar-una-discusion");
      });
    }

    if (estado.abierta) {
      intro.textContent = "Tu vale (bien guardado, como debe ser):";
      mostrarVale(false);
    } else {
      const botella = ctx.piezas.botella({
        ayuda: cfg.ayuda,
        alAbrir: () => {
          estado.abierta = true;
          ctx.data.set(estado);
          intro.textContent = "Adentro había un papel… y no es cualquier papel:";
          mostrarVale(true);
        }
      });
      zona.append(botella.nodo);
    }

    // Las fuentes pueden terminar de cargar después: se redibuja el vale una vez
    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => { if (estado.abierta && zona.isConnected) mostrarVale(false); });
    }

    return () => timers.forEach(clearTimeout);
  }
});
