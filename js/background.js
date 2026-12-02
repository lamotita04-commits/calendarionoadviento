/* =====================================================================
   background.js — Fondo persistente de 10 capas.
   Se construye UNA vez y nunca se recarga al cambiar de vista.
   Cada capa se enciende (opacity 1) cuando el día actual llega a su
   "fromDay" (definido en config.js). El aspecto de cada capa está en
   css/base.css; aquí solo se crea su contenido (SVG, estrellas, nieve…).
   ===================================================================== */

window.Advent = window.Advent || {};

(function () {
  const B = {};
  const capas = []; // { fromDay, node }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pocoMovimiento = () => Advent.UI.reducedMotion();

  /* Contenido de cada tipo de capa. Si agregas una clase nueva en config.js
     sin contenido aquí, la capa queda vacía y la decoras solo con CSS. */
  const contenidos = {
    // El cielo lleva nubes (se ven de día y de tarde)
    "layer-sky": () =>
      '<i class="nube-cielo c1"></i><i class="nube-cielo c2"></i><i class="nube-cielo c3"></i>',

    // Luna (noche) y sol (día / tarde) comparten capa
    "layer-moon": () => '<div class="luna"></div><div class="sol-cielo"></div>',

    "layer-hills": () => `
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
        <path class="colina-lejos" d="M0,190 C220,120 420,170 640,140 C860,110 1080,170 1440,120 L1440,320 L0,320 Z"/>
        <path class="colina-cerca" d="M0,250 C260,200 480,250 760,220 C1040,190 1240,240 1440,215 L1440,320 L0,320 Z"/>
      </svg>`,

    "layer-stars": () => {
      let html = "";
      const n = window.innerWidth < 600 ? 45 : 90;
      for (let i = 0; i < n; i++) {
        const t = rnd(1, 2.6).toFixed(1);
        html += `<i class="estrella" style="left:${rnd(0, 100).toFixed(2)}%;top:${rnd(0, 55).toFixed(2)}%;width:${t}px;height:${t}px;animation-delay:${rnd(0, 4).toFixed(2)}s;animation-duration:${rnd(2, 5).toFixed(2)}s"></i>`;
      }
      return html + '<i class="fugaz"></i>';
    },

    "layer-pines": () => {
      // Pinos en dos filas, con tamaños y posiciones al azar
      let arboles = "";
      const pino = (x, y, h, clase) => {
        const w = h * 0.55;
        return `<g class="${clase}" transform="translate(${x},${y})">
          <rect x="${-h * 0.04}" y="0" width="${h * 0.08}" height="${h * 0.12}" class="tronco"/>
          <polygon points="0,${-h} ${w / 2},${-h * 0.45} ${-w / 2},${-h * 0.45}"/>
          <polygon points="0,${-h * 0.75} ${w * 0.62},${-h * 0.15} ${-w * 0.62},${-h * 0.15}"/>
          <polygon points="0,${-h * 0.5} ${w * 0.75},${h * 0.04} ${-w * 0.75},${h * 0.04}"/>
        </g>`;
      };
      for (let x = 20; x < 1440; x += rnd(60, 120)) arboles += pino(x, 262, rnd(60, 95), "pino-lejos");
      for (let x = 0; x < 1440; x += rnd(110, 220)) arboles += pino(x, 300, rnd(90, 140), "pino-cerca");
      return `<svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${arboles}</svg>`;
    },

    "layer-snow1": () => copos(window.innerWidth < 600 ? 22 : 40, 2, 4),

    "layer-lights": () => {
      // Guirnalda de luces colgando arriba
      let focos = "";
      const colores = ["#ff6b6b", "#ffd93d", "#6bcBff", "#8dff8a", "#ff9ff3"];
      for (let i = 0; i <= 24; i++) {
        const x = (i / 24) * 1440;
        // misma curva que el cable (dos "valles"): y = 30 + 112·t·(1−t)
        const t = (x % 720) / 720;
        const y = 30 + 112 * t * (1 - t);
        focos += `<circle class="foco" cx="${x.toFixed(1)}" cy="${(y + 9).toFixed(1)}" r="7" fill="${colores[i % colores.length]}" style="animation-delay:${(i % 5) * 0.35}s"/>`;
      }
      return `<svg viewBox="0 0 1440 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path class="cable" d="M0,30 Q360,86 720,30 Q1080,86 1440,30"/>${focos}</svg>`;
    },

    "layer-snow2": () => copos(window.innerWidth < 600 ? 30 : 60, 1.5, 3),

    "layer-cabin": () => `
      <svg viewBox="0 0 220 180" aria-hidden="true">
        <g class="humo"><circle cx="160" cy="40" r="8"/><circle cx="168" cy="24" r="10"/><circle cx="176" cy="6" r="12"/></g>
        <rect x="150" y="48" width="18" height="40" class="chimenea"/>
        <polygon points="20,95 110,30 200,95" class="techo"/>
        <polygon points="20,95 110,30 200,95" class="techo-nieve"/>
        <rect x="35" y="92" width="150" height="80" class="pared"/>
        <rect x="55" y="112" width="34" height="30" rx="3" class="ventana"/>
        <rect x="128" y="118" width="34" height="54" rx="3" class="puerta"/>
      </svg>`,

    "layer-final": () => '<div class="aurora a1"></div><div class="aurora a2"></div>'
  };

  function copos(n, escalaMin, escalaMax) {
    let html = "";
    for (let i = 0; i < n; i++) {
      const t = rnd(escalaMin, escalaMax).toFixed(1);
      html += `<i class="copo" style="left:${rnd(0, 100).toFixed(2)}%;width:${t}px;height:${t}px;animation-duration:${rnd(7, 16).toFixed(1)}s;animation-delay:-${rnd(0, 16).toFixed(1)}s;--deriva:${rnd(-40, 40).toFixed(0)}px"></i>`;
    }
    return html;
  }

  B.init = function () {
    const raiz = document.getElementById("background");
    raiz.innerHTML = "";
    capas.length = 0;
    for (const def of window.CONFIG.backgroundLayers) {
      const node = document.createElement("div");
      node.className = "layer " + def.class;
      const fabrica = contenidos[def.class];
      node.innerHTML = fabrica ? fabrica() : "";
      raiz.append(node);
      capas.push({ fromDay: def.fromDay, node });
    }
    if (pocoMovimiento()) raiz.classList.add("quieto");
  };

  /* Enciende/apaga capas según el día. "fase" pinta el modo especial. */
  B.update = function (dia, fase) {
    for (const c of capas) c.node.classList.toggle("on", dia >= c.fromDay);
    document.body.classList.toggle("modo-especial", fase === "especial");
    document.body.classList.toggle("modo-antes", fase === "antes");
  };

  /* ---------- Día / tarde / noche ----------
     Solo cambia con el botón ☀️🌇🌙 (se recuerda la elección). */
  const TEMAS = ["dia", "tarde", "noche"];
  const ICONOS = { dia: "☀️", tarde: "🌇", noche: "🌙" };
  const NOMBRES = { dia: "día", tarde: "tarde", noche: "noche" };

  B.setTema = function (tema) {
    if (!TEMAS.includes(tema)) tema = "noche";
    TEMAS.forEach((t) => document.body.classList.toggle("tema-" + t, t === tema));
    Advent.State.setTema(tema);
    const btn = document.getElementById("btn-tema");
    if (btn) {
      const sig = TEMAS[(TEMAS.indexOf(tema) + 1) % TEMAS.length];
      btn.textContent = ICONOS[tema];
      btn.setAttribute("aria-label", `Fondo de ${NOMBRES[tema]}. Cambiar a ${NOMBRES[sig]}`);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = { dia: "#5fb4ff", tarde: "#5a3d7a", noche: "#0b1230" }[tema];
  };

  B.initTema = function () {
    const guardado = Advent.State.get().tema;
    B.setTema(guardado || window.CONFIG.temaInicial || "noche");
    const btn = document.getElementById("btn-tema");
    btn?.addEventListener("click", () => {
      const actual = TEMAS.find((t) => document.body.classList.contains("tema-" + t)) || "noche";
      const sig = TEMAS[(TEMAS.indexOf(actual) + 1) % TEMAS.length];
      document.body.classList.add("cambiando-tema");
      B.setTema(sig);
      setTimeout(() => document.body.classList.remove("cambiando-tema"), 1300);
    });
  };

  Advent.Background = B;
})();
