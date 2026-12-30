# demo_postprocess3d

The demo of the `postprocess3d` plugin: an avenue of lamps with a knot turning on a block in the middle, two
balls close to the camera, and postprocess3d's five effects over it.

## Controls

| key | effect |
|---|---|
| 1 | depth of field: the knot sharp, the balls and the far lamps blurred |
| 2 | chromatic aberration: red and blue apart toward the edges |
| 3 | vignette: dark corners |
| 4 | the PlayStation's dither, at 320 × 180 |
| 5 | the LUT: every colour of the picture changed for the one its look gives |
| 6 | the LUT's next look: a warm sunset, a cold blue cave, black and white |

The bottom right says which are on, and which look the LUT has. Press 5 twice to see the avenue without the
look and with it.

## The dev page

`dev.html` has a switch for each effect and a slider for each of its numbers, live, and `copy effects JSON`
copies the list for the scene file.

## Playing it

```
yarn dev
```

then open `/games/demo_postprocess3d/index.html`. Against its server:

```
yarn serve demo_postprocess3d
```

then open `/games/demo_postprocess3d/client.html`.

Everything is drawn from three.js shapes by `stage.client.ts`, from `assets/demo_postprocess3d.json`. The looks
are `assets/sunset.cube`, `cave.cube` and `mono.cube`, written by `node games/demo_postprocess3d/assets/looks.mjs`.
