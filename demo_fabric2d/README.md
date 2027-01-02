# demo_fabric2d

The demo of fabric2d (`plugins/fabric2d`): cloth in the wind.

- `yard`, isometric: a hero in a cape, three flags on masts, a banner on a gate, a cloth over two crates and another over a post.
- `yard_topdown`: the same yard by the other camera from above.
- `wall`, side-on: the hero in a cape and a scarf, flags and a pennant along a hill, and banners on a wall.

## Keys

W A S D or the arrows walk, Shift runs, Space jumps, E rolls, Tab goes to the next place. On a gamepad: left stick, L3, A, X, Back.

## Files

- `assets/yard.fabrics.json`, `assets/wall.fabrics.json`: the fabrics.
- `assets/yard.shapes2d.json`, `assets/yard.terrain2d.json`, `assets/wall.terrain2d.json`: the places.
- `assets/demo_fabric2d.items.json`: the hero and the materials.

## Playing it

`yarn dev`, then `localhost:5173/games/demo_fabric2d/index.html`, or `dev.html` for the testbed. With a server: `yarn serve demo_fabric2d`, then `client.html`.

## Remaking the art

`yarn bake demo_fabric2d` draws `assets/sheets/` from the library's `sprites/character` and `sprites/ground`.
