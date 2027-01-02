# demo_terrain2d

The demo of terrain2d (`plugins/terrain2d`): a hero walking two lands, each one field file.

- `valley`, isometric: a river with sand banks, two terraces with ramps up them, a mound, paths, a cobbled square, and trees,
  junipers, boulders, flowers and reeds.
- `hills`, side-on: a hill, a pond, a cave with a back wall, and two floating islands.

## Keys

W A S D or the arrows walk, Shift runs, Space jumps, E rolls, Tab goes to the other land. On a gamepad: left stick, L3, A, X,
Back.

## Files

- `assets/valley.terrain2d.json`, `assets/hills.terrain2d.json`: the lands.
- `assets/demo_terrain2d.items.json`: the materials, the plants and the hero. `yarn bake demo_terrain2d` draws them into
  `assets/sheets/`.

`yarn dev`, then `localhost:5173/games/demo_terrain2d/index.html`, or `dev.html?scene=hills` for the testbed.
