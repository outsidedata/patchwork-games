# demo_physics2d

The demo of physics2d (`plugins/physics2d`): one jeep, three places, and everything in them to run into.

- `yard`, isometric, and `yard_topdown`, the same yard by a camera that is not turned: a wall of crates, ten barrels, beach balls, a pile of logs, rocks, two ramps.
- `hill`, side-on: hills, a rope bridge, a jump, a tower of planks with crates in it, and a bank at the end.
- `desert`, isometric: dunes with no end. Every so often there is a camp: a ramp with crates behind it, a wall of crates and barrels, a party, a pile of logs, a row of cacti. The people run from the jeep, and
  fly when it hits them, lie a while and get up.

## Keys

| key | gamepad | what |
|---|---|---|
| W S, up and down | triggers | go, and brake and back up |
| A D, left and right | left stick, d-pad | steer; on the hill, back and go |
| Space | A | brake |
| E | X | an explosion before the jeep |
| click | | an explosion there |
| T | d-pad up | in the yard, the other camera |
| R | Y | start again |
| Tab | Back | the next place |

## Files

- `<scene>.scene.json`: what is in each place, and what every body and the jeep are (`world.physics2d`).
- `assets/demo_physics2d.json`: the cameras, the explosion, what becomes of somebody who is hit (`dude`), and the camps (`camps`).
- `assets/yard.terrain2d.json`, `assets/hill.terrain2d.json`, `assets/desert.terrain2d.json`: the lands. `assets/yard.shapes2d.json`: the yard's walls and ramps.
- `assets/demo_physics2d.items.json`: the jeep, the people, the plants and the materials. `yarn bake demo_physics2d` draws them into `assets/sheets/`, and `yarn bake demo_physics2d <name>` those whose names begin so.

`yarn dev`, then `localhost:5173/games/demo_physics2d/index.html`, or `dev.html?scene=desert` for the testbed, whose panel changes the jeep while it is driven.
