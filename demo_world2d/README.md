# demo_world2d

The demo of world2d (`plugins/world2d`): the library's light lab, a row of rooms each built to try one condition of light inside, as an isometric pixel-art place.

Walking into a room takes its roof off and its near walls down. Walking behind a house opens a hole in it. The people on the street are the solver's own.

## Keys

| key | gamepad | what |
|---|---|---|
| W A S D, arrows | left stick | walk |
| Shift | L3 | run |
| E | A | open or shut the door before the hero, or pull the lever |
| T | Y | take the torch out, or put it away |
| N | Back | day to night, and back |

## Files

- `lab.scene.json`: `world.world2d`, the light and what becomes of each layer.
- `assets/demo_world2d.shoot.json`: how the place is shot. `assets/lab.terrain2d.json`: the ground and what grows on it.
- `assets/demo_world2d.cast.json`: which sheet each of the solver's people is drawn from.
- `assets/demo_world2d.items.json`: the people, the plants and the ground's materials, in `assets/sheets/`.
- `assets/lab3d/`: the place in 3D, which only the bake opens. `assets/lab/`: its layers, which the game draws.

`yarn bake demo_world2d` makes all of it. `yarn bake demo_world2d lab` only shoots the place again, and `yarn bake demo_world2d sheets` only makes the sheets.

`yarn dev`, then `localhost:5173/games/demo_world2d/index.html`, or `dev.html` for the testbed: its panel leaves out any layer, shows the colour, the facing or the light alone,
and changes the effect on each layer.
