/* =====================================================================
   Día 10 — Jardín de flores por letras  (REGALO PRINCIPAL)

   Cómo funciona:
   - Cada letra (a–z y ñ) tiene su propia especie de flor. Mayúsculas y
     minúsculas dan la misma flor. Las vocales con tilde (y la ü) usan la flor
     de su letra con un brillito.
   - Espacio → mata de pasto o piedritas. Números → hongos (con tantos puntos
     como el número). Signos → mariposas, caracoles, luciérnagas, hojitas…
   - Las flores siguen el orden de la frase, como renglones, pero cada una
     tiene altura, tamaño y giro distintos. Antes de colocarla se comprueba
     que no choque con las demás (detección de colisiones con círculos).
   - Si la frase es larga, el jardín crece hacia abajo (más "bancales").
   - La misma frase siempre da el mismo jardín (aleatorio con semilla).
   - Botón para descargar el jardín en PNG (alta resolución), con la frase abajo.

   Todo se dibuja en <canvas> para que la descarga sea idéntica a lo que se ve.
   ===================================================================== */

Advent.registerGift(10, {
  render(container, ctx) {
    const { el, confettiFrom, descargarCanvas, toast } = ctx.ui;
    const cfg = ctx.config;
    const NOMBRE = ctx.global.nombre || "JJ";
    const MAX = cfg.maxCaracteres || 140;

    /* ---------- Medidas del jardín (unidades lógicas) ---------- */
    // Ancho lógico: en pantallas angostas es menor, así las flores se ven más
    // grandes y la frase ocupa más renglones (se recalcula al girar el celular).
    const anchoLogico = () => ((container.clientWidth || 360) < 560 ? 620 : 1000);
    let L = anchoLogico();
    const MARGEN = 46;
    const TOP = 150;         // cielo con título
    const RH = 178;          // alto de cada bancal (renglón)
    const BOTTOM = 40;
    const R0 = 29;           // radio base de la cabeza de una flor

    /* ---------- Especies: una por letra ---------- */
    const ESPECIES = {
      a: { n: "Amapola",    f: "redondo",    p: 4,  c: "#e63946", c2: "#ff8a8a", k: "#2b2d42" },
      b: { n: "Begonia",    f: "redondo",    p: 5,  c: "#ff8fab", c2: "#ffc2d1", k: "#ffd166" },
      c: { n: "Clavel",     f: "largo",      p: 20, c: "#ff4d6d", c2: "#ff99ac", k: "#c9184a" },
      d: { n: "Dalia",      f: "capas",      p: 8,  c: "#f77f00", c2: "#fcbf49", k: "#d62828" },
      e: { n: "Equinácea",  f: "punta",      p: 12, c: "#c77dff", c2: "#e0aaff", k: "#f3722c" },
      f: { n: "Fucsia",     f: "campana",    p: 0,  c: "#d1007a", c2: "#7b2cbf", k: "#ffd6ff" },
      g: { n: "Girasol",    f: "girasol",    p: 22, c: "#ffd60a", c2: "#ffc300", k: "#6f4518" },
      h: { n: "Hortensia",  f: "pompon",     p: 15, c: "#74c0fc", c2: "#a5d8ff", k: "#4dabf7" },
      i: { n: "Iris",       f: "punta",      p: 6,  c: "#5a4fcf", c2: "#9c8cff", k: "#ffd60a" },
      j: { n: "Jazmín",     f: "estrella",   p: 5,  c: "#ffffff", c2: "#e9ecef", k: "#ffe066" },
      k: { n: "Kalanchoe",  f: "pompon",     p: 11, c: "#ff922b", c2: "#ffc078", k: "#f76707" },
      l: { n: "Lavanda",    f: "espiga",     p: 9,  c: "#9d7bd8", c2: "#c0a6f0", k: "#7048e8" },
      m: { n: "Margarita",  f: "largo",      p: 16, c: "#ffffff", c2: "#f1f3f5", k: "#ffd43b" },
      n: { n: "Narciso",    f: "trompeta",   p: 6,  c: "#ffe066", c2: "#fff3bf", k: "#ff922b" },
      "ñ": { n: "Ñorbo",    f: "pasionaria", p: 10, c: "#b197fc", c2: "#f8f9fa", k: "#2f9e44" },
      o: { n: "Orquídea",   f: "orquidea",   p: 0,  c: "#e599f7", c2: "#ae3ec9", k: "#ffe066" },
      p: { n: "Petunia",    f: "redondo",    p: 5,  c: "#9c36b5", c2: "#cc5de8", k: "#ffe066" },
      q: { n: "Qantu (cantuta)", f: "campana", p: 0, c: "#e03131", c2: "#ffd43b", k: "#fff3bf" },
      r: { n: "Rosa",       f: "capas",      p: 8,  c: "#c9184a", c2: "#ff4d6d", k: "#800f2f" },
      s: { n: "Salvia",     f: "espiga",     p: 9,  c: "#e03131", c2: "#ff6b6b", k: "#c92a2a" },
      t: { n: "Tulipán",    f: "tulipan",    p: 0,  c: "#ff6b6b", c2: "#c92a2a", k: "#ffd43b" },
      u: { n: "Ulmo",       f: "redondo",    p: 4,  c: "#ffffff", c2: "#e9ecef", k: "#ffd43b" },
      v: { n: "Violeta",    f: "redondo",    p: 5,  c: "#7048e8", c2: "#9775fa", k: "#fff3bf" },
      w: { n: "Wisteria",   f: "espiga",     p: 9,  c: "#cc5de8", c2: "#e599f7", k: "#ae3ec9", cuelga: true },
      x: { n: "Xóchitl",    f: "estrella",   p: 5,  c: "#ff8787", c2: "#ffc9c9", k: "#fff" },
      y: { n: "Yuca",       f: "campana",    p: 0,  c: "#f8f9fa", c2: "#d8f5a2", k: "#94d82d" },
      z: { n: "Zinnia",     f: "capas",      p: 8,  c: "#f06595", c2: "#fcc2d7", k: "#ffd43b" }
    };
    const TILDES = { "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ü": "u", "à": "a", "è": "e", "ì": "i", "ò": "o", "ù": "u" };
    const SIGNOS = {
      ".": "piedrita", ",": "hoja", ";": "piedras2", ":": "piedras2",
      "!": "mariposa", "¡": "mariposa", "?": "caracol", "¿": "caracol",
      "-": "tronco", "_": "tronco", "—": "tronco",
      "'": "luciernaga", "\"": "luciernaga", "`": "luciernaga", "«": "luciernaga", "»": "luciernaga",
      "(": "arbusto", ")": "arbusto", "[": "arbusto", "]": "arbusto"
    };
    const NOMBRES_EXTRA = {
      espacio: "pasto o piedritas", seta: "hongo", piedrita: "piedrita", hoja: "hojita caída", piedras2: "dos piedritas",
      mariposa: "mariposa", caracol: "caracol", tronco: "tronquito", luciernaga: "luciérnaga", arbusto: "arbustito", estrellita: "estrellita"
    };

    /* ---------- Aleatorio con semilla ---------- */
    function semilla(s) {
      return function () {
        s |= 0; s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    /* ---------- Clasificar un carácter ---------- */
    function clasificar(ch) {
      const low = ch.toLowerCase();
      if (/\s/.test(ch)) return { tipo: "espacio", w: 48 };
      if (ESPECIES[low]) return { tipo: "flor", sp: ESPECIES[low], w: 74 };
      if (TILDES[low]) return { tipo: "flor", sp: ESPECIES[TILDES[low]], brillo: true, w: 74 };
      if (/[0-9]/.test(ch)) return { tipo: "seta", n: Number(ch), w: 62 };
      if (SIGNOS[ch]) return { tipo: SIGNOS[ch], w: 52 };
      return { tipo: "estrellita", w: 52 };
    }

    /* ---------- Distribución: renglones + colisiones ---------- */
    function distribuir(texto) {
      const chars = [...texto];
      const items = chars.map((ch, i) => Object.assign({ ch, i, key: i + ":" + ch }, clasificar(ch)));
      const ancho = L - MARGEN * 2;
      const filas = [];
      let fila = [], x = 0;
      const saltar = () => { filas.push(fila); fila = []; x = 0; };
      let k = 0;
      while (k < items.length) {
        if (items[k].tipo === "espacio") {
          if (x + items[k].w > ancho && fila.length) saltar();
          fila.push(items[k]); x += items[k].w; k++;
          continue;
        }
        // una palabra entera: si no cabe, va al siguiente renglón
        let j = k, w = 0;
        while (j < items.length && items[j].tipo !== "espacio") { w += items[j].w; j++; }
        if (x + w > ancho && fila.length) saltar();
        for (let m = k; m < j; m++) {
          if (x + items[m].w > ancho && fila.length) saltar(); // palabra más larga que un renglón
          fila.push(items[m]); x += items[m].w;
        }
        k = j;
      }
      if (fila.length) filas.push(fila);

      const colocados = [];
      filas.forEach((f, fi) => {
        const total = f.reduce((a, b) => a + b.w, 0);
        let cx = (L - total) / 2;                       // cada renglón centrado
        const base = TOP + (fi + 1) * RH - 40;
        f.forEach((it) => {
          it.fila = fi;
          colocar(it, cx + it.w / 2, base, colocados);
          colocados.push(it);
          cx += it.w;
        });
      });
      return { items, filas: Math.max(filas.length, 2) };
    }

    // ¿Choca el círculo (x, y, r) con algo ya colocado en su renglón o el anterior?
    function choca(x, y, r, fila, colocados) {
      if (x - r < 12 || x + r > L - 12) return true;
      for (let n = colocados.length - 1; n >= 0; n--) {
        const o = colocados[n];
        if (o.fila < fila - 1) break;
        const d = Math.hypot(x - o.hx, y - o.hy);
        if (d < (r + o.hr) * 0.92) return true;
      }
      return false;
    }

    function colocar(it, slotX, base, colocados) {
      const rnd = semilla(it.ch.codePointAt(0) * 9973 + it.i * 7919 + 17);
      it.base = base;
      if (it.tipo === "flor") {
        for (let intento = 0; intento < 14; intento++) {
          const dx = (rnd() - 0.5) * 22;
          const db = (rnd() - 0.5) * 26;
          const tallo = 58 + rnd() * 70;
          const s = 0.84 + rnd() * 0.32;
          const r = R0 * s;
          const hx = slotX + dx, hy = base + db - tallo;
          if (!choca(hx, hy, r, it.fila, colocados)) {
            Object.assign(it, { x: slotX + dx, b: base + db, tallo, s, r, rot: (rnd() - 0.5) * 0.4, hx, hy, hr: r, lean: (rnd() - 0.5) * 14 });
            return;
          }
        }
        // Plan B: posición sin variación, altura alterna (nunca se superponen)
        const tallo = it.i % 2 ? 66 : 116;
        Object.assign(it, { x: slotX, b: base, tallo, s: 0.88, r: R0 * 0.88, rot: 0, hx: slotX, hy: base - tallo, hr: R0 * 0.88, lean: 0 });
        return;
      }
      // Elementos pequeños: algunos van en el suelo, otros flotan
      const flota = ["mariposa", "luciernaga", "estrellita"].includes(it.tipo);
      for (let intento = 0; intento < 14; intento++) {
        const dx = (rnd() - 0.5) * 16;
        const y = flota ? base - 50 - rnd() * 80 : base - 10 + (rnd() - 0.5) * 8;
        const r = it.tipo === "seta" ? 24 : flota ? 18 : 15;
        if (!choca(slotX + dx, y, r, it.fila, colocados) || intento === 13) {
          Object.assign(it, { x: slotX + dx, y, hx: slotX + dx, hy: y, hr: r, s: 0.9 + rnd() * 0.25, rot: (rnd() - 0.5) * 0.5, var: rnd() });
          return;
        }
      }
    }

    /* =========================== DIBUJO =========================== */
    const facil = (t) => 1 - Math.pow(1 - t, 3);
    const rebote = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
    const lim = (v) => Math.max(0, Math.min(1, v));

    function fondo(x, H, filas, conTitulo) {
      // cielo
      const g = x.createLinearGradient(0, 0, 0, TOP + 40);
      g.addColorStop(0, "#8ed0ff");
      g.addColorStop(1, "#dff4ff");
      x.fillStyle = g;
      x.fillRect(0, 0, L, TOP + 40);
      // sol
      x.save();
      x.shadowColor = "rgba(255,210,80,.8)";
      x.shadowBlur = 40;
      x.fillStyle = "#ffe066";
      x.beginPath();
      x.arc(L - 110, 62, 34, 0, Math.PI * 2);
      x.fill();
      x.restore();
      // nubes
      nube(x, L * 0.16, 56, 1);
      nube(x, L * 0.6, 40, 0.7);
      // colinas lejanas
      x.fillStyle = "#a9dc8e";
      x.beginPath();
      x.moveTo(0, TOP + 10);
      x.bezierCurveTo(L * 0.2, TOP - 40, L * 0.38, TOP + 20, L * 0.56, TOP - 10);
      x.bezierCurveTo(L * 0.74, TOP - 40, L * 0.88, TOP, L, TOP - 20);
      x.lineTo(L, TOP + 40);
      x.lineTo(0, TOP + 40);
      x.fill();
      // prado
      const p = x.createLinearGradient(0, TOP, 0, H);
      p.addColorStop(0, "#b7e4a0");
      p.addColorStop(1, "#8fcf7b");
      x.fillStyle = p;
      x.fillRect(0, TOP + 20, L, H - TOP - 20);
      // bancales (uno por renglón)
      for (let f = 0; f < filas; f++) {
        const base = TOP + (f + 1) * RH - 40;
        x.fillStyle = "#7a5233";
        redondo(x, 24, base - 4, L - 48, 30, 15);
        x.fill();
        x.fillStyle = "#5e3d23";
        redondo(x, 24, base + 12, L - 48, 14, 7);
        x.fill();
        x.fillStyle = "#6cbf55";
        redondo(x, 20, base - 10, L - 40, 12, 6);
        x.fill();
      }
      if (conTitulo) {
        x.textAlign = "left";
        x.fillStyle = "#1d4a2c";
        x.font = "700 44px Fredoka, 'Trebuchet MS', sans-serif";
        x.fillText(`El jardín de ${NOMBRE}`, MARGEN, 74);
        x.font = "600 22px Nunito, system-ui, sans-serif";
        x.fillStyle = "#2f6b45";
        x.fillText("cada letra, una flor", MARGEN, 106);
      }
    }

    function nube(x, cx, cy, s) {
      x.fillStyle = "rgba(255,255,255,.95)";
      x.beginPath();
      x.ellipse(cx, cy, 52 * s, 18 * s, 0, 0, Math.PI * 2);
      x.ellipse(cx - 18 * s, cy - 12 * s, 24 * s, 20 * s, 0, 0, Math.PI * 2);
      x.ellipse(cx + 16 * s, cy - 16 * s, 28 * s, 24 * s, 0, 0, Math.PI * 2);
      x.fill();
    }

    function redondo(x, X, Y, w, h, r) {
      x.beginPath();
      x.moveTo(X + r, Y);
      x.arcTo(X + w, Y, X + w, Y + h, r);
      x.arcTo(X + w, Y + h, X, Y + h, r);
      x.arcTo(X, Y + h, X, Y, r);
      x.arcTo(X, Y, X + w, Y, r);
      x.closePath();
    }

    function elipse(x, cx, cy, rx, ry, rot, color) {
      x.fillStyle = color;
      x.beginPath();
      x.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
      x.fill();
    }

    function almendra(x, largo, anchoP, ang, color, borde) {
      x.save();
      x.rotate(ang);
      x.fillStyle = color;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(largo * 0.5, -anchoP, largo, 0);
      x.quadraticCurveTo(largo * 0.5, anchoP, 0, 0);
      x.fill();
      if (borde) { x.strokeStyle = borde; x.lineWidth = 1.2; x.stroke(); }
      x.restore();
    }

    /* Cabeza de la flor, dibujada en el origen (ya trasladado y escalado) */
    function cabeza(x, sp, r) {
      const P = sp.p;
      switch (sp.f) {
        case "redondo":
          for (let i = 0; i < P; i++) {
            const a = (i / P) * Math.PI * 2;
            elipse(x, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.56, r * 0.42, a, i % 2 ? sp.c : sp.c);
            elipse(x, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.28, r * 0.2, a, sp.c2);
          }
          elipse(x, 0, 0, r * 0.27, r * 0.27, 0, sp.k);
          break;
        case "largo":
          for (let i = 0; i < P; i++) {
            const a = (i / P) * Math.PI * 2;
            elipse(x, Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.5, r * 0.13, a, i % 2 ? sp.c2 : sp.c);
          }
          elipse(x, 0, 0, r * 0.3, r * 0.3, 0, sp.k);
          break;
        case "punta":
          for (let i = 0; i < P; i++) almendra(x, r * 1.05, r * 0.24, (i / P) * Math.PI * 2, i % 2 ? sp.c2 : sp.c);
          elipse(x, 0, 0, r * 0.26, r * 0.26, 0, sp.k);
          break;
        case "trompeta":
          for (let i = 0; i < P; i++) almendra(x, r * 1.0, r * 0.32, (i / P) * Math.PI * 2 - Math.PI / 2, sp.c2, "#f0d050");
          elipse(x, 0, 0, r * 0.42, r * 0.42, 0, sp.k);
          elipse(x, 0, 0, r * 0.26, r * 0.26, 0, "#e8590c");
          break;
        case "capas":
          for (let i = 0; i < P; i++) {
            const a = (i / P) * Math.PI * 2;
            elipse(x, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.46, r * 0.36, a, sp.c);
          }
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.4;
            elipse(x, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, r * 0.32, r * 0.25, a, sp.c2);
          }
          x.strokeStyle = sp.k;
          x.lineWidth = r * 0.07;
          x.beginPath();
          for (let t = 0; t < 12; t += 0.25) {
            const rr = r * 0.025 * t;
            x.lineTo(Math.cos(t) * rr, Math.sin(t) * rr);
          }
          x.stroke();
          break;
        case "estrella": {
          x.fillStyle = sp.c;
          x.strokeStyle = sp.c2;
          x.lineWidth = 2;
          x.lineJoin = "round";
          x.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
            const rr = i % 2 ? r * 0.45 : r * 1.0;
            x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          x.closePath();
          x.fill();
          x.stroke();
          elipse(x, 0, 0, r * 0.2, r * 0.2, 0, sp.k);
          break;
        }
        case "pompon":
          for (let i = 0; i < P; i++) {
            const a = i * 2.399963;            // ángulo áureo
            const d = r * 0.62 * Math.sqrt((i + 0.5) / P);
            elipse(x, Math.cos(a) * d, Math.sin(a) * d, r * 0.3, r * 0.3, 0, i % 3 ? sp.c : sp.c2);
            elipse(x, Math.cos(a) * d, Math.sin(a) * d, r * 0.07, r * 0.07, 0, sp.k);
          }
          break;
        case "girasol":
          for (let i = 0; i < P; i++) almendra(x, r * 1.08, r * 0.2, (i / P) * Math.PI * 2, i % 2 ? sp.c2 : sp.c);
          elipse(x, 0, 0, r * 0.46, r * 0.46, 0, sp.k);
          x.fillStyle = "#3d2412";
          for (let i = 0; i < 18; i++) {
            const a = i * 2.399963, d = r * 0.4 * Math.sqrt((i + 0.5) / 18);
            x.beginPath();
            x.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.04, 0, Math.PI * 2);
            x.fill();
          }
          break;
        case "pasionaria":
          for (let i = 0; i < P; i++) {
            const a = (i / P) * Math.PI * 2;
            elipse(x, Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.5, r * 0.18, a, sp.c);
          }
          x.lineWidth = 1.6;
          for (let i = 0; i < 36; i++) {
            const a = (i / 36) * Math.PI * 2;
            x.strokeStyle = i % 2 ? sp.c2 : "#5f3dc4";
            x.beginPath();
            x.moveTo(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24);
            x.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66);
            x.stroke();
          }
          elipse(x, 0, 0, r * 0.18, r * 0.18, 0, sp.k);
          break;
        case "orquidea":
          [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6].forEach((a) => almendra(x, r * 0.95, r * 0.26, a, sp.c));
          elipse(x, -r * 0.38, -r * 0.12, r * 0.42, r * 0.3, -0.5, sp.c);
          elipse(x, r * 0.38, -r * 0.12, r * 0.42, r * 0.3, 0.5, sp.c);
          elipse(x, 0, r * 0.34, r * 0.36, r * 0.3, 0, sp.c2);
          elipse(x, 0, r * 0.26, r * 0.08, r * 0.08, 0, sp.k);
          elipse(x, 0, -r * 0.04, r * 0.13, r * 0.13, 0, "#fff");
          break;
        case "tulipan":
          x.fillStyle = sp.c2;
          x.beginPath();
          x.moveTo(-r * 0.7, -r * 0.2);
          x.quadraticCurveTo(-r * 0.75, r * 0.8, 0, r * 0.8);
          x.quadraticCurveTo(r * 0.75, r * 0.8, r * 0.7, -r * 0.2);
          x.lineTo(r * 0.35, r * 0.1);
          x.lineTo(0, -r * 0.55);
          x.lineTo(-r * 0.35, r * 0.1);
          x.closePath();
          x.fill();
          x.fillStyle = sp.c;
          x.beginPath();
          x.moveTo(-r * 0.45, -r * 0.45);
          x.quadraticCurveTo(-r * 0.55, r * 0.75, 0, r * 0.78);
          x.quadraticCurveTo(r * 0.55, r * 0.75, r * 0.45, -r * 0.45);
          x.quadraticCurveTo(r * 0.2, -r * 0.1, 0, -r * 0.7);
          x.quadraticCurveTo(-r * 0.2, -r * 0.1, -r * 0.45, -r * 0.45);
          x.fill();
          break;
        case "campana":
          // 2 campanitas colgando de un arco
          x.strokeStyle = "#2f8a3d";
          x.lineWidth = 3;
          x.beginPath();
          x.moveTo(0, r * 0.1);
          x.quadraticCurveTo(r * 0.2, -r * 0.7, r * 0.75, -r * 0.35);
          x.moveTo(0, r * 0.1);
          x.quadraticCurveTo(-r * 0.2, -r * 0.6, -r * 0.7, -r * 0.2);
          x.stroke();
          [[r * 0.75, -r * 0.35, 1], [-r * 0.7, -r * 0.2, 0.85]].forEach(([bx, by, e]) => {
            x.save();
            x.translate(bx, by);
            x.scale(e, e);
            x.fillStyle = sp.c;
            x.beginPath();
            x.moveTo(-r * 0.12, 0);
            x.quadraticCurveTo(-r * 0.5, r * 0.25, -r * 0.48, r * 0.85);
            x.quadraticCurveTo(-r * 0.32, r * 0.72, -r * 0.16, r * 0.88);
            x.quadraticCurveTo(0, r * 0.72, r * 0.16, r * 0.88);
            x.quadraticCurveTo(r * 0.32, r * 0.72, r * 0.48, r * 0.85);
            x.quadraticCurveTo(r * 0.5, r * 0.25, r * 0.12, 0);
            x.closePath();
            x.fill();
            elipse(x, 0, r * 0.82, r * 0.18, r * 0.08, 0, sp.c2);
            x.strokeStyle = sp.k;
            x.lineWidth = 2;
            x.beginPath();
            x.moveTo(0, r * 0.7);
            x.lineTo(0, r * 1.05);
            x.stroke();
            x.restore();
          });
          break;
        case "espiga":
          for (let i = 0; i < P; i++) {
            const yy = sp.cuelga ? r * 0.15 * i : -r * 0.2 * i;
            const lado = i % 2 ? 1 : -1;
            elipse(x, lado * r * 0.16, yy, r * 0.22 * (1 - i / (P * 1.6)), r * 0.16, lado * 0.5, i % 3 ? sp.c : sp.c2);
          }
          elipse(x, 0, sp.cuelga ? r * 0.15 * P : -r * 0.2 * P, r * 0.12, r * 0.12, 0, sp.c2);
          break;
      }
    }

    function brillito(x, cx, cy, t) {
      x.save();
      x.translate(cx, cy);
      x.fillStyle = "#fff7b0";
      x.shadowColor = "#ffe066";
      x.shadowBlur = 10;
      x.beginPath();
      x.moveTo(0, -t);
      x.quadraticCurveTo(0, 0, t, 0);
      x.quadraticCurveTo(0, 0, 0, t);
      x.quadraticCurveTo(0, 0, -t, 0);
      x.quadraticCurveTo(0, 0, 0, -t);
      x.fill();
      x.restore();
    }

    function dibujarFlor(x, it, t) {
      const ts = facil(lim(t / 0.6));               // tallo crece primero
      const th = rebote(lim((t - 0.35) / 0.65));    // luego se abre la flor
      const topX = it.x + it.lean, topY = it.b - it.tallo * ts;
      // tallo
      x.strokeStyle = "#2f8a3d";
      x.lineWidth = 5;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(it.x, it.b);
      x.quadraticCurveTo(it.x - it.lean * 0.6, it.b - it.tallo * ts * 0.5, topX, topY);
      x.stroke();
      // hojas
      if (ts > 0.5) {
        const hy = it.b - it.tallo * 0.42;
        const e = lim((ts - 0.5) * 2);
        elipse(x, it.x - 11 * e, hy, 13 * e, 5.5 * e, -0.5, "#3fa34d");
        if (it.tallo > 80) elipse(x, it.x + 11 * e, hy - 18, 12 * e, 5 * e, 0.5, "#4fb35a");
      }
      if (th <= 0) return;
      x.save();
      x.translate(topX, topY);
      x.rotate(it.rot);
      x.scale(th, th);
      cabeza(x, it.sp, it.r);
      x.restore();
      if (it.brillo && th > 0.9) brillito(x, it.hx + it.r * 0.9, it.hy - it.r * 0.8, 9);
    }

    function dibujarPequeno(x, it, t) {
      const e = rebote(lim(t));
      if (e <= 0) return;
      x.save();
      x.translate(it.x, it.tipo === "espacio" || it.tipo === "seta" || it.tipo === "arbusto" ? it.base : it.y);
      x.scale(e * it.s, e * it.s);
      switch (it.tipo) {
        case "espacio":
          if (it.var < 0.55) {
            x.strokeStyle = "#3f9b4a";
            x.lineWidth = 3.4;
            x.lineCap = "round";
            for (let k = -2; k <= 2; k++) {
              x.beginPath();
              x.moveTo(k * 5, 0);
              x.quadraticCurveTo(k * 7, -14, k * 10 + 2, -22 - (k % 2 ? 0 : 6));
              x.stroke();
            }
          } else {
            elipse(x, -8, -5, 11, 7, 0, "#9aa5b1");
            elipse(x, 9, -4, 8, 5.5, 0, "#b8c2cc");
            elipse(x, -11, -8, 3.5, 2, 0, "rgba(255,255,255,.6)");
          }
          break;
        case "seta": {
          const colores = ["#e03131", "#f08c00", "#ae3ec9", "#1971c2", "#e64980", "#2b8a3e", "#c92a2a", "#5f3dc4", "#d9480f", "#0b7285"];
          x.fillStyle = "#fff4e6";
          redondo(x, -6, -24, 12, 24, 5);
          x.fill();
          x.fillStyle = colores[it.n];
          x.beginPath();
          x.ellipse(0, -24, 24, 18, 0, Math.PI, 0);
          x.closePath();
          x.fill();
          x.fillStyle = "#fff";
          for (let k = 0; k < it.n; k++) {
            const a = Math.PI + ((k + 0.5) / it.n) * Math.PI;
            const d = k % 2 ? 9 : 15;
            x.beginPath();
            x.arc(Math.cos(a) * d, -24 + Math.sin(a) * d * 0.75, 2.6, 0, Math.PI * 2);
            x.fill();
          }
          break;
        }
        case "piedrita":
          elipse(x, 0, 0, 10, 7, 0, "#868e96");
          elipse(x, -3, -3, 3, 2, 0, "rgba(255,255,255,.5)");
          break;
        case "piedras2":
          elipse(x, -7, 0, 8, 6, 0, "#868e96");
          elipse(x, 8, -2, 6, 5, 0, "#adb5bd");
          break;
        case "hoja":
          x.rotate(it.rot + 0.6);
          elipse(x, 0, 0, 13, 6, 0, "#e8590c");
          x.strokeStyle = "#a63e00";
          x.lineWidth = 1.2;
          x.beginPath();
          x.moveTo(-12, 0);
          x.lineTo(12, 0);
          x.stroke();
          break;
        case "tronco":
          x.fillStyle = "#8d5a2b";
          redondo(x, -20, -9, 40, 16, 7);
          x.fill();
          elipse(x, 18, -1, 6, 8, 0, "#d9a066");
          elipse(x, 18, -1, 2.5, 3.5, 0, "#8d5a2b");
          break;
        case "arbusto":
          elipse(x, -10, -12, 14, 12, 0, "#2f9e44");
          elipse(x, 9, -13, 13, 12, 0, "#37b24d");
          elipse(x, 0, -22, 13, 12, 0, "#40c057");
          break;
        case "caracol":
          elipse(x, 4, 0, 18, 5, 0, "#e9c46a");
          x.strokeStyle = "#e9c46a";
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(18, -2);
          x.lineTo(22, -12);
          x.stroke();
          elipse(x, -2, -12, 12, 12, 0, "#bc6c25");
          x.strokeStyle = "#7f4f24";
          x.lineWidth = 2;
          x.beginPath();
          for (let a = 0; a < 12; a += 0.3) x.lineTo(-2 + Math.cos(a) * a * 0.9, -12 + Math.sin(a) * a * 0.9);
          x.stroke();
          break;
        case "mariposa": {
          x.rotate(it.rot);
          const tonos = ["#ff922b", "#4dabf7", "#f06595", "#fcc419", "#845ef7"];
          const col = tonos[Math.floor(it.var * tonos.length)];
          elipse(x, -9, -6, 10, 13, -0.5, col);
          elipse(x, 9, -6, 10, 13, 0.5, col);
          elipse(x, -7, 8, 7, 8, 0.4, col);
          elipse(x, 7, 8, 7, 8, -0.4, col);
          elipse(x, -9, -7, 4, 5, -0.5, "rgba(255,255,255,.55)");
          elipse(x, 9, -7, 4, 5, 0.5, "rgba(255,255,255,.55)");
          elipse(x, 0, 0, 2.6, 13, 0, "#343a40");
          break;
        }
        case "luciernaga": {
          const g = x.createRadialGradient(0, 0, 1, 0, 0, 18);
          g.addColorStop(0, "rgba(255,245,150,1)");
          g.addColorStop(1, "rgba(255,245,150,0)");
          x.fillStyle = g;
          x.beginPath();
          x.arc(0, 0, 18, 0, Math.PI * 2);
          x.fill();
          elipse(x, 0, 0, 4, 4, 0, "#fff3bf");
          break;
        }
        default: // estrellita (cualquier otro símbolo o emoji)
          brillito(x, 0, 0, 13);
      }
      x.restore();
    }

    /* Dibuja todo el jardín en un contexto ya escalado a unidades lógicas */
    function escena(x, plano, ahora, opciones = {}) {
      const H = TOP + plano.filas * RH + BOTTOM;
      fondo(x, H, plano.filas, true);
      if (!plano.items.length) {
        x.textAlign = "center";
        x.fillStyle = "rgba(29,74,44,.75)";
        x.font = "700 30px Nunito, system-ui, sans-serif";
        x.fillText("Escribe y tu jardín empieza a crecer 🌱", L / 2, TOP + RH - 90);
      }
      // primero lo del suelo y luego las flores, renglón por renglón
      let animando = false;
      for (let f = 0; f < plano.filas; f++) {
        for (const it of plano.items) {
          if (it.fila !== f) continue;
          const t = opciones.sinAnimacion ? 1 : lim((ahora - (nacimientos.get(it.key) ?? -1e9)) / 650);
          if (t < 1) animando = true;
          if (it.tipo === "flor") dibujarFlor(x, it, t);
          else dibujarPequeno(x, it, t);
        }
      }
      return { H, animando };
    }

    /* =========================== INTERFAZ =========================== */
    const st = Object.assign({ texto: "", mensajeVisto: false }, ctx.data.get());
    const nacimientos = new Map();      // key → instante en que apareció (para crecer)
    let plano = distribuir("");
    let raf = 0;

    const input = el("input", {
      class: "d10-input", type: "text", maxlength: String(MAX), placeholder: cfg.placeholder,
      "aria-label": "Escribe una frase para tu jardín", autocomplete: "off", autocapitalize: "off", spellcheck: "false"
    });
    const contador = el("span", { class: "d10-contador" }, `0/${MAX}`);
    const ultima = el("span", { class: "d10-ultima", "aria-live": "polite" }, "");
    const canvas = el("canvas", { class: "d10-canvas", role: "img", "aria-label": "Jardín de flores" });
    const bajar = el("button", { class: "btn btn-primario d10-bajar", type: "button" }, "Descargar mi jardín (PNG) 📥");
    const borrar = el("button", { class: "btn d10-borrar", type: "button" }, "Empezar de nuevo");
    const final = el("div", { class: "tarjeta d10-final", hidden: true }, el("p", {}, cfg.mensajeFinal));

    // Diccionario de flores (para curiosear qué flor es cada letra)
    const dicc = el("details", { class: "d10-dicc" },
      el("summary", {}, "🌼 ¿Qué flor es cada letra?"),
      el("div", { class: "d10-dicc-lista" },
        Object.entries(ESPECIES).map(([l, sp]) => el("span", {}, el("b", {}, l.toUpperCase()), " " + sp.n)),
        el("span", {}, el("b", {}, "0–9"), " hongos"),
        el("span", {}, el("b", {}, "␣"), " pasto o piedritas"),
        el("span", {}, el("b", {}, "! ?"), " mariposa, caracol"),
        el("span", {}, el("b", {}, ". , -"), " piedrita, hojita, tronco")
      ));

    container.append(
      el("p", { class: "d10-intro" }, cfg.intro),
      el("div", { class: "d10-barra" }, input, el("div", { class: "d10-info" }, ultima, contador)),
      el("div", { class: "d10-lienzo" }, canvas),
      final,
      el("div", { class: "d10-acciones" }, bajar, borrar),
      dicc
    );

    function pintar() {
      const ancho = canvas.clientWidth || 340;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const H = TOP + plano.filas * RH + BOTTOM;
      const escala = (ancho / L) * dpr;
      const w = Math.round(L * escala), h = Math.round(H * escala);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        canvas.style.height = Math.round(H * (ancho / L)) + "px";
      }
      const x = canvas.getContext("2d");
      x.setTransform(escala, 0, 0, escala, 0, 0);
      x.clearRect(0, 0, L, H);
      const { animando } = escena(x, plano, performance.now());
      raf = animando ? requestAnimationFrame(pintar) : 0;
    }

    function pedirPintar() { if (!raf) raf = requestAnimationFrame(pintar); }

    function nombreDe(ch) {
      const c = clasificar(ch);
      if (c.tipo === "flor") return `${ch} → ${c.sp.n}${c.brillo ? " ✨" : ""}`;
      if (c.tipo === "seta") return `${ch} → hongo con ${c.n} ${c.n === 1 ? "punto" : "puntos"}`;
      return `${ch === " " ? "espacio" : ch} → ${NOMBRES_EXTRA[c.tipo] || "estrellita"}`;
    }

    let guardado = 0;
    function actualizar(texto, conAnimacion) {
      texto = [...texto].slice(0, MAX).join("");
      const ahora = performance.now();
      const antes = new Set(plano.items.map((i) => i.key));
      plano = distribuir(texto);
      plano.items.forEach((it) => {
        if (!nacimientos.has(it.key) || !antes.has(it.key)) nacimientos.set(it.key, conAnimacion ? ahora : -1e9);
      });
      const chars = [...texto];
      contador.textContent = `${chars.length}/${MAX}`;
      ultima.textContent = chars.length ? nombreDe(chars[chars.length - 1]) : "";
      // mensaje final después de N letras
      const letras = chars.filter((c) => clasificar(c).tipo === "flor").length;
      if (!st.mensajeVisto && letras >= (cfg.letrasParaMensaje || 10)) {
        st.mensajeVisto = true;
        final.hidden = false;
        final.classList.add("aparecer");
        confettiFrom(final, 70);
      }
      st.texto = texto;
      clearTimeout(guardado);
      guardado = setTimeout(() => ctx.data.set(st), 400);
      pedirPintar();
    }

    input.addEventListener("input", () => actualizar(input.value, true));

    borrar.addEventListener("click", () => {
      input.value = "";
      actualizar("", false);
      input.focus();
    });

    bajar.addEventListener("click", () => {
      if (!plano.items.length) { toast("Escribe algo primero 🌱"); input.focus(); return; }
      descargarCanvas(exportar(), "jardin-de-" + NOMBRE.toLowerCase());
    });

    /* Imagen para descargar: el jardín completo + la frase abajo */
    function exportar() {
      const ANCHO = 1600;
      const k = ANCHO / L;
      const Hj = TOP + plano.filas * RH + BOTTOM;
      // medir la frase para el pie
      const tmp = document.createElement("canvas").getContext("2d");
      tmp.font = "italic 600 34px Nunito, system-ui, sans-serif";
      const lineas = [];
      let linea = "";
      for (const palabra of ("«" + st.texto + "»").split(" ")) {
        const prueba = linea ? linea + " " + palabra : palabra;
        if (tmp.measureText(prueba).width > L - 2 * MARGEN && linea) { lineas.push(linea); linea = palabra; }
        else linea = prueba;
      }
      lineas.push(linea);
      const PIE = 70 + lineas.length * 46 + 60;
      const c = document.createElement("canvas");
      c.width = ANCHO;
      c.height = Math.round((Hj + PIE) * k);
      const x = c.getContext("2d");
      x.scale(k, k);
      escena(x, plano, 0, { sinAnimacion: true });
      // pie con la frase
      x.fillStyle = "#fffaf0";
      x.fillRect(0, Hj, L, PIE);
      x.fillStyle = "#7a5233";
      x.fillRect(0, Hj, L, 6);
      x.textAlign = "center";
      x.fillStyle = "#3a2a1a";
      x.font = "italic 600 34px Nunito, system-ui, sans-serif";
      lineas.forEach((l, i) => x.fillText(l, L / 2, Hj + 70 + i * 46));
      x.font = "600 20px Nunito, system-ui, sans-serif";
      x.fillStyle = "#8a7a66";
      x.fillText(`Calendario de No Adviento · ${ctx.ui.fechaCorta(ctx.hoy)}`, L / 2, Hj + PIE - 28);
      return c;
    }

    // Estado inicial
    input.value = st.texto;
    if (st.mensajeVisto) final.hidden = false;
    actualizar(st.texto, false);
    const alRedimensionar = () => {
      const nuevo = anchoLogico();
      if (nuevo !== L) { L = nuevo; actualizar(st.texto, false); }
      else pedirPintar();
    };
    window.addEventListener("resize", alRedimensionar);
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(pedirPintar);

    // Exponer para pruebas desde la consola: Advent.jardin.probar("hola mundo")
    Advent.jardin = { probar: (t) => { input.value = t; actualizar(t, false); }, exportar, plano: () => plano, ancho: () => L };

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(guardado);
      ctx.data.set(st);
      window.removeEventListener("resize", alRedimensionar);
    };
  }
});
