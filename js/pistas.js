/* =====================================================================
   pistas.js — Pistas de los regalos importantes.
   Son solo mensajes que aparecen como recompensa dentro de un regalo.
   - Los textos están en CONFIG.pistas.
   - Cada pista se entrega UNA vez (queda guardada en el navegador).
   - No bloquean ni desbloquean nada: solo generan expectativa.
   Uso desde un regalo:
       ctx.pistas.entregar("d10-bingo")   → muestra la tarjeta si es nueva
       ctx.pistas.ver("d10-bingo")        → la vuelve a mostrar (para releer)
       ctx.pistas.tiene("d10-bingo")      → true / false
   ===================================================================== */

window.Advent = window.Advent || {};

(function () {
  const P = {};
  const datos = () => {
    const st = Advent.State.get();
    st.pistas = st.pistas || {};
    return st.pistas;
  };

  P.tiene = (id) => Boolean(datos()[id]);

  function tarjeta(id, nueva) {
    const p = window.CONFIG.pistas?.[id];
    if (!p) { console.warn("Pista desconocida:", id); return Promise.resolve(); }
    return Advent.UI.modal({
      icono: "🔍",
      etiqueta: "Pista · " + p.para,
      titulo: nueva ? "¡Pista encontrada!" : "Tu pista",
      texto: p.texto,
      boton: "Guardada ✔",
      clase: "modal-pista"
    });
  }

  /* Entrega la pista si aún no la tenía. Devuelve true si era nueva. */
  P.entregar = async function (id) {
    if (P.tiene(id)) return false;
    datos()[id] = Advent.State.todayLocalISO();
    Advent.State.save();
    await tarjeta(id, true);
    return true;
  };

  P.ver = (id) => tarjeta(id, false);

  Advent.Pistas = P;
})();
