# Frostmail

**[Play Frostmail](https://eazyhood.github.io/frostmail/)** · [Jugar en español](#correo-del-valle) · [Download the offline game](https://github.com/EazyHood/frostmail/raw/refs/heads/main/docs/index.html)

![Gold wings over a lake reflecting the northern lights](docs/flight.jpg)

Six envelopes left. Somewhere above the station, the last train is winding its way home. You have a sled and enough red thread to crisscross the valley.

## The Red Line

Start at the viaduct. Head downhill towards the mill, or open the map and choose another envelope. Deliver within 26 metres. Each delivery leaves a red thread along the path you took. Follow the thread to gain speed. Cut across it at an angle to unfurl a pair of paper wings.

The order is yours. A short route keeps you low. A longer one can put a crossing exactly where you need to clear a forest. The striped windsocks at the jumps point downwind. Bank into a gust or hold the brake for a steeper descent.

- For a first flight, select **Airmail route** on the map. Close three loops for the Pilot stamp. You can leave the route by choosing a different envelope.
- For a gentle ride, enable **Steering assist** and toggle **Cruise**. Brake to disengage cruise. The sled waits for you to deliver each letter.
- Bring the seventh letter back to the station. You can stay after the train passes. Nine lost letters under the aurora tell a second story. Find all nine to unlock the Sunwings and take off at will while riding in the completed valley.
- **Return to last stop** in the pause menu gets you unstuck. **Start a new delivery** clears the route and its timer while keeping the golden letters and your records.

| Action | Keyboard | Touch | Standard gamepad |
| --- | --- | --- | --- |
| Steer | A / D or ← / → | Left and right | Left stick or D-pad |
| Ride or boost | W, ↑ or Shift | Hold the orange chevron | A or right trigger |
| Brake or land sooner | S, ↓ or Space | Hold the down arrow | B or left trigger |
| Deliver, stamp or use Sunwings | E or Enter | Tap the action button | X |
| Valley map | Q | Tap the map | Y |
| Pause | P or Esc | Pause button | Start |

In the valley, **C** toggles cruise and **H** opens the riding guide. **M** toggles sound. You can adjust the music and effects separately, reduce motion or take a photograph from four angles.

![The midnight mail train above the station](docs/train.jpg)

## Time trials

Select **Time trials** on the title screen for three downhill races. The red flags mark a gate. Gold stamps refill your boost.

| Route | Distance | Letters | Gold time |
| --- | ---: | ---: | ---: |
| Juniper Pass | 785 m | 3 | 34.20 s |
| Glacier Mail | 1,090 m | 4 | 45.50 s |
| Northern Bell | 1,410 m | 5 | 56.85 s |

Gravity takes care of acceleration. In the last 68 m, press **E** or tap the envelope to stamp a letter. Cross between the two red flags. Time the stamp in the green zone, between 32 and 15 metres from the gate, for 180 extra points. Aim for the centre to earn a larger charge.

After a missed gate or an unstamped letter the clock adds 2.8 seconds. A crash costs 1.8 seconds. Already posted mail stays delivered. After three failed tries on a section, the guide helps with the next gate. With guidance on, the sled waits near the gate if the envelope needs a stamp. The clock keeps running. Any run that used guidance goes into the assisted table.

The **μ** on the speedometer is the coefficient of friction. Ice, packed snow and powder have different friction, stopping distance and lateral response. Brake before the ice. Carry speed over a ramp, then steer in the air to bank the sled. A landing adds charge.

Finish without a penalty to save a ghost. A negative split means you are ahead. Assisted and manual ghosts have separate records. Pause anywhere for four camera angles and a 1600 × 900 JPEG.

## Correo del Valle

Pulsa **ES** en la portada. En **El hilo rojo** decides en qué orden entregar seis cartas. La séptima vuelve a la estación. Acelera con ↑, gira con ← y → y frena con ↓. Cuando estés a menos de 26 metros, pulsa **E** o toca el sobre. Cada entrega deja tu recorrido bordado en la nieve.

Sigue el hilo rojo para acelerar y crúzalo en ángulo para desplegar las alas. Las mangas de rayas te indican hacia dónde te llevará el viento. Abre el mapa con **Q** y elige **Ruta aérea** para practicar. Al cerrar tres lazos consigues el sello de piloto. Si activas **Giro asistido** y **Crucero** con **C**, el trineo te acerca a tu destino. Tú haces cada entrega. Frena para salir del crucero.

Después del tren, busca las nueve cartas perdidas. Cuando las reúnas, toma velocidad y pulsa **E** en paseo libre para volar. Si te atascas, vuelve a la última parada desde la pausa.

En **Contrarreloj**, sella cada carta con **E** en los últimos 68 metros y cruza entre las banderas. Si sellas entre 32 y 15 metros antes de la puerta, ganas 180 puntos. Termina sin penalizaciones para competir contra tu fantasma.

![A race beneath the cable car](docs/cable.jpg)

## Build and test

Open the game in a recent WebGL 2 browser. The whole game, including fonts and license notices, lives in [docs/index.html](docs/index.html). You can open that file directly. For consistent local saves, serve it from the same origin on each visit.

Use Node.js 22 or later to rebuild from source.

```sh
npm ci
npm test
npm run build
python -m http.server 8080 --directory docs
```

Open `http://localhost:8080/`. There is no server-side game logic. A 120 Hz simulation handles steering, jumps, checkpoints and scoring. Rendering takes place on a separate frame clock. Tests exercise all three finishes, recovery, friction, local records, invalid replays and the coast after the line.

Run `node tools/handling.mjs` for repeatable brake, glide and route checks. On level ground in still air, starting at 72 km/h, the sled stops in roughly 34 metres on ice, 22 metres on packed snow and 16 metres in powder.

For visual and sound checks, run `node tools/proof.mjs` and serve `tmp/proof` on a separate port. On that development build, `?level=1&metres=275&boost&camera=0` shows a frozen moment on Glacier Mail. The `?mix` page renders a short offline stereo mix for each route. These checks are separate from the game.

## Credits and privacy

A game by **EazyHood**, built with assistance from OpenAI Codex for design, programming, model construction, sound and testing. The courier, the village, the three routes, the typography treatments, the stamp illustrations and the music were made for this game. Three.js draws the scene. The browser synthesizes music and effects with Web Audio.

[Notices for Three.js, Barlow Condensed, DM Sans and Archivo Black](docs/LICENSES.txt) are included with the build. The game keeps settings, routes, letters, times and ghost runs in the browser. There are no accounts, analytics, ads or remote game services. Private browsing or blocked storage may discard records.
