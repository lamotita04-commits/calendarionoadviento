# assets/audio — Música y sonidos

Las listas se definen en `js/config.js` → `audios`. De cada lista suena una pista al azar, en bucle.

**Nombres esperados por la config de ejemplo:**
```
hub-01.mp3  hub-02.mp3      pantalla principal
rango1-01.mp3               días 1–10
rango11-01.mp3              días 11–20
rango21-01.mp3              días 21–30
rango31-01.mp3              día 31
rasca-01.mp3                rasca y gana
especial-01.mp3             1 de enero
```
- Minúsculas, sin espacios ni tildes. Formato **.mp3** (funciona en todos los navegadores).
- Peso: 128 kbps está bien; intenta que cada pista pese menos de 4–5 MB.
  GitHub rechaza archivos de más de 100 MB y recomienda que el repo no pase de 1 GB.
- Si un archivo no existe, simplemente no suena (aparece un aviso en la consola).
- Un día puede tener su propia música: en su entrada de `gifts` pon `audio: ["assets/audio/dia-05.mp3"]`.
- Para que un día no tenga música de fondo: `mute: true`.
- Usa música que puedas compartir (propia, libre de derechos o grabaciones tuyas).
