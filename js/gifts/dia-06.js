/* =====================================================================
   Día 6 — La tragamonedas de cumplidos
   - 3 rodillos + palanca (se jala tocándola o arrastrándola hacia abajo).
   - Cada jugada SIEMPRE entrega un cumplido. El rodillo del medio muestra
     el símbolo del tipo de cumplido que salió.
   - Los cumplidos no se repiten hasta haber salido los 15.
   - Tres símbolos iguales (comprobado con lo que de verdad muestran los
     rodillos) → pista del día 10 + fondo de pantalla. Solo la primera vez.
   - Si el triple no salió antes, sale sí o sí en la jugada "garantiaTriple".
   Estado: { tiradas, bolsa[], pos, ultimo, triple }
   ===================================================================== */

Advent.registerGift(6, {
  render(container, ctx) {
    const { el, mezclar, modal, confettiFrom, descargarCanvas } = ctx.ui;
    const cfg = ctx.config;
    const SIMBOLOS = Object.keys(cfg.simbolos);
    const CUMPLIDOS = [];
    SIMBOLOS.forEach((s) => cfg.simbolos[s].forEach((t) => CUMPLIDOS.push({ s, t })));
    const timers = [];

    const st = Object.assign({ tiradas: 0, bolsa: [], pos: 0, ultimo: -1, triple: false }, ctx.data.get());
    const guardar = () => ctx.data.set(st);

    /* ---------- Máquina ---------- */
    const focos = el("div", { class: "d06-focos", "aria-hidden": "true" }, [...Array(9)].map((_, i) => el("i", { style: { animationDelay: i * 0.15 + "s" } })));
    const rodillos = [0, 1, 2].map(() => el("div", { class: "d06-rodillo" }, el("div", { class: "d06-tira" }, el("span", {}, SIMBOLOS[0]))));
    const ventanas = el("div", { class: "d06-ventanas", role: "img", "aria-label": "Rodillos" }, rodillos);
    const palanca = el("button", { class: "d06-palanca", type: "button", "aria-label": "Jalar la palanca" },
      el("span", { class: "d06-palo" }), el("span", { class: "d06-bola" }));
    const maquina = el("div", { class: "d06-maquina" },
      el("div", { class: "d06-letrero" }, focos, el("span", {}, "CUMPLIDOS")),
      ventanas,
      el("div", { class: "d06-ranura", "aria-hidden": "true" }),
      palanca
    );
    const boton = el("button", { class: "btn btn-primario d06-jalar", type: "button" }, "🎰 ¡Jalar!");
    const resultado = el("div", { class: "d06-resultado", "aria-live": "polite" });
    const contador = el("p", { class: "d06-contador" });
    const premios = el("div", { class: "d06-premios" });

    container.append(el("p", { class: "d06-ayuda" }, cfg.ayuda), maquina, boton, contador, resultado, premios);

    // Al cargar, los rodillos muestran la última combinación (o una al azar)
    (st.ultimaCombo || [azar(), azar(), azar()]).forEach((s, i) => (rodillos[i].firstChild.innerHTML = `<span>${s}</span>`));

    function azar() { return SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)]; }

    function siguienteCumplido() {
      if (!st.bolsa.length || st.pos >= st.bolsa.length) {
        st.bolsa = mezclar([...CUMPLIDOS.keys()]);
        // que el primero de la nueva vuelta no sea igual al último que salió
        if (st.bolsa[0] === st.ultimo && st.bolsa.length > 1) st.bolsa.push(st.bolsa.shift());
        st.pos = 0;
      }
      const k = st.bolsa[st.pos++];
      st.ultimo = k;
      return CUMPLIDOS[k];
    }

    function pintarContador() {
      contador.textContent = st.tiradas ? `Jugada n.º ${st.tiradas}` : "";
    }

    function pintarPremios() {
      premios.innerHTML = "";
      if (!st.triple) return;
      const verPista = el("button", { class: "btn", type: "button" }, "🔍 Pista del día 10");
      const verFondo = el("button", { class: "btn", type: "button" }, "🖼️ Tu fondo de pantalla");
      verPista.addEventListener("click", () => ctx.pistas.ver("d10-tragaperras"));
      verFondo.addEventListener("click", mostrarFondo);
      premios.append(verPista, verFondo);
    }

    function mostrarFondo() {
      const lienzo = ctx.piezas.fondo({ nombre: ctx.global.nombre || "JJ" });
      lienzo.classList.add("d06-fondo-preview");
      const bajar = el("button", { class: "btn", type: "button" }, "Descargar PNG 📥");
      bajar.addEventListener("click", () => descargarCanvas(lienzo, "fondo-navidad-" + (ctx.global.nombre || "jj").toLowerCase()));
      modal({ icono: "🖼️", titulo: cfg.fondo.titulo, texto: cfg.fondo.texto, contenido: el("div", { class: "d06-fondo-caja" }, lienzo, bajar), boton: "Cerrar" });
    }

    /* ---------- Girar ---------- */
    let girando = false;
    const ALTO = () => rodillos[0].clientHeight || 90;

    async function jugar() {
      if (girando) return;
      girando = true;
      boton.disabled = true;
      palanca.classList.remove("jalada");
      void palanca.offsetWidth;
      palanca.classList.add("jalada");

      st.tiradas++;
      const c = siguienteCumplido();
      let combo;
      if (!st.triple && st.tiradas >= (cfg.garantiaTriple || 10)) combo = [c.s, c.s, c.s];
      else combo = [azar(), c.s, azar()];
      st.ultimaCombo = combo;
      guardar(); // se guarda ANTES de la animación (recargar no cambia nada)
      pintarContador();
      resultado.innerHTML = "";

      const h = ALTO();
      const duraciones = [1100, 1500, 1900];
      rodillos.forEach((r, i) => {
        const tira = r.firstChild;
        const vueltas = 14 + i * 5;
        const simbolos = [tira.lastChild?.textContent || azar()];
        for (let k = 0; k < vueltas; k++) simbolos.push(azar());
        simbolos.push(combo[i]);
        tira.style.transition = "none";
        tira.style.transform = "translateY(0)";
        tira.innerHTML = simbolos.map((s) => `<span>${s}</span>`).join("");
        void tira.offsetWidth;
        tira.style.transition = `transform ${duraciones[i]}ms cubic-bezier(.12,.75,.25,1.04)`;
        tira.style.transform = `translateY(-${(simbolos.length - 1) * h}px)`;
      });

      await new Promise((res) => timers.push(setTimeout(res, duraciones[2] + 120)));
      if (!container.isConnected) return;

      // Se deja en la tira solo el símbolo final (así no crece sin límite)
      rodillos.forEach((r, i) => {
        const tira = r.firstChild;
        tira.style.transition = "none";
        tira.style.transform = "translateY(0)";
        tira.innerHTML = `<span>${combo[i]}</span>`;
      });

      // Comprobación REAL: lo que muestran los rodillos
      const mostrados = rodillos.map((r) => r.firstChild.textContent);
      const esTriple = mostrados[0] === mostrados[1] && mostrados[1] === mostrados[2];

      const tarjeta = el("div", { class: "tarjeta d06-cumplido" + (esTriple ? " triple" : "") },
        el("span", { class: "d06-cumplido-icono", "aria-hidden": "true" }, c.s),
        el("p", {}, c.t));
      resultado.append(tarjeta);

      if (esTriple) {
        maquina.classList.add("premio");
        confettiFrom(ventanas, 110);
        timers.push(setTimeout(() => maquina.classList.remove("premio"), 2400));
        if (!st.triple) {
          st.triple = true;
          guardar();
          await modal({ icono: "🎰", titulo: cfg.triple, texto: "Ganaste dos cosas: una pista y un fondo de pantalla. Primero la pista 👇", boton: "Dale" });
          await ctx.pistas.entregar("d10-tragaperras");
          pintarPremios();
          mostrarFondo();
        } else {
          ctx.ui.toast("¡Triple otra vez! La máquina te tiene miedo 😂");
        }
      }
      girando = false;
      boton.disabled = false;
    }

    boton.addEventListener("click", jugar);
    palanca.addEventListener("click", jugar);

    pintarContador();
    pintarPremios();

    return () => timers.forEach(clearTimeout);
  }
});
