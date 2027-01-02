# demo_terrain2d

The demo of terrain2d (`plugins/terrain2d`): a hero walking three lands, each one field file.

- `valley`, isometric: a river with sand banks, two terraces with ramps up them, a mound, paths and a cobbled square. Two woods of
  trees and junipers thin out into the open with tufts round each tree, boulders lie on the high ground, flowers grow in patches with
  fireflies over them, and reeds stand along the water's edge.
- `hills`, side-on: a hill, a pond, a cave with a back wall, and two floating islands, with two woods, boulders on the high ground, and
  fireflies over the flowers.
- `endless`, isometric: rolling ground with no end, woods, ponds, sand, boulders and flowers in every direction, made as the hero comes to it and let go of
  when they have gone.

## Keys

W A S D or the arrows walk, Shift runs, Space jumps, E rolls, Tab goes to the next land. On a gamepad: left stick, L3, A, X,
Back.

## Files

- `assets/valley.terrain2d.json`, `assets/hills.terrain2d.json`, `assets/endless.terrain2d.json`: the lands, and what grows on each in its `scatter`.
- `assets/valley.effects.json`, `assets/hills.effects.json`: the fireflies.
- `assets/demo_terrain2d.items.json`: the materials, the plants and the hero. `yarn bake demo_terrain2d` draws them into
  `assets/sheets/`.

`yarn dev`, then `localhost:5173/games/demo_terrain2d/index.html`, or `dev.html?scene=hills` for the testbed.
