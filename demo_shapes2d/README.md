# demo_shapes2d

The demo of shapes2d (`plugins/shapes2d`): a plain upright body walked among every shape it has, in two scenes.

- `side`, seen from the side: kerbs, a ramp, a boulder, a pillar, one-way ledges and a roof, a lift, a raft over a pit, and a
  Tiled map's ground, hill, stair and shelves. The map also places three crates and a glade, a space that brightens while
  the body is in it.
- `field`, isometric: walls, a fence, a step, boxes, posts, an incline up to a deck, a slab and a hoist that carry, and a ring,
  a space.

The red line is shapes2d's `ray`, from the body's eye the way it last went, to what it meets.

## Keys

W A S D or the arrows walk, Space jumps, down and Space drops through a platform, Tab goes to the other scene. A gamepad's
left stick walks, A jumps and Back changes scene.

## Files

- `side.scene.json`, `field.scene.json`: the shapes, in `world.shapes2d.kinds` and `actors`.
- `assets/level.mjs`: draws the tiles and lays the Tiled map (`node games/demo_shapes2d/assets/level.mjs`).
- `assets/cc0-textures.json`: the pictures laid over the shapes (`yarn bake demo_shapes2d`).

`yarn dev`, then `localhost:5173/games/demo_shapes2d/index.html`, or `dev.html?scene=field` for the testbed.
