# Frostmail

**[Play Frostmail](https://eazyhood.github.io/frostmail/)** · [Jugar en español](#correo-del-valle) · [Download the offline game](https://github.com/EazyHood/frostmail/raw/refs/heads/main/docs/index.html)

![The courier clears a stretch of lake ice under the cable car.](docs/cable.jpg)

Six days of snow have cut off the valley. The mailbag holds twelve letters. The only way down is by sled.

Take the shortest line between the red flags or swing out for the row of gold stamps. Each stamp buys you a little more boost. Blue ice is quick, but a late turn can put the next house on the wrong side of the sled.

| Route | Distance | Letters | Gold time |
| --- | ---: | ---: | ---: |
| Juniper Pass | 785 m | 3 | 34.20 s |
| Glacier Mail | 1,090 m | 4 | 45.50 s |
| Northern Bell | 1,410 m | 5 | 56.85 s |

## Take the first turn

Open the game in a current browser with WebGL 2. Choose a route, check **Steering assist** for a guided first pass and start the run. Gravity takes care of acceleration. In the last 68 m, press **E** or tap the envelope to stamp that letter. Then cross between the two red flags. Time the stamp in the green zone, between 32 and 15 metres from the gate, for 180 extra points. Aim for the centre to earn a larger charge.

| Action | Keyboard | Touch | Standard gamepad |
| --- | --- | --- | --- |
| Steer | A / D or ← / → | Left and right | Left stick or D-pad |
| Tuck and boost | W, ↑ or Shift | Hold the orange chevron | A or right trigger |
| Brake | S, ↓ or Space | Hold the down arrow | B or left trigger |
| Stamp a letter | E or Enter | Tap the envelope | X |
| Pause | P or Esc | Pause button | Start |

After a missed gate or an unstamped letter the clock adds 2.8 seconds. A crash costs 1.8 seconds. Already posted mail stays delivered. After three failed tries on a section, the guide helps with the next gate. With guidance on, the sled waits near the gate if the envelope needs a stamp. The clock keeps running. Any run that used guidance goes into the assisted table.

The **μ** on the speedometer is the coefficient of friction. Ice, packed snow and powder have different friction, stopping distance and lateral response. Brake before the ice. Carry speed over a ramp, then steer in the air to bank the sled. A landing adds charge.

Finish without a penalty to save a ghost. A negative split means you are ahead. Assisted and manual ghosts have separate records. Pause anywhere for four camera angles and a 1600 × 900 JPEG.

## Correo del Valle

Pulsa **ES** en la portada. Elige una de las tres rutas y activa **Giro asistido** para conocerla. El trineo acelera solo. En los últimos 68 m pulsa **E** o toca el sobre y cruza entre las banderas rojas para entregar cada carta. Si sellas en la zona verde, entre los 32 y 15 metros, ganas 180 puntos. Los sellos dorados recargan el impulso.

Usa las flechas para girar, la de arriba para acelerar y la de abajo para frenar. En el hielo conviene girar antes. El mando y los controles táctiles ofrecen las mismas acciones. En la pausa puedes cambiar el idioma, reducir el movimiento, ajustar la música y los efectos o guardar una foto.

Cuando completes una ruta sin penalizaciones, vuelve a jugar para medirte contra tu fantasma. La diferencia negativa te indica que llevas ventaja.

## Build and test

The whole game, including fonts and license notices, lives in [docs/index.html](docs/index.html). You can open that file directly. For consistent local saves, serve it from the same origin on each visit.

Use Node.js 22 or later to rebuild from source.

```sh
npm ci
npm test
npm run build
python -m http.server 8080 --directory docs
```

Open `http://localhost:8080/`. There is no server-side game logic. A 120 Hz simulation handles steering, jumps, checkpoints and scoring. Rendering takes place on a separate frame clock. Tests exercise all three finishes, recovery, friction, local records, invalid replays and the coast after the line.

For visual and sound checks, run `node tools/proof.mjs` and serve `tmp/proof` on a separate port. On that development build, `?level=1&metres=275&boost&camera=0` shows a frozen moment on Glacier Mail. The `?mix` page renders a short offline stereo mix for each route. These checks are separate from the game.

## Credits and privacy

A game by **EazyHood**, built with assistance from OpenAI Codex for design, programming, model construction, sound and testing. The courier, the village, the three routes, the typography treatments, the stamp illustrations and the music were made for this game. Three.js draws the scene. The browser synthesizes music and effects with Web Audio.

[Notices for Three.js, Barlow Condensed, DM Sans and Archivo Black](docs/LICENSES.txt) are included with the build. The game keeps settings, times and ghost runs in the browser. There are no accounts, analytics, ads or remote game services. Private browsing or blocked storage may discard records.
