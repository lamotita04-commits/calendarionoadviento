# assets/video — Videos cortos

```
bloqueo.mp4     video que sale cuando intentan abrir un día que aún no toca
dia-XX.mp4      videos cortos de regalos (type: "video")
```
- Solo videos **cortos y ligeros** (menos de ~20 MB), en **.mp4 (H.264)** para que funcionen en iPhone y Android.
- Videos largos: súbelos a YouTube como **No listado** y usa `type: "youtube"` con su `id`.
  Para el bloqueo también puedes usar YouTube: `bloqueo.youtubeId` en `js/config.js`.
- Si `bloqueo.mp4` no existe, la pantalla de bloqueo muestra una mano ✋ y un candado animados.
- Los navegadores pueden bloquear el autoplay con sonido; en ese caso el video arranca en silencio.
