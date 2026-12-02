/* =====================================================================
   views.js — Las pantallas de la SPA.
   Cada vista recibe el contenedor (#view) y lo rellena. Puede devolver
   una función cleanup() que el router llama al salir (timers, listeners…).
   ===================================================================== */

window.Advent = window.Advent || {};
Advent.gifts = Advent.gifts || {};

/* Los módulos de regalo se registran así (ver js/gifts/_plantilla.js):
     Advent.registerGift(5, { render(container, ctx) { ...; return cleanup; } });  */
Advent.registerGift = function (id, modulo) {
  Advent.gifts[id] = modulo;
};

(function () {
  const C = window.CONFIG;
  const S = Advent.State;
  const UI = Advent.UI;
  const Audio = Advent.Audio;
  const el = UI.el;
  const V = {};

  const plural = (n, uno, varios) => (n === 1 ? uno : varios);

  /* Estado de un rango para el hub: bloqueado | nuevo | visto */
  function estadoRango(r) {
    const abiertos = r.days.filter((d) => S.isDayUnlocked(d));
    const vistos = r.days.filter((d) => S.isOpened(d));
    let estado = "bloqueado";
    if (abiertos.length) estado = abiertos.some((d) => !S.isOpened(d)) ? "nuevo" : "visto";
    return { estado, abiertos: abiertos.length, vistos: vistos.length, total: r.days.length };
  }

  /* ======================= HUB ======================= */
  V.hub = function (cont) {
    const fase = S.phase();
    const dia = S.currentDay();
    const total = S.totalDays();
    Audio.playList("hub");

    const titulo = fase === "especial" ? C.tituloEspecial : C.titulo;
    const sub = fase === "especial" ? C.subtituloEspecial : C.subtitulo;
    const abiertos = S.get().openedDays.filter((d) => d <= total).length;
    const progreso = Math.round((abiertos / total) * 100);

    /* --- Tarjeta "Hoy": fecha, botón directo al regalo y cuenta al siguiente --- */
    let fechaTexto = "";
    try {
      fechaTexto = new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "numeric", month: "long", timeZone: C.timeZone }).format(new Date(S.now()));
      fechaTexto = fechaTexto.charAt(0).toUpperCase() + fechaTexto.slice(1);
    } catch (e) { fechaTexto = S.todayLocalISO(); }
    const cuenta = el("span", { class: "hoy-cuenta-num" }, "--:--:--");
    let hoy;
    if (fase === "especial") {
      hoy = el("div", { class: "hoy" },
        el("div", { class: "hoy-info" },
          el("span", { class: "hoy-fecha" }, fechaTexto),
          el("strong", { class: "hoy-titulo" }, "🎆 Modo recuerdo"),
          el("span", { class: "hoy-sub" }, "Todo está abierto")),
        el("a", { class: "btn btn-hoy", href: "#/especial" }, "Abrir Especial 🎁"));
    } else {
      const nuevoHoy = !S.isOpened(dia);
      const regalo = C.gifts[dia];
      hoy = el("div", { class: "hoy" + (nuevoHoy ? " hoy-nuevo" : "") },
        el("div", { class: "hoy-info" },
          el("span", { class: "hoy-fecha" }, fechaTexto),
          el("strong", { class: "hoy-titulo" }, `Día ${dia} de ${total}`),
          regalo?.title && !nuevoHoy ? el("span", { class: "hoy-sub" }, regalo.title) : el("span", { class: "hoy-sub" }, nuevoHoy ? "¡Tienes un regalo sin abrir!" : "Ya lo abriste ✔")),
        el("a", { class: "btn btn-hoy", href: `#/dia/${dia}`, "aria-label": `Abrir el regalo del día ${dia}` }, nuevoHoy ? "Abrir 🎁" : "Ver otra vez"),
        dia < total ? el("p", { class: "hoy-cuenta" }, "Próximo regalo en ", cuenta) : null);
    }

    /* --- Rangos, con un puntito por día --- */
    const rangos = el("div", { class: "rangos" });
    C.ranges.forEach((r, i) => {
      const info = estadoRango(r);
      const icono = { bloqueado: "🔒", nuevo: "✨", visto: "✔" }[info.estado];
      const detalle = info.estado === "bloqueado"
        ? "Aún no"
        : `${info.vistos}/${info.total} ${plural(info.total, "abierto", "abiertos")}`;
      const puntos = el("span", { class: "rango-puntos", "aria-hidden": "true" },
        r.days.map((d) => el("i", { class: S.isOpened(d) ? "visto" : S.isDayUnlocked(d) ? "nuevo" : "" })));
      rangos.append(
        el("a", {
          class: `btn-rango ${info.estado}`,
          href: `#/rango/${r.id}`,
          style: { animationDelay: i * 80 + "ms" },
          "aria-label": `Días ${r.label}. ${info.estado === "bloqueado" ? "Bloqueado" : detalle}`
        },
          el("span", { class: "rango-icono", "aria-hidden": "true" }, icono),
          el("span", { class: "rango-label" }, r.label),
          el("span", { class: "rango-detalle" }, detalle),
          r.days.length > 1 ? puntos : null
        )
      );
    });

    /* --- Botones extra: rasca y gana, caja fuerte, especial --- */
    const extras = el("div", { class: "hub-extras" });
    if (fase === "activo") {
      const yaJugo = S.getScratch(S.todayLocalISO())?.done;
      extras.append(
        el("a", { class: "btn-extra btn-rasca" + (yaJugo ? " usado" : ""), href: "#/rasca", "aria-label": "Rasca y gana" },
          el("span", { class: "extra-icono", "aria-hidden": "true" }, "🪙"),
          el("span", { class: "extra-texto" }, "Rasca y Gana", el("small", {}, yaJugo ? "Ya jugaste hoy" : "1 partida al día")))
      );
    }
    extras.append(
      el("a", { class: "btn-extra btn-caja", href: "#/caja", "aria-label": "Caja fuerte" },
        el("span", { class: "extra-icono", "aria-hidden": "true" }, "🔐"),
        el("span", { class: "extra-texto" }, "Caja fuerte", el("small", {}, "0/" + (C.cajaFuerte?.totalLlaves || 32) + " llaves")))
    );
    if (fase === "especial") {
      extras.prepend(el("a", { class: "btn btn-especial", href: "#/especial", "aria-label": "Regalo especial" }, "🎁 Especial"));
    }

    cont.append(
      el("section", { class: "hub" },
        el("header", { class: "hub-cabecera" },
          el("p", { class: "hub-adorno", "aria-hidden": "true" }, "✦ ❄ ✦"),
          el("h1", { class: "hub-titulo" }, titulo),
          el("p", { class: "hub-sub" }, sub)
        ),
        hoy,
        el("div", { class: "barra-caja" },
          el("div", { class: "barra", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(progreso), "aria-label": "Progreso" },
            el("span", { style: { width: progreso + "%" } })),
          el("small", {}, `${abiertos}/${total} regalos abiertos`)
        ),
        rangos,
        extras
      )
    );

    // Cuenta regresiva al próximo regalo (medianoche en Lima)
    if (fase !== "activo" || dia >= total) return;
    const objetivo = S.midnightEpoch(S.addDays(S.todayLocalISO(), 1));
    const z = (v) => String(v).padStart(2, "0");
    const tick = () => {
      const resta = Math.max(0, objetivo - S.now());
      cuenta.textContent = `${z(Math.floor(resta / 3600000))}:${z(Math.floor(resta / 60000) % 60)}:${z(Math.floor(resta / 1000) % 60)}`;
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  };

  /* ======================= CAJA FUERTE =======================
     Por ahora solo se muestra cerrada. La lógica de las 32 llaves se hará
     en una etapa futura (y en su propio archivo). */
  V.caja = function (cont) {
    const cfg = C.cajaFuerte || {};
    const total = cfg.totalLlaves || 32;
    Audio.playList("caja", null, "hub");
    const cerraduras = el("div", { class: "caja-cerraduras" });
    for (let i = 1; i <= total; i++) {
      cerraduras.append(el("span", { class: "cerradura", style: { animationDelay: i * 25 + "ms" }, title: i === total ? "1 de enero" : `Día ${i}` },
        el("i", { class: "cerradura-ojo" })));
    }
    const puerta = el("div", { class: "caja-puerta", role: "img", "aria-label": `Caja fuerte cerrada con ${total} cerraduras` },
      el("div", { class: "caja-bisagras" }, el("i"), el("i")),
      cerraduras,
      el("div", { class: "caja-dial" }, el("span", { class: "caja-dial-centro" })),
      el("div", { class: "caja-manija" })
    );
    puerta.addEventListener("click", () => {
      puerta.classList.remove("sacudir-caja");
      void puerta.offsetWidth;
      puerta.classList.add("sacudir-caja");
      UI.toast("Cerrada. Necesitas las " + total + " llaves 🔑");
    });
    cont.append(
      el("section", { class: "caja" },
        el("nav", { class: "barra-superior" }, UI.backButton("#/", "Inicio")),
        el("h2", { class: "titulo-vista" }, "🔐 Caja fuerte"),
        el("div", { class: "caja-cuerpo-fuerte" }, puerta),
        el("p", { class: "pill caja-contador" }, `🔑 0 / ${total} llaves`),
        el("p", { class: "caja-texto" }, cfg.texto || "Algo se guarda aquí…"),
        el("p", { class: "caja-subtexto" }, cfg.subtexto || "")
      )
    );
  };

  /* ======================= RANGO ======================= */
  V.rango = function (cont, id) {
    const r = C.ranges.find((x) => x.id === id);
    if (!r) return V.noEncontrado(cont);
    Audio.playList("rango" + r.id);

    let abriendo = false; // evita doble clic/tap
    const grid = el("div", { class: "dias" + (r.days.length === 1 ? " dia-unico" : "") });

    r.days.forEach((d, i) => {
      const desbloqueado = S.isDayUnlocked(d);
      const visto = S.isOpened(d);
      const estado = !desbloqueado ? "bloqueado" : visto ? "visto" : "nuevo";
      const titulo = desbloqueado && C.gifts[d]?.title ? C.gifts[d].title : "";
      const btn = el("button", {
        class: `btn-dia ${estado}`,
        type: "button",
        style: { animationDelay: i * 45 + "ms", "--tono": (d * 37) % 360 },
        "aria-label": `Día ${d}${estado === "bloqueado" ? ", bloqueado" : estado === "visto" ? ", ya abierto" : ", ¡nuevo!"}`
      },
        el("span", { class: "dia-num" }, d),
        el("span", { class: "dia-estado", "aria-hidden": "true" }, estado === "bloqueado" ? "🔒" : estado === "visto" ? "✔" : "🎁"),
        titulo ? el("span", { class: "dia-titulo" }, titulo) : null
      );
      btn.addEventListener("click", () => {
        if (abriendo) return;
        abriendo = true;
        if (estado === "bloqueado") {
          btn.classList.add("sacudir");
          setTimeout(() => { location.hash = `#/dia/${d}`; }, 380);
        } else {
          btn.classList.add("pulsado");
          setTimeout(() => { location.hash = `#/dia/${d}`; }, 160);
        }
      });
      grid.append(btn);
    });

    cont.append(
      el("section", { class: "rango" },
        el("nav", { class: "barra-superior" }, UI.backButton("#/", "Inicio")),
        el("h2", { class: "titulo-vista" }, r.days.length === 1 ? `El día ${r.label}` : `Días ${r.label}`),
        grid
      )
    );
  };

  /* ======================= DÍA ======================= */
  V.dia = async function (cont, n, token) {
    if (!Number.isInteger(n) || n < 1 || n > S.totalDays()) return V.noEncontrado(cont);
    if (S.phase() === "antes" || !S.isDayUnlocked(n)) return V.bloqueo(cont, n);

    const g = C.gifts[n];
    const r = S.rangeOfDay(n);
    const volver = r ? `#/rango/${r.id}` : "#/";
    return montarRegalo(cont, n, g, volver, `Día ${n}`, token, r ? "rango" + r.id : "hub");
  };

  /* ======================= ESPECIAL ======================= */
  V.especial = async function (cont, token) {
    if (S.phase() !== "especial") return V.bloqueo(cont, "especial");
    return montarRegalo(cont, "especial", C.gifts.especial, "#/", "Especial", token, "especial");
  };

  /* Monta cualquier regalo (día o especial) */
  async function montarRegalo(cont, id, g, volver, etiqueta, token, listaAudio) {
    const escenario = el("div", { class: "regalo-escenario" });
    cont.append(
      el("section", { class: "regalo" },
        el("nav", { class: "barra-superior" },
          UI.backButton(volver, "Volver"),
          el("span", { class: "chip" }, etiqueta)
        ),
        el("h2", { class: "titulo-vista" }, g?.title || etiqueta),
        escenario
      )
    );

    // Música: callada si el regalo lo pide; si no, su lista propia o la del rango
    const silenciar = g && (g.mute === true || (g.mute !== false && ["youtube", "video", "audio"].includes(g.type)));
    if (silenciar) Audio.setForcedMute(true);
    else Audio.playList(g?.audio ? "dia-" + id : listaAudio, g?.audio, listaAudio);
    // Hoja de estilos propia del regalo (se espera a que cargue)
    const cssListo = g?.css ? UI.loadCSS(g.css) : Promise.resolve();

    if (!g) {
      escenario.append(
        el("div", { class: "tarjeta envolviendo" },
          el("div", { class: "emoji-grande", "aria-hidden": "true" }, "🎁"),
          el("p", {}, "Este regalo todavía se está envolviendo… vuelve en un ratito.")
        )
      );
      return;
    }

    // Primera vez: animación de la caja abriéndose
    const primeraVez = typeof id === "number" ? !S.isOpened(id) : !S.getGiftData("visto-" + id);
    if (primeraVez) {
      await animacionCaja(escenario);
      if (token !== Advent.Router.token()) return; // el usuario ya se fue a otra vista
      if (typeof id === "number") S.markOpened(id);
      else S.setGiftData("visto-" + id, true);
    }

    await cssListo;
    if (token !== Advent.Router.token()) return;

    const ctx = {
      day: id,
      config: g,
      global: C,              // CONFIG completo (nombre, firma…)
      ui: UI,
      audio: Audio,
      pistas: Advent.Pistas,
      piezas: Advent.Piezas,
      hoy: S.todayLocalISO(),
      data: {
        get: () => S.getGiftData(id),
        set: (v) => S.setGiftData(id, v)
      }
    };

    try {
      if (g.type === "module") {
        await UI.loadScript(g.file);
        if (token !== Advent.Router.token()) return;
        const mod = Advent.gifts[id];
        if (!mod || typeof mod.render !== "function") throw new Error(`${g.file} no registró el regalo "${id}"`);
        return mod.render(escenario, ctx);
      }
      return renderGenerico(escenario, g);
    } catch (e) {
      console.error(e);
      escenario.append(
        el("div", { class: "tarjeta error" },
          el("p", {}, "Ups, este regalo no se pudo abrir 😵"),
          el("small", {}, "Revisa que el archivo exista y que el nombre esté bien escrito (mayúsculas incluidas).")
        )
      );
    }
  }

  /* Animación de la cajita (se puede saltar tocando) */
  function animacionCaja(escenario) {
    if (UI.reducedMotion()) return Promise.resolve();
    return new Promise((resolve) => {
      const caja = el("button", { class: "caja-regalo", type: "button", "aria-label": "Abrir regalo" },
        el("span", { class: "caja-tapa" }),
        el("span", { class: "caja-cuerpo" }),
        el("span", { class: "caja-brillo" })
      );
      escenario.append(caja);
      let listo = false;
      const terminar = () => {
        if (listo) return;
        listo = true;
        UI.confettiFrom(caja, 50);
        caja.classList.add("abierta");
        setTimeout(() => { caja.remove(); resolve(); }, 450);
      };
      caja.addEventListener("click", terminar);
      setTimeout(terminar, 1500);
    });
  }

  /* Regalos que no necesitan programar nada */
  function renderGenerico(escenario, g) {
    const tarjeta = el("div", { class: "tarjeta generico aparecer " + (g.clase || "") });
    switch (g.type) {
      case "imagen":
        tarjeta.append(UI.imagen(g.src, g.title, "🖼️", "img-regalo"));
        break;
      case "youtube":
        tarjeta.append(
          el("div", { class: "video-caja" },
            el("iframe", {
              src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(g.id)}?rel=0&playsinline=1`,
              title: g.title || "Video",
              allow: "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture",
              allowfullscreen: true,
              loading: "lazy"
            })
          )
        );
        break;
      case "video":
        tarjeta.append(el("div", { class: "video-caja" }, el("video", { src: g.src, controls: true, playsinline: true, preload: "metadata" })));
        break;
      case "audio":
        tarjeta.append(el("audio", { src: g.src, controls: true, preload: "metadata", class: "audio-regalo" }));
        break;
      case "texto":
        break;
      default:
        tarjeta.append(el("p", {}, `Tipo de regalo desconocido: "${g.type}"`));
    }
    if (g.texto) tarjeta.append(el("p", { class: "texto-regalo" }, g.texto));
    escenario.append(tarjeta);
    return () => tarjeta.querySelectorAll("video, audio").forEach((m) => m.pause());
  }

  /* ======================= BLOQUEO =======================
     Se muestra si intentan abrir un día que no toca. El regalo NO se carga. */
  V.bloqueo = function (cont, n) {
    const cfg = C.bloqueo || {};
    const esEspecial = n === "especial";
    const fechaObjetivo = esEspecial ? C.specialDate : S.dateOfDay(n);
    const faltan = Math.max(1, S.daysBetween(S.todayLocalISO(), fechaObjetivo));
    const r = esEspecial ? null : S.rangeOfDay(n);
    const mensajes = cfg.mensajes?.length ? cfg.mensajes : ["Todavía no 😌"];
    const mensaje = mensajes[Math.floor(Math.random() * mensajes.length)];

    const respaldo = el("div", { class: "bloqueo-respaldo", "aria-hidden": "true" },
      el("span", { class: "mano" }, "✋"), el("span", { class: "candado" }, "🔒"));
    const media = el("div", { class: "bloqueo-media" });
    let video = null;

    const usarRespaldo = () => {
      media.innerHTML = "";
      media.append(respaldo);
      Audio.setForcedMute(false);
    };

    if (cfg.youtubeId) {
      Audio.setForcedMute(true);
      media.append(el("div", { class: "video-caja" },
        el("iframe", {
          src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cfg.youtubeId)}?autoplay=1&rel=0&playsinline=1`,
          title: "Video de bloqueo",
          allow: "autoplay; encrypted-media; picture-in-picture",
          allowfullscreen: true
        })));
    } else if (cfg.video) {
      Audio.setForcedMute(true);
      video = el("video", { src: cfg.video, playsinline: true, autoplay: true, controls: true, preload: "auto" });
      video.addEventListener("error", usarRespaldo, { once: true });
      media.append(el("div", { class: "video-caja" }, video));
      // Si el navegador no deja reproducir con sonido, lo intenta en silencio
      const p = video.play();
      if (p && p.catch) p.catch(() => { video.muted = true; video.play().catch(() => {}); });
    } else {
      usarRespaldo();
    }

    cont.append(
      el("section", { class: "bloqueo" },
        el("nav", { class: "barra-superior" }, UI.backButton(r ? `#/rango/${r.id}` : "#/", "Volver")),
        el("div", { class: "tarjeta bloqueo-tarjeta" },
          media,
          el("h2", { class: "bloqueo-titulo" }, cfg.titulo || "Alto ahí ✋"),
          el("p", { class: "bloqueo-msg" }, mensaje),
          el("p", { class: "pill" },
            esEspecial
              ? `Esto se abre el 1 de enero · faltan ${faltan} ${plural(faltan, "día", "días")}`
              : `El día ${n} se abre en ${faltan} ${plural(faltan, "día", "días")}`)
        )
      )
    );

    return () => { if (video) video.pause(); };
  };

  /* ======================= CUENTA REGRESIVA ======================= */
  V.cuentaRegresiva = function (cont) {
    Audio.playList("hub");
    const objetivo = S.midnightEpoch(C.startDate);
    const casillas = {};
    const caja = el("div", { class: "cuenta" });
    for (const [k, label] of [["d", "días"], ["h", "horas"], ["m", "min"], ["s", "seg"]]) {
      casillas[k] = el("span", { class: "cuenta-num" }, "00");
      caja.append(el("div", { class: "cuenta-casilla" }, casillas[k], el("span", { class: "cuenta-label" }, label)));
    }
    cont.append(
      el("section", { class: "hub antes" },
        el("header", { class: "hub-cabecera" },
          el("h1", { class: "hub-titulo" }, C.titulo),
          el("p", { class: "hub-sub" }, "Todavía no empieza. Esto NO es un adviento cualquiera: aquí se espera.")
        ),
        caja,
        el("p", { class: "pill" }, "🔒 Nada se puede abrir hasta el día 1")
      )
    );

    const z = (v) => String(v).padStart(2, "0");
    const tick = () => {
      const resta = objetivo - S.now();
      if (resta <= 0) { Advent.Router.refresh(); return; }
      casillas.d.textContent = z(Math.floor(resta / 86400000));
      casillas.h.textContent = z(Math.floor(resta / 3600000) % 24);
      casillas.m.textContent = z(Math.floor(resta / 60000) % 60);
      casillas.s.textContent = z(Math.floor(resta / 1000) % 60);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  };

  /* ======================= 404 ======================= */
  V.noEncontrado = function (cont) {
    cont.append(
      el("section", { class: "tarjeta centrada" },
        el("div", { class: "emoji-grande", "aria-hidden": "true" }, "🧭"),
        el("p", {}, "Esta página no existe… ¿te perdiste en la nieve?"),
        el("a", { class: "btn", href: "#/" }, "Ir al inicio")
      )
    );
  };

  Advent.Views = Object.assign(Advent.Views || {}, V);
})();
