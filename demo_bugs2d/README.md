# demo_bugs2d

The demo of bugs2d (`plugins/bugs2d`), with a hero to walk among them.

- `garden`, isometric: butterflies and dragonflies over flower beds, bees about a hive, a cloud of gnats, ants that go round two crates and carry leaves back, and a spider that builds a web in a frame.
- `garden_topdown`: the same garden by the other camera from above.
- `porch`, side-on: a porch with a web in it, gnats and bees in the air, and ants along the ground.

A butterfly that has landed is off when the hero comes near, and a bug that flies into a finished web stays there.

## Keys

W A S D or the arrows walk, Shift runs, Space jumps, E rolls, Tab goes to the next place. On a gamepad: left stick, L3, A, X, Back.

## Files

- `assets/garden.bugs2d.json`, `assets/porch.bugs2d.json`: the bugs, each look drawn in letters.
- `assets/*.shapes2d.json`, `assets/*.terrain2d.json`: the places.
- `assets/demo_bugs2d.items.json`: the hero, the materials and the plants.

## Playing it

`yarn dev`, then `localhost:5173/games/demo_bugs2d/index.html`, or `dev.html` for the testbed. With a server: `yarn serve demo_bugs2d`, then `client.html`.

## Remaking the art

`yarn bake demo_bugs2d` draws `assets/sheets/` from the library's `sprites/character`, `sprites/ground` and `sprites/item`.
