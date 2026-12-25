# MELANGE

**The Arrakis Extraction Protocol**  
**Control the spice. Survive the sands.**

MELANGE currently contains only its cinematic opening/loading screen. The
backend folder is a placeholder; no control room or operational screens are
implemented.

## Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

For a production build, run `npm run build` from `frontend`.

## Required media

Place the provided background image at
`frontend/public/images/arrakis-background.png` and the ambient audio at
`frontend/public/audio/ambient-music.mp3`. The opening screen uses those exact
paths and does not substitute other media. The image is required for the loading
sequence to reach its ready state; audio is optional and can be enabled from
the on-screen sound control if browser autoplay is blocked.
