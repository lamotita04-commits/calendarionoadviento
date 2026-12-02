/* =====================================================================
   state.js — Fecha, progreso guardado, login y candados.

   IMPORTANTE (seguridad):
   - No hay backend. Todo esto es "anti-trampa ligera": frena a curiosos,
     no a alguien que sepa abrir las herramientas de desarrollador.
   - El repo es público: cualquiera puede leer los archivos de js/gifts/.
     La única forma real de esconder un regalo es subirlo el día que toca.
   ===================================================================== */

window.Advent = window.Advent || {};

(function () {
  const C = window.CONFIG;
  const KEY = "advent.state.v1";
  const DIA_MS = 86400000;

  const S = {};

  /* ---------- Hash de la clave (cyrb53, dominio público) ----------
     No es criptografía seria; solo evita que la clave se lea tal cual. */
  function cyrb53(str, seed = 0) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  // La clave no distingue mayúsculas ni espacios al inicio/final.
  const normalizar = (t) => String(t || "").trim().toLowerCase();
  Advent.hash = (texto) => cyrb53(normalizar(texto));

  /* ---------- Guardado (localStorage con plan B en memoria) ---------- */
  const porDefecto = () => ({
    openedDays: [],        // días ya abiertos, p. ej. [1, 2, 3]
    scratchByDate: {},     // { "2026-12-03": { symbols, revealed, done } }
    giftData: {},          // datos propios de cada regalo (p. ej. "ya completado")
    pistas: {},            // pistas ya entregadas: { "d10-bingo": "2026-12-05" }
    lastVisit: null,
    unlocked: false,       // ya pasó la clave
    muted: false,          // la persona silenció la música
    tema: null             // "dia" | "tarde" | "noche" (botón ☀️🌇🌙)
  });

  let datos = porDefecto();
  let persistente = true;

  S.load = function () {
    try {
      const prueba = "__advent_test__";
      localStorage.setItem(prueba, "1");
      localStorage.removeItem(prueba);
    } catch (e) {
      persistente = false; // modo incógnito o almacenamiento bloqueado
      return;
    }
    try {
      const crudo = localStorage.getItem(KEY);
      if (crudo) datos = Object.assign(porDefecto(), JSON.parse(crudo));
    } catch (e) {
      console.warn("Estado dañado, se reinicia.", e);
      datos = porDefecto();
    }
  };

  S.save = function () {
    if (!persistente) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(datos));
    } catch (e) {
      persistente = false;
    }
  };

  S.get = () => datos;
  S.isPersistent = () => persistente;

  S.checkPassword = (texto) => Advent.hash(texto) === C.passwordHash;
  S.setUnlocked = (v) => { datos.unlocked = !!v; S.save(); };
  S.setMuted = (v) => { datos.muted = !!v; S.save(); };
  S.setTema = (t) => { datos.tema = t; S.save(); };

  S.isOpened = (n) => datos.openedDays.includes(n);
  S.markOpened = (n) => {
    if (!S.isOpened(n)) {
      datos.openedDays.push(n);
      datos.openedDays.sort((a, b) => a - b);
      S.save();
    }
  };

  S.getGiftData = (id) => datos.giftData[id];
  S.setGiftData = (id, valor) => { datos.giftData[id] = valor; S.save(); };

  S.getScratch = (fecha) => datos.scratchByDate[fecha];
  S.setScratch = (fecha, valor) => { datos.scratchByDate[fecha] = valor; S.save(); };

  S.touchVisit = () => { datos.lastVisit = S.todayLocalISO(); S.save(); };

  /* Borra todo el progreso (útil para pruebas: Advent.reset() en la consola) */
  Advent.reset = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  };

  /* ---------- Reloj ----------
     Fuente de la hora, en este orden:
       1) ?fecha=AAAA-MM-DD en la URL → SOLO en local (archivo o localhost),
          para probar cualquier día sin esperar.
       2) Hora del servidor de GitHub Pages (cabecera "Date"), si
          usarHoraDelServidor es true. Evita la trampa de adelantar el reloj.
       3) Reloj del dispositivo. */
  let desfaseMs = 0;
  let fechaFalsa = null;
  S.timeSource = "local";

  const esLocal = () =>
    location.protocol === "file:" ||
    ["localhost", "127.0.0.1", "", "[::1]"].includes(location.hostname);

  S.syncTime = async function () {
    const f = new URLSearchParams(location.search).get("fecha");
    if (f && /^\d{4}-\d{2}-\d{2}$/.test(f) && esLocal()) {
      fechaFalsa = f;
      S.timeSource = "simulada";
      return;
    }
    if (!C.usarHoraDelServidor || location.protocol === "file:") return;
    try {
      const ctrl = new AbortController();
      const corte = setTimeout(() => ctrl.abort(), 3000);
      const t0 = Date.now();
      // "?t=" evita que la CDN devuelva una respuesta vieja
      const r = await fetch(location.pathname + "?t=" + t0, {
        method: "HEAD", cache: "no-store", signal: ctrl.signal
      });
      const t1 = Date.now();
      clearTimeout(corte);
      const cabecera = r.headers.get("date");
      if (!cabecera) return;
      const edad = parseInt(r.headers.get("age") || "0", 10) || 0;
      const servidor = Date.parse(cabecera) + edad * 1000 + 500; // "Date" tiene precisión de 1 s
      if (Number.isNaN(servidor)) return;
      desfaseMs = servidor - (t0 + t1) / 2;
      S.timeSource = "servidor";
    } catch (e) {
      // Sin red o sin cabecera: se queda con el reloj local.
    }
  };

  /* Desfase horario (ms) de la zona configurada en un instante dado */
  function desfaseZona(ms) {
    const p = new Intl.DateTimeFormat("en-US", {
      timeZone: C.timeZone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).formatToParts(new Date(ms));
    const g = (t) => +p.find((x) => x.type === t).value;
    const comoUTC = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"), g("second"));
    return comoUTC - Math.floor(ms / 1000) * 1000;
  }

  /* Instante (ms) en que empieza el día "iso" en la zona configurada */
  S.midnightEpoch = function (iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const aprox = Date.UTC(y, m - 1, d);
    try { return aprox - desfaseZona(aprox); } catch (e) { return new Date(y, m - 1, d).getTime(); }
  };

  /* "Ahora" en milisegundos, corregido con la hora del servidor */
  S.now = function () {
    if (fechaFalsa) return S.midnightEpoch(fechaFalsa) + 12 * 3600000; // mediodía del día simulado
    return Date.now() + desfaseMs;
  };

  /* Fecha de hoy como "AAAA-MM-DD" en la zona horaria configurada (NO en UTC) */
  S.todayLocalISO = function () {
    if (fechaFalsa) return fechaFalsa;
    const ahora = new Date(S.now());
    try {
      const p = new Intl.DateTimeFormat("en-CA", {
        timeZone: C.timeZone, year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(ahora);
      const g = (t) => p.find((x) => x.type === t).value;
      return `${g("year")}-${g("month")}-${g("day")}`;
    } catch (e) {
      // Zona horaria inválida: usa la fecha local del navegador
      const z = (n) => String(n).padStart(2, "0");
      return `${ahora.getFullYear()}-${z(ahora.getMonth() + 1)}-${z(ahora.getDate())}`;
    }
  };

  /* ---------- Fechas del calendario ---------- */
  const aUTC = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  S.daysBetween = (a, b) => Math.round((aUTC(b) - aUTC(a)) / DIA_MS);
  S.addDays = (iso, n) => new Date(aUTC(iso) + n * DIA_MS).toISOString().slice(0, 10);

  S.totalDays = () => S.daysBetween(C.startDate, C.lastDayDate) + 1;
  S.dateOfDay = (n) => S.addDays(C.startDate, n - 1);

  /* Fase actual: "antes" | "activo" | "especial" */
  S.phase = function () {
    const hoy = S.todayLocalISO();
    if (hoy < C.startDate) return "antes";
    if (hoy >= C.specialDate) return "especial";
    return "activo";
  };

  /* Día del calendario que toca hoy (0 antes de empezar) */
  S.currentDay = function () {
    const fase = S.phase();
    if (fase === "antes") return 0;
    if (fase === "especial") return S.totalDays();
    return Math.min(S.daysBetween(C.startDate, S.todayLocalISO()) + 1, S.totalDays());
  };

  /* Día que se usa para encender capas del fondo (en modo especial, todas) */
  S.backgroundDay = () => (S.phase() === "especial" ? 999 : S.currentDay());

  S.isDayUnlocked = (n) => n >= 1 && n <= S.currentDay();

  /* Rango al que pertenece un día */
  S.rangeOfDay = (n) => C.ranges.find((r) => r.days.includes(n));

  Advent.State = S;
})();
