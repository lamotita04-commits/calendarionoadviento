/* =====================================================================
   scratch.js — Rasca y Gana (vista #/rasca).
   - 6 bolitas, cada una con un <canvas> encima que se "rasca".
   - Una sola partida por día (fecha local de la zona configurada).
   - El resultado del día se decide y se GUARDA al primer rascado:
     recargar la página no cambia los símbolos (anti-trampa ligera).
   ===================================================================== */

window.Advent = window.Advent || {};

(function () {
  const C = window.CONFIG;
  const UI = Advent.UI;
  const el = UI.el;

  const UMBRAL = 0.5; // % rascado para destapar la bolita completa

  /* Decide los símbolos según las probabilidades de config.js */
  function generar(cfg) {
    const S = cfg.symbols;
    const n = cfg.cells;
    const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const r = Math.random();
    if (r < cfg.winChance) return Array(n).fill(azar(S));
    if (r < cfg.winChance + cfg.nearChance) {
      const s = azar(S);
      const arr = Array(n).fill(s);
      arr[Math.floor(Math.random() * n)] = azar(S.filter((x) => x !== s));
      return arr;
    }
    // Pierde: nunca n-1 o n iguales
    let arr;
    do { arr = Array.from({ length: n }, () => azar(S)); } while (maxIguales(arr) >= n - 1);
    return arr;
  }

  function maxIguales(arr) {
    const cuenta = {};
    arr.forEach((s) => (cuenta[s] = (cuenta[s] || 0) + 1));
    return Math.max(...Object.values(cuenta));
  }

  /* Pinta la capa plateada encima de la bolita */
  function pintarCubierta(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const g = ctx.createRadialGradient(canvas.width * 0.35, canvas.height * 0.3, 4, canvas.width / 2, canvas.height / 2, canvas.width / 1.4);
    g.addColorStop(0, "#f6f1e1");
    g.addColorStop(0.45, "#cbbf9a");
    g.addColorStop(1, "#8c7d55");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // brillitos
    ctx.fillStyle = "rgba(255,255,255,.55)";
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 2.2 * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(60,45,10,.55)";
    ctx.font = `700 ${Math.round(w * 0.16 * dpr)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("rasca", canvas.width / 2, canvas.height / 2);
    return { ctx, dpr };
  }

  /* Porcentaje rascado (muestreando 1 de cada 8 píxeles para ir rápido) */
  function porcentajeRascado(canvas, ctx) {
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let vacios = 0, total = 0;
    for (let i = 3; i < data.length; i += 32) {
      total++;
      if (data[i] < 40) vacios++;
    }
    return total ? vacios / total : 0;
  }

  Advent.Views = Advent.Views || {};

  Advent.Views.rasca = function (cont) {
    const S = Advent.State;
    const cfg = C.scratch;
    Advent.Audio.playList("rasca");

    const barra = el("nav", { class: "barra-superior" }, UI.backButton("#/", "Inicio"));

    // Solo durante diciembre (o el rango de fechas configurado)
    if (S.phase() !== "activo") {
      cont.append(el("section", { class: "rasca" }, barra,
        el("div", { class: "tarjeta centrada" },
          el("div", { class: "emoji-grande", "aria-hidden": "true" }, "🪙"),
          el("p", {}, S.phase() === "antes"
            ? "El Rasca y Gana se activa con el calendario."
            : "El Rasca y Gana se cerró con diciembre. ¡Gracias por jugar!"))));
      return;
    }

    const hoy = S.todayLocalISO();
    let partida = S.getScratch(hoy);
    // Compatibilidad: si quedó guardado como true (formato antiguo)
    if (partida === true) partida = { symbols: generar(cfg), revealed: Array(cfg.cells).fill(true), done: true };
    const simbolos = partida ? partida.symbols : generar(cfg);
    const revelados = partida ? partida.revealed.slice() : Array(cfg.cells).fill(false);
    const limpiezas = [];

    const mensaje = el("div", { class: "rasca-resultado", "aria-live": "polite" });
    const tablero = el("div", { class: "rasca-tablero" });
    const intro = el("p", { class: "rasca-intro" },
      partida?.done ? "Ya jugaste hoy, vuelve mañana 🌙" : "Rasca las 6 bolitas con el dedo (o el mouse). Una partida por día.");

    cont.append(el("section", { class: "rasca" }, barra,
      el("h2", { class: "titulo-vista" }, "🪙 Rasca y Gana"), intro, tablero, mensaje));

    // Guarda la partida (se llama al primer rascado y en cada bolita destapada)
    const guardar = (done) => {
      partida = { symbols: simbolos, revealed: revelados.slice(), done: !!done };
      S.setScratch(hoy, partida);
    };

    function mostrarResultado(animar) {
      const max = maxIguales(simbolos);
      mensaje.innerHTML = "";
      tablero.classList.add("terminado");
      if (max === cfg.cells) {
        mensaje.append(el("p", { class: "gano" }, "🌠 ¡Pide un deseo!"));
        if (animar) { UI.confetti(undefined, undefined, 120); setTimeout(() => UI.confetti(), 500); }
      } else if (max === cfg.cells - 1) {
        mensaje.append(el("p", { class: "casi-gano" }, "🎉 ¡Pide tu premio por WhatsApp!"));
        if (C.whatsapp?.numero) {
          mensaje.append(el("a", {
            class: "btn btn-whatsapp",
            href: `https://wa.me/${C.whatsapp.numero}?text=${encodeURIComponent(C.whatsapp.mensaje || "")}`,
            target: "_blank", rel: "noopener"
          }, "Abrir WhatsApp"));
        }
        if (animar) UI.confetti(undefined, undefined, 70);
      } else {
        mensaje.append(el("p", { class: "consola" }, "> casi… mañana otra ", el("span", { class: "cursor" }, "▋")));
        console.log("%c🪙 Rasca y gana: casi, mañana otra.", "color:#ffcf5c;font-weight:bold");
      }
      intro.textContent = "Ya jugaste hoy, vuelve mañana 🌙";
    }

    function comprobarFin(animar) {
      if (revelados.every(Boolean)) {
        guardar(true);
        mostrarResultado(animar);
      }
    }

    simbolos.forEach((simbolo, i) => {
      const celda = el("div", { class: "bolita", style: { animationDelay: i * 70 + "ms" } },
        el("span", { class: "simbolo", "aria-hidden": revelados[i] ? "false" : "true" }, simbolo));
      tablero.append(celda);
      if (revelados[i] || partida?.done) {
        celda.classList.add("destapada");
        return;
      }

      const canvas = el("canvas", { class: "cubierta", "aria-label": `Bolita ${i + 1}, sin rascar`, role: "img" });
      celda.append(canvas);

      let ctx, dpr, rascando = false, ultimo = null, movimientos = 0;

      // Se pinta cuando ya tiene tamaño en pantalla
      requestAnimationFrame(() => ({ ctx, dpr } = pintarCubierta(canvas)));

      const punto = (e) => {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
      };

      const rascar = (p) => {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = 26 * dpr;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo((ultimo || p).x, (ultimo || p).y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ultimo = p;
      };

      const destapar = () => {
        if (revelados[i]) return;
        revelados[i] = true;
        celda.classList.add("destapada");
        celda.querySelector(".simbolo").setAttribute("aria-hidden", "false");
        canvas.setAttribute("aria-label", `Bolita ${i + 1}: ${simbolo}`);
        setTimeout(() => canvas.remove(), 500);
        guardar(false);
        comprobarFin(true);
      };

      const inicio = (e) => {
        if (!ctx || revelados[i]) return;
        e.preventDefault();
        rascando = true;
        ultimo = null;
        canvas.setPointerCapture?.(e.pointerId);
        if (!partida) guardar(false); // ¡el día ya cuenta como jugado!
        rascar(punto(e));
      };
      const mover = (e) => {
        if (!rascando) return;
        e.preventDefault();
        rascar(punto(e));
        if (++movimientos % 12 === 0 && porcentajeRascado(canvas, ctx) > UMBRAL) destapar();
      };
      const fin = () => {
        if (!rascando) return;
        rascando = false;
        ultimo = null;
        if (porcentajeRascado(canvas, ctx) > UMBRAL) destapar();
      };

      canvas.addEventListener("pointerdown", inicio);
      canvas.addEventListener("pointermove", mover);
      canvas.addEventListener("pointerup", fin);
      canvas.addEventListener("pointercancel", fin);
      // En móviles, que el dedo no haga scroll mientras rasca
      const noScroll = (e) => e.preventDefault();
      canvas.addEventListener("touchstart", noScroll, { passive: false });
      canvas.addEventListener("touchmove", noScroll, { passive: false });

      // Teclado (accesibilidad): Enter/Espacio destapa la bolita
      canvas.tabIndex = 0;
      canvas.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!partida) guardar(false);
          destapar();
        }
      });

      limpiezas.push(() => {
        canvas.removeEventListener("touchstart", noScroll);
        canvas.removeEventListener("touchmove", noScroll);
      });
    });

    if (partida?.done) mostrarResultado(false);

    return () => limpiezas.forEach((f) => f());
  };
})();
