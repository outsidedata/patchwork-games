# demo_ocean2d

The demo of ocean2d (`plugins/ocean2d`): a sailor and a speedboat on two seas.

- `island`, isometric: an island with a lighthouse, a beach and a jetty, breakers on its sand, a sandbar, and round it a trawler, a yacht, a pontoon boat, a rowing boat, an inflatable, buoys, containers, crates and barrels.
- `coast`, side-on: a beach and a jetty, and the same things out to sea in a row.

The sailor can walk on any deck. Crates, barrels and containers drift free and can be shoved about; the rest is moored.

## Keys

| key | gamepad | what |
|---|---|---|
| W A S D, arrows | left stick | walk and swim; at the wheel, throttle and steer (on the coast, left and right) |
| Shift | L3 | run |
| Space | A | jump; out of the water |
| E | X | take the boat's wheel when beside it or aboard, or let it go |
| N | Y | raise a storm, and have it die down |
| Tab | Back | the other sea |

## Files

- `island.scene.json`, `coast.scene.json`: each sea, its look and everything that floats (`world.ocean2d`).
- `assets/island.terrain2d.json`, `assets/coast.terrain2d.json`: the land. `assets/sky.shapes2d.json`: the coast's clouds.
- `assets/demo_ocean2d.items.json`: the boats, the props, the sailor and the materials. `yarn bake demo_ocean2d` draws them into `assets/sheets/`, and `yarn bake demo_ocean2d <name>` those whose names begin so.

`yarn dev`, then `localhost:5173/games/demo_ocean2d/index.html`, or `dev.html?scene=coast` for the testbed, whose panel changes the sea while it is played.
