/* =====================================================================
   PLANTILLA para un día nuevo.
   1) Copia este archivo como js/gifts/dia-07.js (dos cifras, minúsculas).
   2) Cambia el 7 de registerGift(7, …) por tu día.
   3) En js/config.js añade:
        7: { type: "module", title: "Mi regalo", file: "js/gifts/dia-07.js", mute: false },
      Todo lo que pongas en esa entrada te llega en ctx.config.

   Lo que recibes:
     container  → el <div> donde dibujas tu regalo
     ctx.config → la entrada de este día en config.js
     ctx.ui     → ayudas: el(), toast(), confetti(), confettiFrom(), imagen(), sleep()
     ctx.audio  → AudioManager (p. ej. ctx.audio.setForcedMute(true))
     ctx.data   → ctx.data.get() / ctx.data.set(valor): se guarda en el navegador
     ctx.day    → el número del día

   Devuelve (opcional) una función de limpieza: el router la llama al salir
   (para parar timers, listeners de window, animaciones, videos…).
   ===================================================================== */

Advent.registerGift(7, {
  render(container, ctx) {
    const { el, confettiFrom } = ctx.ui;

    const boton = el("button", { class: "btn", type: "button" }, "Tócame");
    const texto = el("p", { class: "texto-regalo" }, ctx.config.texto || "Hola 👋");
    container.append(el("div", { class: "tarjeta aparecer" }, texto, boton));

    boton.addEventListener("click", () => {
      confettiFrom(boton);
      ctx.data.set({ tocado: true });
    });

    const intervalo = setInterval(() => {}, 1000); // ejemplo de algo que hay que limpiar

    return () => clearInterval(intervalo);
  }
});
