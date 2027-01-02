# demo_grass2d

The demo of grass2d (`plugins/grass2d`), alive on terrain2d's land in each way a 2D world is seen.

- `meadow`, isometric: a hero in a meadow with a field of wheat, a river and a hill. The grass is thick and thin and green and dry in patches,
  gusts roll over it, and who runs through it leaves a trail that stands up again.
- `drive`, seen from above: a rally car on wide fields, which lays the grass down the way it goes.
- `hills`, side-on: grass along every hill and floating island, and wheat on one of them.

## Keys

W A S D or the arrows walk or drive, Shift runs or pulls the handbrake, Space jumps, E rolls, Tab goes to the next place. On a
gamepad: left stick, L3, A, X, Back.

## Files

- `assets/field.grasses.json`, `assets/drive.grasses.json`, `assets/side.grasses.json`: the grasses of each scene.
- `assets/*.terrain2d.json`: the lands.
- `assets/demo_grass2d.items.json`: the materials, the trees, the hero and the car.

## Playing it

`yarn dev`, then `localhost:5173/games/demo_grass2d/index.html`, or `dev.html` for the testbed, whose panel has the grasses' own numbers. With a
server: `yarn serve demo_grass2d`, then `client.html`.

## Remaking the art

`yarn bake demo_grass2d` draws `assets/sheets/` from the library's `sprites/character`, `sprites/car`, `sprites/ground` and `sprites/item`.
