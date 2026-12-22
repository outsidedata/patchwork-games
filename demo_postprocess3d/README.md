# demo_postprocess3d

The demo of the `postprocess3d` plugin: an avenue of lamps with a knot turning on a block in the middle, two
balls close to the camera, and postprocess3d's four effects over it.

## Controls

| key | effect |
|---|---|
| 1 | depth of field: the knot sharp, the balls and the far lamps blurred |
| 2 | chromatic aberration: red and blue apart toward the edges |
| 3 | vignette: dark corners |
| 4 | the PlayStation's dither, at 320 × 180 |

The bottom right says which are on.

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

Everything is drawn from three.js shapes by `stage.client.ts`, from `assets/demo_postprocess3d.json`.
