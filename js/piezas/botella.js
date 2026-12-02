/* =====================================================================
   piezas/botella.js — Botella flotando en el mar, con un papel adentro.
   Es una pieza reutilizable (el día 2 la usa; puede volver a salir en
   otros lugares del calendario).

   const b = Advent.Piezas.botella({ ayuda, alAbrir });
   contenedor.append(b.nodo);
     ayuda:   texto pequeño debajo ("Toca la botella…")
     alAbrir: función que se llama cuando el papel ya salió
   b.abrir() la abre por código.
   ===================================================================== */

window.Advent = window.Advent || {};
Advent.Piezas = Advent.Piezas || {};

Advent.Piezas.botella = function ({ ayuda = "Toca la botella", alAbrir } = {}) {
  const el = Advent.UI.el;
  let abierta = false;

  const botella = el("button", { class: "botella", type: "button", "aria-label": "Destapar la botella" },
    el("span", { class: "botella-corcho" }),
    el("span", { class: "botella-cuello" }),
    el("span", { class: "botella-cuerpo" },
      el("span", { class: "botella-papel" }),
      el("span", { class: "botella-brillo" })
    )
  );

  const olas = el("div", { class: "mar-olas", "aria-hidden": "true" },
    el("span", { class: "ola o1" }), el("span", { class: "ola o2" }), el("span", { class: "ola o3" }));

  const texto = el("p", { class: "botella-ayuda" }, ayuda);
  const nodo = el("div", { class: "botella-escena" }, olas, botella, texto);

  function abrir() {
    if (abierta) return;
    abierta = true;
    botella.disabled = true;
    nodo.classList.add("abierta");
    texto.textContent = "¡Pop! 🍾";
    setTimeout(() => alAbrir && alAbrir(), 1100);
  }

  botella.addEventListener("click", abrir);
  return { nodo, abrir };
};
