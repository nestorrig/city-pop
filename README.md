# City Pop

Escena de escritorio en Three.js WebGPU, Vite y GSAP. Las mallas de ahora son reservas. Cuando lleguen los glTF se sustituyen sin cambiar las clases.

## Planeación

### Frase

Mi carta es el City Pop y quien la abra descubrirá un día en una habitación en los años 90.

### Ficha de mi carta

Género: City Pop
Qué lo hace reconocible:

- Colores saturados, pasteles y neón
- Escenarios de verano y vida urbana
- Aire resort, yuppie y retrofuturista
- Influencia pop art y surrealismo publicitario

### Sistema Visual

![Sistema visual](public/img/sistema-visual.png)

### Storyboard

![Storyboard](public/img/storyboard.jpeg)

### Interacción

El usuario podrá pasar entre día y noche con el scroll, mover la cámara con el mouse y hacer clic sobre objetos para hacer zoom hacia ellos.

### Lista de assets tentativa:

- Modelos 3D
  - Macintosh
  - Can
  - Tamagotchi
  - Disco
- Audio
  - Canciones de City Pop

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
