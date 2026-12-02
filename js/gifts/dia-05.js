/* =====================================================================
   Día 5 — Bingo de amistad (3×3)
   - 8 situaciones + casilla central gratis (marcada desde el inicio).
   - Ella marca lo que de verdad pasó (es de confianza 🃏🐸).
   - Cada línea/columna/diagonal nueva → un mensajito (una sola vez cada una).
   - Tablero completo → mensaje anti-trampa + PISTA del día 10 (una sola vez).
   Estado: { aviso, marcadas[9], premiadas[], completo }
   Textos: config.js → gifts[5]
   ===================================================================== */

Advent.registerGift(5, {
  render(container, ctx) {
    const { el, modal, confettiFrom } = ctx.ui;
    const cfg = ctx.config;
    const CENTRO = 4;
    const LINEAS = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
      [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
      [0, 4, 8], [2, 4, 6]               // diagonales
    ];

    const st = Object.assign({ aviso: false, marcadas: Array(9).fill(false), premiadas: [], completo: false }, ctx.data.get());
    st.marcadas[CENTRO] = true;
    const guardar = () => ctx.data.set(st);

    // Textos de las casillas en el orden del tablero (el centro va en medio)
    const textos = cfg.casillas.slice(0, 8);
    textos.splice(CENTRO, 0, cfg.centro);

    const mensaje = el("div", { class: "d05-mensaje", "aria-live": "polite" });
    const tablero = el("div", { class: "d05-tablero", role: "group", "aria-label": "Tablero de bingo" });
    const celdas = textos.map((texto, i) => {
      const b = el("button", {
        class: "d05-celda" + (i === CENTRO ? " centro" : ""),
        type: "button",
        "aria-pressed": String(st.marcadas[i]),
        style: { animationDelay: i * 50 + "ms" }
      },
        el("span", { class: "d05-texto" }, texto),
        el("span", { class: "d05-ficha", "aria-hidden": "true" }, i === CENTRO ? "★" : "✔")
      );
      if (i === CENTRO) {
        b.disabled = true;
        b.setAttribute("aria-label", texto + " (casilla gratis)");
      }
      b.addEventListener("click", () => alternar(i));
      tablero.append(b);
      return b;
    });

    const btnPista = el("button", { class: "btn d05-ver-pista", type: "button", hidden: !ctx.pistas.tiene("d10-bingo") }, "🔍 Ver pista del día 10");
    btnPista.addEventListener("click", () => ctx.pistas.ver("d10-bingo"));

    container.append(
      el("p", { class: "d05-intro" }, "Marca todo lo que de verdad pasó este año. Ojo con las líneas 👀"),
      tablero,
      mensaje,
      btnPista
    );

    function pintar() {
      celdas.forEach((c, i) => {
        c.classList.toggle("marcada", st.marcadas[i]);
        c.setAttribute("aria-pressed", String(st.marcadas[i]));
      });
      // Brillan las casillas que forman parte de alguna línea completa
      const enLinea = new Set();
      LINEAS.forEach((l) => { if (l.every((i) => st.marcadas[i])) l.forEach((i) => enLinea.add(i)); });
      celdas.forEach((c, i) => c.classList.toggle("en-linea", enLinea.has(i)));
    }

    function mostrarMensaje(texto) {
      mensaje.innerHTML = "";
      mensaje.append(el("p", { class: "d05-burbuja" }, texto));
    }

    async function alternar(i) {
      if (i === CENTRO) return;
      st.marcadas[i] = !st.marcadas[i];
      guardar();
      pintar();
      if (!st.marcadas[i]) return;

      // ¿Completó alguna línea nueva?
      LINEAS.forEach((l, k) => {
        if (!st.premiadas.includes(k) && l.every((x) => st.marcadas[x])) {
          st.premiadas.push(k);
          const texto = cfg.lineas[(st.premiadas.length - 1) % cfg.lineas.length];
          mostrarMensaje(texto);
          confettiFrom(celdas[l[1]], 35);
        }
      });
      guardar();

      // ¿Tablero completo? (solo la primera vez)
      if (!st.completo && st.marcadas.every(Boolean)) {
        st.completo = true;
        guardar();
        tablero.classList.add("lleno");
        confettiFrom(tablero, 120);
        await modal({ icono: "🤨", titulo: "¡BINGO!", texto: cfg.completo, boton: "Juro que es verdad" });
        await ctx.pistas.entregar("d10-bingo");
        btnPista.hidden = false;
      }
    }

    pintar();
    if (st.completo) tablero.classList.add("lleno");

    // Advertencia la primera vez
    if (!st.aviso) {
      modal({ icono: "🃏🐸", titulo: "Antes de jugar…", texto: cfg.advertencia, boton: "Ya, no haré trampa" })
        .then(() => { st.aviso = true; guardar(); });
    }
  }
});
