# demo_particle2d

The demo of the `particle2d` plugin, in render2d's three modes. Every effect plays from the moment the page opens.

- `main`, from the side: a dark hall, a plinth for each effect, a comet circling over it and a ball that throws up dust.
- `isometric` and `topdown`: one court, seen by two cameras. Its effects, its shapes and its numbers are the same three files in
  both scenes; only `world.render2d` differs.

Tab, or a gamepad's Back, goes on to the next scene.

| effect | shows |
|---|---|
| `torch` | own shapes, colour, size and opacity as stops over life; in the court its smoke erodes |
| `sparks` | stretched `streak`s that bounce off the floor, the plinths, the wall and the crates, and come to rest |
| `smoke` | a billowing column: `heat`'s turbulence and scroll, `column`'s pull to its axis, `air`'s wind |
| `vortex` | `whirl`: a swirl and a pull to a ring; in the court a dust devil turning over the ground, its rings `mark`s |
| `fountain` | a driver: its speed is `pressure`, which the shelf drives on the ledger row, swelling and falling |
| `firework` | `star`s thrown `outward` in `air` and gravity, each carrying a trail of `glitter` |
| `storm` | a cloud, and carried effects whose `bolt` and `bolt2` beams are lightning |
| `blast` | `blastwave`, a push that ends a tenth of a second in, and rocks that bounce; in the court they scatter over the ground, and a scorch is left under them |
| `comet` | ridden on the kite's row (`from`), its sparks inheriting half its speed; in the court its tail is a `ribbon` |
| `track` | the court's cart: marks laid end to end by `apart`, on the layer under everything |
| `dust` | thrown by the page (`bouncer.client.ts`) the frame the ball's row lands |

## Files

- `main.scene.json`, `isometric.scene.json`, `topdown.scene.json`: the scenes.
- `assets/effects.json`, `assets/hall.shapes2d.json`, `assets/demo_particle2d.json`: the hall's effects, shapes and numbers.
- `assets/court.effects.json`, `assets/court.shapes2d.json`, `assets/court.json`: the court's.

The shelf's definition lists the exhibits: each its effect, its point, whether it streams or bursts every so many seconds, and the
drivers the shelf drives. Everything that stands is shapes2d's, which the particles bounce off. The effects are drawn with particle2d's own
shapes, so the demo has no art of its own.

## The dev page

`dev.html?scene=isometric` opens a scene. Three's stats panel is at the top left. The panel holds
`world.particle2d`'s `hold`, the effects file's `cap`, how many particles the page draws, each driver
of the file with its value now and a hold that drives it from the page, and a render2d folder (zoom,
where the camera looks, the background and the mosaic). Changes apply to the running page only;
"copy world.particle2d JSON" copies the values for the scene file, and "reset to the file" puts the
file's back.

## Playing it

```
yarn dev
```

then open `/games/demo_particle2d/dev.html`, or `/games/demo_particle2d/index.html` for the plain
game. Against its server:

```
yarn serve demo_particle2d
```

then open `/games/demo_particle2d/client.html`.
