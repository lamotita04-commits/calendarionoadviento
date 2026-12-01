/* =====================================================================
   Día 1 — El botón que huye
   - El botón se escapa cuando INTENTAS pulsarlo (no al pasar el mouse).
   - Tras 5 movimientos se rinde; al pulsarlo aparece el regalo.
   - Si ya se obtuvo antes, se muestra directo con "Regalo obtenido ✔".
   Opciones (en config.js → gifts[1]): textoBoton, maxMovimientos, imagen, mensaje
   ===================================================================== */

Advent.registerGift(1, {
  render(container, ctx) {
    const { el, confettiFrom, imagen } = ctx.ui;
    const cfg = Object.assign({
      textoBoton: "Ábreme 😊",
      maxMovimientos: 5,
      imagen: "assets/img/dia-01.jpg",
      mensaje: "¡Lo lograste!"
    }, ctx.config);

    const burlas = ["¡Casi! 😜", "Nop 🙃", "Muy lento…", "¡Por aquí no!", "Uff, me canso…"];
    const timers = [];

    /* ---------- Pantalla final ---------- */
    function mostrarRegalo(animar) {
      container.innerHTML = "";
      const tarjeta = el("div", { class: "tarjeta huye-final" + (animar ? " aparecer" : "") },
        imagen(cfg.imagen, "Regalo del día 1", "🎁", "img-regalo"),
        el("p", { class: "texto-regalo" }, cfg.mensaje),
        el("p", { class: "sello" }, "Regalo obtenido ✔")
      );
      container.append(tarjeta);
      if (animar) confettiFrom(tarjeta, 90);
    }

    if (ctx.data.get()?.completado) {
      mostrarRegalo(false);
      return;
    }

    /* ---------- Minijuego ---------- */
    let movimientos = 0;
    let agotado = false; // ya no se mueve más (5/5)
    let rendido = false; // ya se puede pulsar (tras una pausa, para que el último clic no cuente)
    let pos = { x: 0, y: 0 };

    const contador = el("p", { class: "huye-contador", "aria-live": "polite" }, `Movimientos: 0/${cfg.maxMovimientos}`);
    const burbuja = el("span", { class: "huye-burbuja", "aria-hidden": "true" });
    const boton = el("button", { class: "huye-btn", type: "button" }, cfg.textoBoton);
    const area = el("div", { class: "huye-area" }, boton, burbuja);

    container.append(
      el("p", { class: "huye-intro" }, "Tu primer regalo está detrás de este botón. Solo tienes que pulsarlo… si puedes."),
      contador,
      area
    );

    // Límites para que el botón nunca se salga del área (márgenes de 12px)
    function limites() {
      const m = 12;
      return {
        maxX: Math.max(m, area.clientWidth - boton.offsetWidth - m),
        maxY: Math.max(m, area.clientHeight - boton.offsetHeight - m),
        m
      };
    }

    function colocar(x, y) {
      pos = { x, y };
      boton.style.transform = `translate(${x}px, ${y}px)`;
    }

    function centrar() {
      colocar((area.clientWidth - boton.offsetWidth) / 2, (area.clientHeight - boton.offsetHeight) / 2);
    }

    function huir() {
      // la burbuja aparece donde ESTABA el botón
      burbuja.style.left = pos.x + boton.offsetWidth / 2 + "px";
      burbuja.style.top = pos.y + "px";
      const { maxX, maxY, m } = limites();
      const minDist = Math.min(area.clientWidth, area.clientHeight) * 0.35;
      let x, y, intentos = 0;
      do {
        x = m + Math.random() * (maxX - m);
        y = m + Math.random() * (maxY - m);
        intentos++;
      } while (Math.hypot(x - pos.x, y - pos.y) < minDist && intentos < 15);
      colocar(x, y);

      movimientos++;
      contador.textContent = `Movimientos: ${movimientos}/${cfg.maxMovimientos}`;

      // Burbujita burlona donde estaba el botón
      burbuja.textContent = burlas[(movimientos - 1) % burlas.length];
      burbuja.classList.remove("ver");
      void burbuja.offsetWidth;
      burbuja.classList.add("ver");

      if (movimientos >= cfg.maxMovimientos) {
        agotado = true;
        timers.push(setTimeout(() => {
          rendido = true;
          boton.textContent = "Vale, me rindo 🏳️ ábreme";
          boton.classList.add("rendido");
          contador.textContent = "El botón se cansó. Ahora sí 👇";
          // tras rendirse, que quede bien dentro del área
          const l = limites();
          colocar(Math.min(pos.x, l.maxX), Math.min(pos.y, l.maxY));
        }, 380));
      }
    }

    // Se mueve al INTENTAR pulsar (pointerdown), antes de que el clic ocurra
    boton.addEventListener("pointerdown", (e) => {
      if (agotado) return;
      e.preventDefault();
      huir();
    });

    boton.addEventListener("click", (e) => {
      if (rendido) {
        ctx.data.set({ completado: true });
        boton.disabled = true;
        mostrarRegalo(true);
        return;
      }
      // Con teclado (Enter/Espacio) no hay pointerdown: también huye
      if (e.detail === 0 && !agotado) huir();
    });

    // Si gira el teléfono o cambia el tamaño, el botón no se pierde
    const alRedimensionar = () => {
      const { maxX, maxY } = limites();
      colocar(Math.min(pos.x, maxX), Math.min(pos.y, maxY));
    };
    window.addEventListener("resize", alRedimensionar);

    requestAnimationFrame(centrar);

    // cleanup: el router lo llama al salir de la vista
    return () => {
      window.removeEventListener("resize", alRedimensionar);
      timers.forEach(clearTimeout);
    };
  }
});
