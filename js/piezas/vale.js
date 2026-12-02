/* =====================================================================
   piezas/vale.js — Dibuja un VALE en un <canvas>.
   Se usa en el día 2, el día 7 (pase dorado) y el día 9 (y servirá para
   los vales de días futuros). Como es un canvas, lo que se ve es
   EXACTAMENTE lo que se descarga en PNG.

   Advent.Piezas.vale(datos, { sellado, fecha }) → <canvas>
     datos: { numero, tema, icono, titulo, texto, condiciones, para, de }
     tema: "dorado" | "menta" | "cielo" | "lila" | "coral"
   ===================================================================== */

window.Advent = window.Advent || {};
Advent.Piezas = Advent.Piezas || {};

(function () {
  const TEMAS = {
    dorado: { a: "#fff6d6", b: "#ffd36b", tinta: "#4a3000", acento: "#b07a00" },
    menta:  { a: "#e9fff6", b: "#8fe3c3", tinta: "#0f4434", acento: "#1c8a63" },
    cielo:  { a: "#eaf6ff", b: "#9ccfff", tinta: "#123a5e", acento: "#2a6aa8" },
    lila:   { a: "#f5edff", b: "#c6a6ff", tinta: "#37195e", acento: "#7148c2" },
    coral:  { a: "#fff0ea", b: "#ffae96", tinta: "#5a1d0e", acento: "#c2462a" }
  };

  const W = 1000;          // ancho lógico del vale (px de la imagen descargada)
  const M = 70;            // margen interior
  const TITULO = "700 66px Fredoka, 'Trebuchet MS', system-ui, sans-serif";
  const CUERPO = "600 38px Nunito, system-ui, sans-serif";
  const PEQUE = "italic 600 30px Nunito, system-ui, sans-serif";
  const ETIQ = "800 30px Nunito, system-ui, sans-serif";

  /* Parte un texto en líneas que quepan en "ancho" */
  function lineas(ctx, texto, ancho) {
    const out = [];
    for (const parrafo of String(texto || "").split("\n")) {
      let linea = "";
      for (const palabra of parrafo.split(" ")) {
        const prueba = linea ? linea + " " + palabra : palabra;
        if (ctx.measureText(prueba).width > ancho && linea) {
          out.push(linea);
          linea = palabra;
        } else linea = prueba;
      }
      out.push(linea);
    }
    return out;
  }

  function rectRedondo(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  Advent.Piezas.vale = function (d, op = {}) {
    const t = TEMAS[d.tema] || TEMAS.dorado;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const anchoTexto = W - M * 2;

    // 1) Medir para saber el alto total
    ctx.font = TITULO;
    const lTitulo = lineas(ctx, d.titulo, anchoTexto);
    ctx.font = CUERPO;
    const lTexto = lineas(ctx, d.texto, anchoTexto);
    ctx.font = PEQUE;
    const lCond = d.condiciones ? lineas(ctx, d.condiciones, anchoTexto) : [];

    const yIcono = 250;
    const yTitulo = 400;
    const yTexto = yTitulo + lTitulo.length * 76 + 30;
    const yCorte = yTexto + lTexto.length * 52 + 50;
    const yCond = yCorte + 80;
    const yPie = yCond + (lCond.length ? 46 + lCond.length * 40 + 30 : 10);
    const H = Math.max(1200, yPie + 250);

    canvas.width = W;
    canvas.height = H;
    ctx.textBaseline = "alphabetic";

    // 2) Fondo con degradado y esquinas redondeadas
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, t.a);
    g.addColorStop(1, t.b);
    rectRedondo(ctx, 0, 0, W, H, 46);
    ctx.fillStyle = g;
    ctx.fill();

    // Patrón suave de estrellitas
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = t.acento;
    ctx.font = "34px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let y = 60; y < H; y += 130) {
      for (let x = (y / 130) % 2 ? 60 : 125; x < W; x += 130) ctx.fillText("✦", x, y);
    }
    ctx.restore();

    // Recuadro interior punteado
    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = t.acento;
    rectRedondo(ctx, 26, 26, W - 52, H - 52, 30);
    ctx.stroke();
    ctx.restore();

    // 3) Cabecera: VALE + número
    ctx.fillStyle = t.tinta;
    ctx.textAlign = "left";
    ctx.font = "800 54px Fredoka, 'Trebuchet MS', sans-serif";
    ctx.fillText("V A L E", M, 130);
    ctx.textAlign = "right";
    ctx.font = ETIQ;
    ctx.fillStyle = t.acento;
    ctx.fillText(d.numero || "", W - M, 125);

    // 4) Icono en círculo
    ctx.beginPath();
    ctx.arc(W / 2, yIcono, 92, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = t.acento;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.font = "100px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
    ctx.fillText(d.icono || "🎟️", W / 2, yIcono + 36);

    // 5) Título y texto
    ctx.fillStyle = t.tinta;
    ctx.font = TITULO;
    lTitulo.forEach((l, i) => ctx.fillText(l, W / 2, yTitulo + i * 76));
    ctx.font = CUERPO;
    lTexto.forEach((l, i) => ctx.fillText(l, W / 2, yTexto + i * 52));

    // 6) Línea de corte con "muescas" a los lados
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(0, yCorte, 34, 0, Math.PI * 2);
    ctx.arc(W, yCorte, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.setLineDash([10, 12]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = t.acento;
    ctx.beginPath();
    ctx.moveTo(60, yCorte);
    ctx.lineTo(W - 60, yCorte);
    ctx.stroke();
    ctx.restore();
    ctx.font = "34px system-ui, sans-serif";
    ctx.fillStyle = t.acento;
    ctx.fillText("✂", 90, yCorte + 12);

    // 7) Condiciones (solo si hay)
    let y = yCond;
    if (lCond.length) {
      ctx.font = ETIQ;
      ctx.fillStyle = t.acento;
      ctx.fillText("CONDICIONES", W / 2, y);
      ctx.font = PEQUE;
      ctx.fillStyle = t.tinta;
      lCond.forEach((l, i) => ctx.fillText(l, W / 2, y + 46 + i * 40));
    }

    // 8) Pie: para / de / fecha (a la izquierda) y marca (abajo, centrada)
    ctx.textAlign = "left";
    ctx.font = ETIQ;
    ctx.fillStyle = t.acento;
    ctx.fillText("PARA", M, yPie);
    ctx.fillText("DE", M, yPie + 78);
    ctx.font = "700 40px Nunito, system-ui, sans-serif";
    ctx.fillStyle = t.tinta;
    ctx.fillText(d.para || "", M + 110, yPie);
    ctx.fillText(d.de || "", M + 110, yPie + 78);
    if (op.fecha) {
      ctx.font = "600 28px Nunito, system-ui, sans-serif";
      ctx.fillStyle = t.acento;
      ctx.fillText("Emitido: " + op.fecha, M, yPie + 140);
    }
    ctx.textAlign = "center";
    ctx.font = "700 26px Nunito, system-ui, sans-serif";
    ctx.fillStyle = t.acento;
    ctx.fillText("✦ Calendario de No Adviento ✦", W / 2, H - 52);

    // 9) Sello "OFICIAL" (a la derecha del pie)
    if (op.sellado) dibujarSello(ctx, W - 190, yPie + 50);

    return canvas;
  };

  function dibujarSello(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.24);
    ctx.globalAlpha = 0.88;
    ctx.strokeStyle = "#c62828";
    ctx.fillStyle = "#c62828";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 104, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.font = "800 42px Fredoka, 'Trebuchet MS', sans-serif";
    ctx.fillText("OFICIAL", 0, 14);
    ctx.font = "800 17px Nunito, system-ui, sans-serif";
    ctx.fillText("★ NO ADVIENTO ★", 0, -42);
    ctx.fillText("2026", 0, 56);
    ctx.restore();
  }
})();
