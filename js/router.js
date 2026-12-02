/* =====================================================================
   router.js — Router por hash (#/...).
   Rutas:
     #/            hub
     #/rango/:id   días de un rango (1, 11, 21, 31)
     #/dia/:n      regalo del día n (o pantalla de bloqueo si no toca)
     #/rasca       rasca y gana
     #/especial    regalo final (desde specialDate)
     #/caja        caja fuerte
   Al cambiar de vista: llama al cleanup() de la anterior, quita el
   silencio forzado del audio y hace un fundido suave.
   ===================================================================== */

window.Advent = window.Advent || {};

(function () {
  const R = {};
  let limpiar = null;   // cleanup de la vista actual
  let token = 0;        // aumenta en cada navegación; sirve para cancelar cargas viejas
  let rutaActual = "";

  R.token = () => token;
  R.current = () => rutaActual;

  function resolver(ruta) {
    const V = Advent.Views;
    const S = Advent.State;
    let m;
    if (ruta === "/" || ruta === "") {
      return S.phase() === "antes" ? (c) => V.cuentaRegresiva(c) : (c) => V.hub(c);
    }
    if ((m = ruta.match(/^\/rango\/(\d+)\/?$/))) return (c) => V.rango(c, Number(m[1]));
    if ((m = ruta.match(/^\/dia\/(\d+)\/?$/))) return (c, t) => V.dia(c, Number(m[1]), t);
    if (/^\/rasca\/?$/.test(ruta)) return (c, t) => V.rasca(c, t);
    if (/^\/especial\/?$/.test(ruta)) return (c, t) => V.especial(c, t);
    if (/^\/caja\/?$/.test(ruta)) return (c) => V.caja(c);
    return (c) => V.noEncontrado(c);
  }

  async function navegar() {
    const ruta = decodeURIComponent(location.hash.replace(/^#/, "")) || "/";
    const mio = ++token;
    const vista = document.getElementById("view");

    // 1) salir de la vista anterior
    vista.classList.add("saliendo");
    if (typeof limpiar === "function") {
      try { limpiar(); } catch (e) { console.error("cleanup:", e); }
    }
    limpiar = null;
    await Advent.UI.sleep(rutaActual ? 220 : 0);
    if (mio !== token) return; // llegó otra navegación mientras tanto

    // 2) preparar la nueva
    rutaActual = ruta;
    vista.innerHTML = "";
    Advent.Audio.setForcedMute(false);
    window.scrollTo(0, 0);
    vista.classList.remove("saliendo");
    vista.classList.add("entrando");
    requestAnimationFrame(() => requestAnimationFrame(() => vista.classList.remove("entrando")));

    // 3) pintar
    try {
      const resultado = await resolver(ruta)(vista, mio);
      if (mio !== token) {
        if (typeof resultado === "function") resultado(); // llegó tarde: limpiar enseguida
        return;
      }
      limpiar = typeof resultado === "function" ? resultado : null;
    } catch (e) {
      console.error(e);
      vista.append(Advent.UI.el("p", { class: "tarjeta error" }, "Algo salió mal al abrir esta vista 😵"));
    }
    vista.focus({ preventScroll: true });
  }

  R.start = function () {
    window.addEventListener("hashchange", navegar);
    navegar();
  };

  /* Vuelve a pintar la vista actual (p. ej. cuando cambia el día) */
  R.refresh = () => navegar();

  R.go = (hash) => {
    if (location.hash === hash) navegar();
    else location.hash = hash;
  };

  Advent.Router = R;
})();
