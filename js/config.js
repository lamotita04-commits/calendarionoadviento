/* =====================================================================
   config.js — TODO lo que se puede cambiar vive aquí.
   Para añadir un día:
     1) agrega su entrada en CONFIG.gifts (abajo)
     2) si es de tipo "module", crea js/gifts/dia-XX.js (copia _plantilla.js)
   No hace falta tocar ningún otro archivo.
   ===================================================================== */

window.CONFIG = {
  /* ---------- Textos generales ---------- */
  titulo: "Calendario de No Adviento",
  subtitulo: "31 días, 31 sorpresas. Ni una antes, ni una de más 👀",
  tituloEspecial: "Feliz Año Nuevo ✨",
  subtituloEspecial: "Diciembre ya pasó, pero queda un último regalo…",

  /* ---------- Fechas (formato AAAA-MM-DD) ---------- */
  timeZone: "America/Lima",     // la fecha se calcula en esta zona horaria, no en UTC
  startDate: "2026-12-01",      // día 1
  lastDayDate: "2026-12-31",    // último día del calendario
  specialDate: "2027-01-01",    // el hub se transforma y aparece "Especial"

  /* Si es true, en GitHub Pages se usa la hora del servidor (cabecera Date)
     en lugar del reloj del celular. Así no basta con adelantar la fecha
     del teléfono para abrir días futuros. Si falla, usa el reloj local. */
  usarHoraDelServidor: true,

  /* ---------- Login ----------
     OJO: esto NO es seguridad real. El repo es público y cualquiera puede
     leer el código. Solo es una barrera para curiosos.
     La clave no se guarda en texto plano: se guarda su "hash".
     Para generar el hash de tu clave: abre la página, F12 → Consola y escribe
         Advent.hash("tu-clave")
     y pega el resultado aquí. Deja passwordHash en "" para no pedir clave.
     Clave de ejemplo actual: noadviento                                    */
  passwordHint: "La clave que te di por WhatsApp",
  passwordHash: "37de27ccf0c91",

  /* ---------- WhatsApp (para el premio del rasca y gana) ----------
     numero: con código de país, sin + ni espacios. Ej: "51987654321".
     Si lo dejas vacío, solo se muestra el mensaje.                        */
  whatsapp: {
    numero: "",
    mensaje: "¡Saqué 5 iguales en el Rasca y Gana del Calendario de No Adviento! 🎉 Quiero mi premio"
  },

  /* ---------- Pantalla de bloqueo ----------
     Se muestra si intentan abrir un día que todavía no toca (botón con
     candado o escribiendo la URL a mano).
     - video:     archivo local corto (assets/video/...). Se reproduce solo.
     - youtubeId: si lo pones, se usa YouTube (no listado) en vez del video local.
     Si no hay video o no carga, se muestra solo el mensaje con animación.  */
  bloqueo: {
    video: "assets/video/bloqueo.mp4",
    youtubeId: "",
    titulo: "Alto ahí ✋",
    mensajes: [
      "¿Adelantándote? Esto es un calendario de NO adviento, pero las reglas son las reglas.",
      "Ese regalo sigue envuelto. Vuelve el día que le toca 😌",
      "Nice try. El regalo te ha visto y se ha escondido.",
      "La paciencia también es un regalo (este no, este todavía no)."
    ]
  },

  /* ---------- Rangos del hub ---------- */
  ranges: [
    { id: 1,  label: "1 – 10",  days: [1,2,3,4,5,6,7,8,9,10] },
    { id: 11, label: "11 – 20", days: [11,12,13,14,15,16,17,18,19,20] },
    { id: 21, label: "21 – 30", days: [21,22,23,24,25,26,27,28,29,30] },
    { id: 31, label: "31",      days: [31] }
  ],

  /* ---------- Música ----------
     Listas por vista. Se elige una pista al azar y se repite en bucle.
     Archivos en assets/audio/, en minúsculas, sin espacios ni tildes.
     Si un archivo no existe, simplemente no suena (no rompe nada).        */
  volumen: 0.6,
  audios: {
    hub:      ["assets/audio/hub-01.mp3", "assets/audio/hub-02.mp3"],
    rango1:   ["assets/audio/rango1-01.mp3"],
    rango11:  ["assets/audio/rango11-01.mp3"],
    rango21:  ["assets/audio/rango21-01.mp3"],
    rango31:  ["assets/audio/rango31-01.mp3"],
    rasca:    ["assets/audio/rasca-01.mp3"],
    especial: ["assets/audio/especial-01.mp3"]
  },

  /* ---------- Fondo: 10 capas que se van encendiendo ----------
     fromDay: día del calendario desde el que la capa se ve (0 = siempre).
     Los estilos de cada capa están en css/base.css.                       */
  backgroundLayers: [
    { fromDay: 0,  class: "layer-sky"    },
    { fromDay: 0,  class: "layer-moon"   },
    { fromDay: 0,  class: "layer-hills"  },
    { fromDay: 3,  class: "layer-stars"  },
    { fromDay: 5,  class: "layer-pines"  },
    { fromDay: 8,  class: "layer-snow1"  },
    { fromDay: 12, class: "layer-lights" },
    { fromDay: 16, class: "layer-snow2"  },
    { fromDay: 22, class: "layer-cabin"  },
    { fromDay: 31, class: "layer-final"  }
  ],

  /* ---------- Rasca y gana ---------- */
  scratch: {
    cells: 6,
    symbols: ["🍀", "⭐", "🎁", "🍒", "🔔", "💫"],
    winChance: 0.03,   // probabilidad de 6 iguales
    nearChance: 0.10   // probabilidad de 5 iguales
  },

  /* ---------- Regalos ----------
     Tipos disponibles:
       module  → { file: "js/gifts/dia-XX.js", ...opciones propias del módulo }
       texto   → { texto }
       imagen  → { src, texto }
       youtube → { id, texto }        (video no listado; silencia la música)
       video   → { src, texto }       (mp4 corto en assets/video; silencia la música)
       audio   → { src, texto }       (silencia la música de fondo)
     Opciones comunes:
       title  → nombre que se ve arriba
       mute   → true = la música de fondo se calla en este regalo
       audio  → ["assets/audio/..."] lista propia para este día (opcional)
     Un día sin entrada aquí muestra "Este regalo se está envolviendo".    */
  gifts: {
    1: {
      type: "module",
      title: "El botón que huye",
      file: "js/gifts/dia-01.js",
      mute: false,
      textoBoton: "Ábreme 😊",
      maxMovimientos: 5,
      imagen: "assets/img/dia-01.jpg",
      mensaje: "Tanto perseguir un botón… así de insistente has sido siempre conmigo, y menos mal. Gracias por no rendirte nunca 💛"
    },
    2: {
      type: "module",
      title: "Mini jardín",
      file: "js/gifts/dia-02.js",
      mute: false,
      imagen: "assets/img/dia-02.jpg",
      mensaje: "Las amistades son como las plantas: no crecen de golpe, crecen porque alguien se acuerda de regarlas. Gracias por regar esta 🌱"
    },

    /* Ejemplos de días sin programar nada (descomenta y edita):
    3:  { type: "texto",   title: "Una carta", texto: "Hola…" },
    4:  { type: "imagen",  title: "Recuerdo",  src: "assets/img/dia-04.jpg", texto: "¿Te acuerdas?" },
    5:  { type: "youtube", title: "Míralo",    id: "XXXXXXXXXXX", texto: "Dale play" },
    */

    especial: {
      type: "module",
      title: "El último regalo",
      file: "js/gifts/especial.js",
      mute: false,
      imagen: "assets/img/especial.jpg",
      mensaje: "31 días después, sigue en pie lo más importante: aquí estoy. Feliz año nuevo 🎆"
    }
  }
};
