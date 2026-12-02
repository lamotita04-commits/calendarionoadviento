/* =====================================================================
   config.js — TODO lo que se puede cambiar vive aquí.
   Para añadir un día:
     1) agrega su entrada en CONFIG.gifts (abajo)
     2) si es de tipo "module", crea js/gifts/dia-XX.js (copia _plantilla.js)
        y, si quiere estilos propios, css/dias/dia-XX.css (se pone en "css")
   Regla de diseño: nada de corazones ni estética romántica. Amistad, bromas,
   recuerdos y Navidad.
   ===================================================================== */

window.CONFIG = {
  /* ---------- Personas ---------- */
  nombre: "JJ",                                   // cómo se le llama en los textos
  apodos: ["JJ", "Jade", "Jeremy", "kchuda"],
  firma: "Franck",                                // cómo firmas
  alias: ["Motta", "LordTKM"],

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

  /* ---------- Fondo: día / tarde / noche ----------
     El botón ☀️🌇🌙 alterna entre los tres. Este es el modo inicial;
     después se recuerda el último que eligió.                            */
  temaInicial: "noche",         // "dia" | "tarde" | "noche"

  /* ---------- Login ----------
     OJO: esto NO es seguridad real. El repo es público y cualquiera puede
     leer el código. Solo es una barrera para curiosos.
     Para generar el hash de tu clave: F12 → Consola → Advent.hash("tu-clave")
     Deja passwordHash en "" para no pedir clave.
     Clave de ejemplo actual: noadviento                                    */
  passwordHint: "La clave que te di por WhatsApp",
  passwordHash: "37de27ccf0c91",

  /* ---------- WhatsApp (premio del rasca y gana) ---------- */
  whatsapp: {
    numero: "",
    mensaje: "¡Saqué 5 iguales en el Rasca y Gana del Calendario de No Adviento! 🎉 Quiero mi premio"
  },

  /* ---------- Pantalla de bloqueo (días que aún no tocan) ---------- */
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

  /* ---------- Pistas ----------
     Mensajes que aparecen como recompensa dentro de algunos regalos.
     Cada una se entrega UNA sola vez (queda guardada). No bloquean nada.  */
  pistas: {
    "d10-bingo":       { para: "Día 10",      texto: "El día 10 no se abre: se escribe." },
    "d10-tragaperras": { para: "Día 10",      texto: "Lo que escribas el día 10 va a echar raíces." },
    "caja-cumple":     { para: "Caja fuerte", texto: "Psst… el regalo de la caja fuerte es para tu cumpleaños: el 14 de enero 🎂" }
  },

  /* ---------- Caja fuerte (la lógica de llaves va en una etapa futura) ---------- */
  cajaFuerte: {
    totalLlaves: 32,
    texto: "Algo se guarda aquí…",
    subtexto: "Se abre con 32 llaves. Todavía no hay ninguna."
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
     Cada día puede tener su música: audio: ["assets/audio/dia-03.mp3"].
     Si ese archivo NO existe, suena la música de su rango (no se rompe).  */
  volumen: 0.6,
  audios: {
    hub:      ["assets/audio/hub-01.mp3", "assets/audio/hub-02.mp3"],
    rango1:   ["assets/audio/rango1-01.mp3"],
    rango11:  ["assets/audio/rango11-01.mp3"],
    rango21:  ["assets/audio/rango21-01.mp3"],
    rango31:  ["assets/audio/rango31-01.mp3"],
    rasca:    ["assets/audio/rasca-01.mp3"],
    caja:     ["assets/audio/caja-01.mp3"],
    especial: ["assets/audio/especial-01.mp3"]
  },

  /* ---------- Fondo: 10 capas que se van encendiendo ---------- */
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
    winChance: 0.03,
    nearChance: 0.10
  },

  /* =====================================================================
     REGALOS
     Tipos: module | texto | imagen | youtube | video | audio
     Comunes: title, mute, audio, css (hoja de estilos propia del día)
     Un día sin entrada muestra "Este regalo se está envolviendo".
     TODOS los textos de los días 2–10 son BORRADOR: cámbialos con calma.
     ===================================================================== */
  gifts: {
    /* ---------- DÍA 1 ---------- */
    1: {
      type: "module",
      title: "El botón que huye",
      file: "js/gifts/dia-01.js",
      css: "css/dias/dia-01.css",
      audio: ["assets/audio/dia-01.mp3"],
      textoBoton: "Ábreme 😊",
      maxMovimientos: 5,
      imagen: "assets/img/dia-01.jpg",
      mensaje: "Tanto perseguir un botón… así de insistente has sido siempre conmigo, y menos mal. Gracias por no rendirte nunca ✨"
    },

    /* ---------- DÍA 2 — Botella + vale ---------- */
    2: {
      type: "module",
      title: "Algo llegó flotando",
      file: "js/gifts/dia-02.js",
      css: "css/dias/dia-02.css",
      audio: ["assets/audio/dia-02.mp3"],
      intro: "Esto llegó flotando hasta tu pantalla desde la orilla del Callao 🌊",
      ayuda: "Toca la botella para destaparla",
      despuesDeSellar: "Sellado y oficial. Ya no hay vuelta atrás 😌",
      vale: {
        numero: "N.º 002",
        tema: "dorado",
        icono: "🏆",
        titulo: "Vale por ganar una discusión",
        texto: "La portadora de este vale gana automáticamente UNA discusión con Franck, tenga o no tenga la razón (spoiler: casi nunca la tiene). Franck se compromete a decir «ya, tienes razón» sin poner cara de palta ni hacer drama.",
        condiciones: "Válido por 1 (una) discusión. No acumulable. No aplica para discutir si Morat es lo mejor del mundo: ahí ya ganaste de por sí.",
        para: "JJ",
        de: "Franck (alias LordTKM)"
      }
    },

    /* ---------- DÍA 3 — Cajita de 20 frases ---------- */
    3: {
      type: "module",
      title: "La cajita",
      file: "js/gifts/dia-03.js",
      css: "css/dias/dia-03.css",
      audio: ["assets/audio/dia-03.mp3"],
      ayuda: "Toca la cajita. Cada vez que la toques, sale otro papelito.",
      frases: [
        "Contigo hasta el silencio es cómodo, y eso no pasa con cualquiera.",
        "Eres de esas personas que hacen que un día normal valga la pena.",
        "Gracias por reírte de mis chistes malos. Bueno, de algunos.",
        "Si la amistad tuviera ranking, estarías en el podio. Primer puesto, ni modo.",
        "Tienes el don de hacer que los problemas se vean más chiquitos.",
        "Hablar contigo es como poner tu canción favorita: el día mejora sí o sí.",
        "Eres bien pata. De las de verdad, de las que se quedan.",
        "No sé cómo lo haces, pero siempre mandas el mensaje justo cuando hace falta.",
        "Tu risa es contagiosa. Un peligro público, pero de los buenos.",
        "Contigo los planes improvisados salen mejor que los planeados.",
        "Eres la prueba de que no hace falta mucho para estar bien: basta buena compañía.",
        "Gracias por aguantar mis audios de 5 minutos.",
        "Tienes más paciencia que un profe de mate un viernes a última hora.",
        "Eres bacán tal cual eres. No cambies ni tu gusto raro por el helado de menta con chocolate.",
        "Si algún día dudas de lo que vales, vuelve a esta cajita.",
        "Hay amistades que se notan a la distancia. La tuya es una de esas.",
        "Eres de las pocas personas a las que les contaría hasta lo más roche.",
        "Gracias por escucharme sin juzgar (y por juzgarme cuando tocaba).",
        "Eres más fuerte de lo que crees, y se nota aunque no lo digas.",
        "Este año fue mejor porque estuviste. Así de simple."
      ]
    },

    /* ---------- DÍA 4 — Adivina + video ---------- */
    4: {
      type: "module",
      title: "Adivina, adivinador",
      file: "js/gifts/dia-04.js",
      css: "css/dias/dia-04.css",
      audio: ["assets/audio/dia-04.mp3"],
      intro: "Cinco preguntas. Si fallas no pasa nada: intentas otra vez. Al final hay premio 🎬",
      final: "¡5 de 5! Te ganaste el video 🎬",
      video: "assets/video/dia-04.mp4",   // o deja "" y usa youtubeId
      youtubeId: "",
      preguntas: [
        {
          pregunta: "¿Cuál es el sabor de helado oficial de esta amistad?",
          opciones: ["Lúcuma", "Menta con chocolate", "Fresa", "Vainilla con chispas"],
          correcta: 1,
          pista: "Es verde, tiene chispitas y hay gente que dice que sabe a pasta dental (están mal)."
        },
        {
          pregunta: "Completa: «Era una caminata cortita, solo eran ___»",
          opciones: ["2 cuadras", "10 minutos", "5 km", "la vuelta a la esquina"],
          correcta: 2,
          pista: "Mis pies todavía se acuerdan."
        },
        {
          pregunta: "¿Qué parte del cuerpo de Franck sigue quejándose por el famoso día D?",
          opciones: ["La rodilla", "El orgullo", "La espalda", "El nudillo"],
          correcta: 3,
          pista: "Está en la mano. Y a veces truena."
        },
        {
          pregunta: "Princesa de Disney que trabajaba sin parar para abrir su restaurante y terminó un rato convertida en sapo:",
          opciones: ["Tiana", "Ariel", "Rapunzel", "Mulán"],
          correcta: 0,
          pista: "Nueva Orleans, jazz y buñuelos bien hechos."
        },
        {
          pregunta: "Patina, trabaja en una pista y llegó de México a Buenos Aires. ¿Quién es?",
          opciones: ["Ámbar Smith", "Luna Valente", "Nina Simonetti", "Violetta"],
          correcta: 1,
          pista: "Su nombre es literalmente un astro."
        }
      ]
    },

    /* ---------- DÍA 5 — Bingo ---------- */
    5: {
      type: "module",
      title: "Bingo de amistad",
      file: "js/gifts/dia-05.js",
      css: "css/dias/dia-05.css",
      audio: ["assets/audio/dia-05.mp3"],
      advertencia: "Antes de empezar: marca solo lo que de verdad pasó. Si haces trampa pasará algo malo, porque yo tengo influencia en el más allá 🃏🐸",
      centro: "Aguantarme todo el año",
      casillas: [
        "El día D (mi nudillo todavía se acuerda)",
        "El susto que al final fue falsa alarma 😮‍💨",
        "Los «5 km cortitos» que me hiciste caminar",
        "Pedirme ayuda en mate en el cole (mucha, muchísima)",
        "Helado de menta con chocolate (yo ni opino)",
        "Cantar Morat como si fuera concierto",
        "Ver Disney o Soy Luna por enésima vez",
        "Reírnos de algo que nadie más entendió"
      ],
      // Un mensaje por cada línea completada (en el orden en que las vaya haciendo)
      lineas: [
        "¡Línea! Ganaste… mi respeto. No es poco.",
        "Otra línea. Esto ya parece campeonato.",
        "Línea completada. El más allá está mirando… y aprueba 🐸",
        "¡Línea! Si esto fuera la Tinka ya estarías comprando tu jato.",
        "Quinta línea. A este paso te dan medalla.",
        "Va otra. ¿Segura que no estás inventando? Te estoy viendo 👀",
        "Línea. Ya, ya, ya sabemos que eres bacán.",
        "Última línea posible. Ya no queda nada por marcar… ¿o sí?"
      ],
      completo: "Bingo completo… ¿todo eso de verdad pasó? Te creo. Más o menos 🤨"
    },

    /* ---------- DÍA 6 — Tragaperras de cumplidos ---------- */
    6: {
      type: "module",
      title: "La tragamonedas de cumplidos",
      file: "js/gifts/dia-06.js",
      css: "css/dias/dia-06.css",
      audio: ["assets/audio/dia-06.mp3"],
      ayuda: "Jala la palanca. Gire lo que gire, ganas un cumplido.",
      garantiaTriple: 10,       // si no salió antes, en esta jugada sale el triple
      triple: "¡TRIPLE! 🎰 La máquina se rindió ante ti.",
      fondo: { titulo: "Tu fondo de pantalla", texto: "Premio del triple: un fondo de pantalla navideño solo para ti." },
      // símbolo → tipo de cumplido (3 por tipo)
      simbolos: {
        "⭐": [
          "Tienes un brillo que se nota hasta en videollamada con mala señal.",
          "Eres de las que iluminan el grupo sin darse cuenta.",
          "Si fueras estrella, serías la que todos señalan primero."
        ],
        "🎄": [
          "Eres más esperada que el panetón en Navidad.",
          "Contigo cualquier día se siente como la noche del 24.",
          "Eres el regalo que nadie devuelve, ni con boleta."
        ],
        "🔔": [
          "Tu risa se escucha a tres cuadras, y está perfecto.",
          "Eres directa, auténtica y sin filtro. Un lujo.",
          "Tienes una forma de ser que no se aprende: se nace."
        ],
        "🍀": [
          "La suerte no existe, pero conocerte se le parece bastante.",
          "Quien te tiene de amiga ya ganó la lotería.",
          "Eres el trébol de cuatro hojas de cualquier grupo."
        ],
        "🎁": [
          "Eres de las personas que mejoran cualquier plan.",
          "Tu buena vibra debería venir con manual de instrucciones.",
          "Eres la yapa que nadie pidió y que todos necesitábamos."
        ]
      }
    },

    /* ---------- DÍA 7 — Ruleta ---------- */
    7: {
      type: "module",
      title: "La ruleta",
      file: "js/gifts/dia-07.js",
      css: "css/dias/dia-07.css",
      audio: ["assets/audio/dia-07.mp3"],
      giros: 3,
      intro: "Tienes 3 giros. Hay 2 premios escondidos en la ruleta… y varias cosas raras.",
      sinGiros: "Se acabaron los giros. La ruleta se fue a descansar 😴",
      premioMayor: {
        etiqueta: "🌟",
        titulo: "¡PREMIO MAYOR!",
        vale: {
          numero: "N.º 007-D",
          tema: "dorado",
          icono: "🎟️",
          titulo: "Pase dorado: tú eliges el próximo plan",
          texto: "Salida, peli, karaoke o maratón de lo que quieras: tú decides y Franck va sin quejarse (ni un poquito).",
          condiciones: "",
          para: "JJ",
          de: "Franck"
        },
        pista: "caja-cumple"     // además revela esta pista
      },
      premioMenor: {
        etiqueta: "⭐",
        titulo: "¡Premio!",
        // PENDIENTE: algo relacionado con sus gustos (lo pone Franck)
        texto: "Aquí va un premio pensado en tus gustos. (Franck lo está terminando 👀)",
        imagen: "assets/img/dia-07-premio.jpg"
      },
      consuelos: [
        { etiqueta: "🫂", titulo: "Abrazo psicológico", texto: "Cierra los ojos tres segundos. Listo, ya te abracé." },
        { etiqueta: "📜", titulo: "Felicitación oficial", texto: "Por girar una ruleta con tanta elegancia. El jurado está conmovido." },
        { etiqueta: "🃏", titulo: "Chiste gratis", texto: "¿Qué le dice una iguana a su hermana gemela? Somos iguanitas." },
        { etiqueta: "👏", titulo: "Aplauso de pie", texto: "Del público imaginario. Están emocionados, algunos lloran." },
        { etiqueta: "✨", titulo: "Bono de buena vibra", texto: "Válido por todo el día. No caduca, no se devuelve." },
        { etiqueta: "📐", titulo: "Otro chiste", texto: "¿Por qué el libro de mate estaba triste? Porque tenía muchos problemas. (Tú sabes de eso.)" }
      ]
    },

    /* ---------- DÍA 8 — Certificado (solo la foto) ---------- */
    8: {
      type: "imagen",
      title: "Certificado",
      src: "assets/img/dia-08.jpg",
      texto: "",
      clase: "marco-certificado",
      audio: ["assets/audio/dia-08.mp3"]
    },

    /* ---------- DÍA 9 — Tres vales ---------- */
    9: {
      type: "module",
      title: "Tres vales",
      file: "js/gifts/dia-09.js",
      css: "css/dias/dia-09.css",
      audio: ["assets/audio/dia-09.mp3"],
      intro: "Tres vales. Guárdalos bien: se canjean en la vida real.",
      vales: [
        {
          numero: "N.º 009-A", tema: "menta", icono: "🎬",
          titulo: "Vale por un plan a tu elección",
          texto: "Peli, salida, comida o maratón de Soy Luna: tú decides. Yo pongo la puntualidad (intentaré).",
          condiciones: "Avisar con un día de anticipación.",
          para: "JJ", de: "Franck"
        },
        {
          numero: "N.º 009-B", tema: "cielo", icono: "🍦",
          titulo: "Vale por un helado de menta con chocolate",
          texto: "Canjeable por un helado de tu sabor favorito, aunque yo siga sin entender ese sabor.",
          condiciones: "Si la heladería no lo tiene, el vale sigue vigente hasta encontrar una que sí.",
          para: "JJ", de: "Franck"
        },
        {
          numero: "N.º 009-C", tema: "lila", icono: "🎤",
          titulo: "Vale por un karaoke sin juicios",
          texto: "Cantas lo que quieras, como quieras y a todo volumen. Yo hago los coros y no grabo nada (bueno, casi nada).",
          condiciones: "",
          para: "JJ", de: "Franck (Motta)"
        }
      ]
    },

    /* ---------- DÍA 10 — Jardín de flores por letras ---------- */
    10: {
      type: "module",
      title: "Jardín de letras",
      file: "js/gifts/dia-10.js",
      css: "css/dias/dia-10.css",
      audio: ["assets/audio/dia-10.mp3"],
      intro: "Escribe una frase. Cada letra es una flor distinta.",
      placeholder: "Escribe algo y mira lo que pasa…",
      maxCaracteres: 140,
      mensajeFinal: "Un jardín entero hecho con tus palabras. Te lo mereces, JJ. — Franck",
      letrasParaMensaje: 10     // el mensaje aparece después de escribir estas letras
    },

    /* ---------- 1 DE ENERO (pendiente) ---------- */
    especial: {
      type: "module",
      title: "El último regalo",
      file: "js/gifts/especial.js",
      imagen: "assets/img/especial.jpg",
      mensaje: "31 días después, aquí sigue el calendario… y aquí sigo yo, causa. Feliz año nuevo, JJ 🎆"
    }
  }
};
