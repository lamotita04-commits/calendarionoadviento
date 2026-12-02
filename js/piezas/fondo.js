/* =====================================================================
   piezas/fondo.js — Fondo de pantalla navideño para celular (1080×1920).
   Ilustración original: cielo, luna, estrellas, pinos, nieve y el nombre.
   Advent.Piezas.fondo({ nombre, pie }) → <canvas>
   ===================================================================== */

window.Advent = window.Advent || {};
Advent.Piezas = Advent.Piezas || {};

(function () {
  // Aleatorio con semilla: el fondo sale igual cada vez que se genera
  function semilla(s) {
    return function () {
      s |= 0; s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  Advent.Piezas.fondo = function ({ nombre = "JJ", pie = "Calendario de No Adviento · 2026" } = {}) {
    const W = 1080, H = 1920;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d");
    const r = semilla(1210);

    // Cielo
    const cielo = x.createLinearGradient(0, 0, 0, H);
    cielo.addColorStop(0, "#070b26");
    cielo.addColorStop(0.45, "#1d2470");
    cielo.addColorStop(0.75, "#5a3d93");
    cielo.addColorStop(1, "#a7739f");
    x.fillStyle = cielo;
    x.fillRect(0, 0, W, H);

    // Aurora suave
    x.save();
    x.filter = "blur(60px)";
    x.globalAlpha = 0.35;
    x.fillStyle = "#43e0b0";
    x.beginPath();
    x.ellipse(300, 520, 520, 140, -0.3, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#8a6bff";
    x.beginPath();
    x.ellipse(820, 420, 420, 120, 0.25, 0, Math.PI * 2);
    x.fill();
    x.restore();

    // Estrellas
    for (let i = 0; i < 260; i++) {
      const sx = r() * W, sy = r() * H * 0.7, t = r() * 2.4 + 0.6;
      x.globalAlpha = 0.4 + r() * 0.6;
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(sx, sy, t, 0, Math.PI * 2);
      x.fill();
    }
    x.globalAlpha = 1;
    // Unas cuantas estrellas de 4 puntas
    for (let i = 0; i < 7; i++) estrella4(x, 80 + r() * (W - 160), 120 + r() * 900, 10 + r() * 14);

    // Luna
    const lg = x.createRadialGradient(800, 300, 10, 820, 320, 130);
    lg.addColorStop(0, "#fffdf0");
    lg.addColorStop(1, "#f1e3b0");
    x.shadowColor = "rgba(255,240,190,.7)";
    x.shadowBlur = 90;
    x.fillStyle = lg;
    x.beginPath();
    x.arc(820, 320, 120, 0, Math.PI * 2);
    x.fill();
    x.shadowBlur = 0;

    // Colinas nevadas
    colina(x, W, H, 1450, "#2b2a6b", r);
    colina(x, W, H, 1560, "#dfe8ff", r);
    colina(x, W, H, 1700, "#f4f7ff", r);

    // Pinos
    for (let i = 0; i < 9; i++) {
      const px = -40 + i * 140 + r() * 60;
      pino(x, px, 1600 + r() * 60, 180 + r() * 140);
    }

    // Nieve
    x.fillStyle = "#fff";
    for (let i = 0; i < 220; i++) {
      x.globalAlpha = 0.35 + r() * 0.6;
      x.beginPath();
      x.arc(r() * W, r() * H, 1.5 + r() * 4, 0, Math.PI * 2);
      x.fill();
    }
    x.globalAlpha = 1;

    // Nombre (zona media: no lo tapa el reloj del celular)
    x.textAlign = "center";
    x.shadowColor = "rgba(255,207,92,.75)";
    x.shadowBlur = 50;
    const tg = x.createLinearGradient(0, 900, 0, 1160);
    tg.addColorStop(0, "#fff6d8");
    tg.addColorStop(1, "#ffcf5c");
    x.fillStyle = tg;
    const tam = nombre.length <= 4 ? 300 : Math.max(140, 300 - (nombre.length - 4) * 30);
    x.font = `700 ${tam}px Fredoka, 'Trebuchet MS', sans-serif`;
    x.fillText(nombre, W / 2, 1120);
    x.shadowBlur = 0;
    x.font = "700 44px Nunito, system-ui, sans-serif";
    x.fillStyle = "rgba(255,255,255,.85)";
    x.fillText("✦  Navidad 2026  ✦", W / 2, 1210);

    x.font = "600 34px Nunito, system-ui, sans-serif";
    x.fillStyle = "rgba(40,40,80,.75)";
    x.fillText(pie, W / 2, H - 80);
    return c;
  };

  function estrella4(x, cx, cy, t) {
    x.save();
    x.fillStyle = "#fff";
    x.shadowColor = "#fff";
    x.shadowBlur = 20;
    x.beginPath();
    x.moveTo(cx, cy - t);
    x.quadraticCurveTo(cx, cy, cx + t, cy);
    x.quadraticCurveTo(cx, cy, cx, cy + t);
    x.quadraticCurveTo(cx, cy, cx - t, cy);
    x.quadraticCurveTo(cx, cy, cx, cy - t);
    x.fill();
    x.restore();
  }

  function colina(x, W, H, y, color, r) {
    x.fillStyle = color;
    x.beginPath();
    x.moveTo(0, H);
    x.lineTo(0, y + r() * 60);
    x.bezierCurveTo(W * 0.3, y - 80 - r() * 60, W * 0.6, y + 60, W, y - 20 - r() * 40);
    x.lineTo(W, H);
    x.closePath();
    x.fill();
  }

  function pino(x, cx, base, h) {
    const w = h * 0.55;
    x.fillStyle = "#4a2f1e";
    x.fillRect(cx - h * 0.04, base - h * 0.02, h * 0.08, h * 0.14);
    x.fillStyle = "#123a35";
    for (let k = 0; k < 3; k++) {
      const top = base - h + k * h * 0.27;
      const ww = w * (0.55 + k * 0.25);
      x.beginPath();
      x.moveTo(cx, top);
      x.lineTo(cx + ww / 2, top + h * 0.45);
      x.lineTo(cx - ww / 2, top + h * 0.45);
      x.closePath();
      x.fill();
      // nieve en la punta de cada piso
      x.fillStyle = "#f4f7ff";
      x.beginPath();
      x.moveTo(cx, top);
      x.lineTo(cx + ww * 0.12, top + h * 0.1);
      x.lineTo(cx - ww * 0.12, top + h * 0.1);
      x.closePath();
      x.fill();
      x.fillStyle = "#123a35";
    }
  }
})();
