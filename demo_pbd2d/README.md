# demo_pbd2d

The demo of pbd2d (`plugins/pbd2d`): dirt, mud, snow and sand as loose grains.

- `yard`, isometric: a jeep drives through heaps of each on a concrete yard, past crates and barrels, and tips more out in front of it.
- `yard_topdown`: the same yard by the other camera from above.
- `hopper`, side-on: a spout over a funnel, with shelves and two turning paddles under it.

## Keys

In the yard W A S D or the arrows drive, Space brakes, E tips a load, C is the other camera. Over the hopper A and D move the spout and E pours. 1 to 4 choose dirt,
mud, snow or sand, R starts again, Tab goes to the next place. On a gamepad: triggers and left stick, A, X, RT, Y, Back.

## Files

- `assets/yard.shapes2d.json`, `assets/yard.terrain2d.json`, `assets/hopper.shapes2d.json`: what stands in each.
- `assets/demo_pbd2d.json`: how the seat pours, the camera, and what is written over the game.
- `plugins/tipper`: hands what the seat pours to pbd2d.
- `assets/demo_pbd2d.items.json`: the jeep and the materials.

## Playing it

`yarn dev`, then `localhost:5173/games/demo_pbd2d/index.html`, or `dev.html` for the testbed. With a server: `yarn serve demo_pbd2d`, then `client.html`.

## Remaking the art

`yarn bake demo_pbd2d` draws `assets/sheets/` from the library's `sprites/car` and `sprites/ground`.
