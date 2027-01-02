# demo_item2d

The demo of item2d (`plugins/item2d`): an isometric yard of the library's kit items, each a sprite sheet, all at 45.25 pixels
a metre so they stand at their true sizes.

- **Loose**: two houses, an airplane, a mailbox, a signpost, a well, trees, barrels, crates, an anvil, a wrench, a torch and a
  sword.
- **Held and worn**: a soldier with a steel cap, a shield and a sword, a blacksmith with a hammer, an old woman with a
  crook and a farmer with a torch, each walking a path.

The worker is the seat's. The wrench, the torch and the sword can be picked up, all three at once.

## Keys

W A S D or the arrows walk, Shift runs. F picks up the nearest thing the worker can hold, or puts down the last one. R turns
the nearest item to its next way round. On a gamepad: left stick, L3, X and Y.

## Files

- `assets/demo_item2d.items.json`: the items sheet. `yarn bake demo_item2d` draws it into `assets/sheets/`.
- `yard.scene.json`: `world.item2d`, and `world.sprite2d.mods` naming it.
- `assets/yard.shapes2d.json`: the ground and its edges.

`yarn dev`, then `localhost:5173/games/demo_item2d/index.html`, or `dev.html` for the testbed.
