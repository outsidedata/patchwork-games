# demo_robots3d

Every low-poly robot of the library (`pro-ng/kit/lowpoly/robots`), on one floor: sixty droids, humanoids, workers, soldiers, mechs and small
ones, each going about by itself, moved by mech3d (`plugins/mech3d`) and robot3d (`plugins/robot3d`). You drive one of them, whichever you pick.

`yarn dev`, then `/games/demo_robots3d/dev.html`, or `dev.html?robot=<robot>` to open on one. The panel has the list of them.

| key | what |
|---|---|
| W A S D, the arrows, the left stick | drive it |
| Shift | run |
| mouse, the right stick | look; what it aims with follows |
| N, B | the next robot, and the one before |
| E | takes the nearest thing its hands reach, or sets it down. The orange canisters stand on posts in front |
| K, C | kneel, collapse, for those that do |

## How a robot gets here

Nothing about any one robot is written in this game. `yarn bake demo_robots3d` reads every robot the library has and writes `assets/items/` (its model),
`assets/machines/` (what mech3d reads, copied from beside the robot's sheet), `assets/robots.json` (how it goes, its speeds, its hands) and
`main.scene.json`, the whole scene. A robot made in the library is here at the next bake. `assets/demo_robots3d.bake.ts` is the example for a game
that wants some of them.

## Its rules

`robot.sim.ts` is every robot's: walker moves its row, mech3d its limbs. One on legs or in the air goes any way; one on wheels, tracks or its belly
goes the way it faces. `player.sim.ts` is the seat, which drives one of them.

`yarn test:game games/demo_robots3d` plays it in node: every robot covers its ground with its standing feet still, every wheel and belt turns, and
every hand takes a canister and keeps it.
