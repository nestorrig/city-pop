# City Pop

Escena de escritorio en Three.js WebGPU, Vite y GSAP. Las mallas de ahora son reservas. Cuando lleguen los glTF se sustituyen sin cambiar las clases.

## Correr

```bash
npm install
npm run dev
```

## Modelos y música

En `src/config/assets.js`:

- `MODELS.monitor`, `can`, `floppy`, `citrus`, `bot` apuntan a un `.glb` en `public/models/`.
- `MUSIC` apunta a `public/audio/fondo.mp3`. Si el archivo no está, suena un loop hecho con Tone.js.

## Controles

- Arrastrar mueve la cámara.
- Clic en un objeto hace zoom y suena un golpe.
- Hover suena un blip.
- Flechas izquierda y derecha cambian de plano.
- `M` silencia. `Espacio` pausa o reanuda la música.
- El scroll de la página dispara los mismos planos con ScrollTrigger.
