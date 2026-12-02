/* =====================================================================
   Día 3 — La cajita de 20 frases
   - Una cajita de madera. Al tocarla se abre y sale un papelito con una frase.
   - Cada toque siguiente cambia el papelito por otra frase.
   - No se repite ninguna hasta haber mostrado las 20; luego se vuelve a mezclar.
   - El orden y el avance se guardan (recargar no reinicia).
   Frases: config.js → gifts[3].frases
   ===================================================================== */

Advent.registerGift(3, {
  render(container, ctx) {
    const { el, mezclar, confettiFrom } = ctx.ui;
    const frases = ctx.config.frases || [];
    const total = frases.length;
    const timers = [];

    // { orden: [índices mezclados], pos: cuántas van en esta vuelta, vueltas }
    let st = ctx.data.get();
    if (!st || !Array.isArray(st.orden) || st.orden.length !== total) {
      st = { orden: mezclar([...Array(total).keys()]), pos: 0, vueltas: 0 };
    }

    const papelTexto = el("p", { class: "d03-papel-texto" });
    const papel = el("div", { class: "d03-papel", "aria-live": "polite" }, papelTexto);
    const caja = el("button", { class: "d03-caja", type: "button", "aria-label": "Abrir la cajita y sacar una frase" },
      el("span", { class: "d03-tapa" }, el("span", { class: "d03-broche" })),
      el("span", { class: "d03-frente" }, el("span", { class: "d03-placa" }, "frases"))
    );
    const contador = el("p", { class: "d03-contador" }, "");
    const ayuda = el("p", { class: "d03-ayuda" }, ctx.config.ayuda);

    container.append(el("div", { class: "d03-escena" }, papel, caja), contador, ayuda);

    let ocupado = false;

    function actualizarContador() {
      contador.textContent = st.pos ? `Frase ${st.pos} de ${total}` : `${total} frases guardadas`;
    }

    function siguiente() {
      if (ocupado || !total) return;
      ocupado = true;
      const abierta = caja.classList.contains("abierta");
      if (!abierta) caja.classList.add("abierta");

      // Si ya hay papel afuera, primero se guarda
      papel.classList.remove("fuera");
      timers.push(setTimeout(() => {
        if (st.pos >= total) {
          st = { orden: mezclar([...Array(total).keys()]), pos: 0, vueltas: (st.vueltas || 0) + 1 };
          ctx.ui.toast("Ya viste las 20 ✨ Se vuelven a mezclar.");
        }
        papelTexto.textContent = frases[st.orden[st.pos]];
        st.pos++;
        ctx.data.set(st);
        actualizarContador();
        papel.style.setProperty("--giro", (Math.random() * 6 - 3).toFixed(1) + "deg");
        papel.classList.add("fuera");
        if (st.pos === total) confettiFrom(papel, 50);
        timers.push(setTimeout(() => (ocupado = false), 450));
      }, abierta ? 380 : 450));
    }

    caja.addEventListener("click", siguiente);
    papel.addEventListener("click", siguiente);
    actualizarContador();

    return () => timers.forEach(clearTimeout);
  }
});
