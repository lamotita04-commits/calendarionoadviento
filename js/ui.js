/* =====================================================================
   ui.js — Ayudas de interfaz: crear elementos, toasts, confeti,
   overlay de entrada y carga de scripts de los regalos.
   ===================================================================== */

window.Advent = window.Advent || {};

(function () {
  const UI = {};

  /* Crea un elemento de forma cómoda:
     UI.el("button", { class: "btn", onclick: fn, "aria-label": "x" }, "Texto", otroNodo) */
  UI.el = function (tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "style" && typeof v === "object") {
        for (const [p, val] of Object.entries(v)) {
          if (p.startsWith("--")) node.style.setProperty(p, val); // variables CSS
          else node.style[p] = val;
        }
      }
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) {
      if (c === undefined || c === null || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  };

  UI.sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  UI.reducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Botón "← Volver" estándar */
  UI.backButton = function (href, label) {
    return UI.el("a", { class: "btn-volver", href, "aria-label": label || "Volver" }, "← ", label || "Volver");
  };

  /* ---------- Toasts ---------- */
  UI.toast = function (msg, ms = 3200) {
    const box = document.getElementById("toasts");
    if (!box) return;
    const t = UI.el("div", { class: "toast" }, msg);
    box.append(t);
    requestAnimationFrame(() => t.classList.add("visible"));
    setTimeout(() => {
      t.classList.remove("visible");
      setTimeout(() => t.remove(), 400);
    }, ms);
  };

  /* ---------- Confeti (DOM, sin librerías) ----------
     x, y: punto de origen en píxeles de la ventana (por defecto, el centro) */
  UI.confetti = function (x, y, cantidad = 60) {
    if (UI.reducedMotion()) return;
    x = x ?? window.innerWidth / 2;
    y = y ?? window.innerHeight / 2;
    const colores = ["#ffcf5c", "#ff7a8a", "#7ad7ff", "#9dff9a", "#d5a6ff", "#ffffff"];
    const capa = UI.el("div", { class: "confeti-capa", "aria-hidden": "true" });
    document.body.append(capa);
    for (let i = 0; i < cantidad; i++) {
      const p = UI.el("i", { class: "confeti" });
      const ang = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 220;
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.background = colores[i % colores.length];
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist - 120 + "px");
      p.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
      p.style.animationDelay = Math.random() * 120 + "ms";
      capa.append(p);
    }
    setTimeout(() => capa.remove(), 1800);
  };

  /* Confeti desde el centro de un elemento */
  UI.confettiFrom = function (elemento, cantidad) {
    const r = elemento.getBoundingClientRect();
    UI.confetti(r.left + r.width / 2, r.top + r.height / 2, cantidad);
  };

  /* Imagen con plan B: si el archivo no existe, muestra un emoji grande */
  UI.imagen = function (src, alt, emojiRespaldo = "🎁", clase = "") {
    const caja = UI.el("div", { class: "img-caja " + clase });
    const respaldo = () => {
      caja.innerHTML = "";
      caja.classList.add("img-respaldo");
      caja.append(UI.el("span", { "aria-hidden": "true" }, emojiRespaldo));
    };
    if (!src) { respaldo(); return caja; }
    const img = UI.el("img", { src, alt: alt || "", loading: "lazy", decoding: "async" });
    img.addEventListener("error", respaldo, { once: true });
    caja.append(img);
    return caja;
  };

  /* ---------- Carga de scripts de regalos (una sola vez cada uno) ----------
     Usamos <script> clásico y no "import" porque los módulos ES no funcionan
     al abrir index.html con doble clic (file://). Así funciona en ambos. */
  const cacheScripts = {};
  UI.loadScript = function (src) {
    if (cacheScripts[src]) return cacheScripts[src];
    cacheScripts[src] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        delete cacheScripts[src];
        s.remove();
        reject(new Error("No se pudo cargar " + src));
      };
      document.head.append(s);
    });
    return cacheScripts[src];
  };

  /* ---------- Overlay de entrada ----------
     Sirve para dos cosas:
       1) el clic desbloquea el audio (los navegadores bloquean el autoplay)
       2) pide la clave (si hay passwordHash y aún no se ha acertado)
     Devuelve una promesa que se resuelve al entrar. */
  UI.entrada = function () {
    const C = window.CONFIG;
    const S = Advent.State;
    const overlay = document.getElementById("overlay-entrada");
    const form = document.getElementById("form-entrada");
    const campo = document.getElementById("campo-clave");
    const input = document.getElementById("clave");
    const error = document.getElementById("entrada-error");

    document.getElementById("entrada-titulo").textContent = C.titulo;
    overlay.querySelector(".overlay-sub").textContent = C.subtitulo;
    document.getElementById("pista").textContent = C.passwordHint ? "Pista: " + C.passwordHint : "";

    const pideClave = Boolean(C.passwordHash) && !S.get().unlocked;
    campo.hidden = !pideClave;
    overlay.classList.add("visible");
    setTimeout(() => (pideClave ? input : form.querySelector("button")).focus(), 60);

    return new Promise((resolve) => {
      form.addEventListener("submit", function enviar(e) {
        e.preventDefault();
        if (pideClave && !S.checkPassword(input.value)) {
          error.hidden = false;
          error.textContent = "Esa no es 🙃 Revisa la pista.";
          form.classList.remove("temblor");
          void form.offsetWidth; // reinicia la animación
          form.classList.add("temblor");
          input.select();
          return;
        }
        if (pideClave) S.setUnlocked(true);
        form.removeEventListener("submit", enviar);
        overlay.classList.add("saliendo");
        setTimeout(() => {
          overlay.classList.remove("visible", "saliendo");
          overlay.hidden = true;
        }, 600);
        resolve();
      });
    });
  };

  Advent.UI = UI;
})();
