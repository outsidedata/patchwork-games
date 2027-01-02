# demo_drive2d

Four cars to drive through three places, in isometric pixel art. It shows [drive2d](../../plugins/drive2d/README.md).

`yarn dev`, then `localhost:5173/games/demo_drive2d/index.html`, or `dev.html?scene=circuit` for the testbed.

## Keys

| key | gamepad | what |
|---|---|---|
| W, up | right trigger | throttle |
| S, down | left trigger | brake, and reverse once stopped |
| A D, left and right | left stick, d-pad | steer, the car's own left and right |
| Space | A | handbrake |
| Shift | RB | boost, in the arcade car |
| 1 2 3 4, or C | X | the road, drift, rally or arcade car; C goes to the next |
| L | d-pad up | lights |
| Tab | Back | the next place |
| R | Y | start again |

## The places

- **The valley**: open land. A dirt road goes round it over three crests and a hill, with a stretch of gravel. A ramp climbs a plateau and another leaps off its end. The tarmac lot has a figure 8 painted on it.
- **The circuit**: a closed track, a lap of about 30 seconds, for drifting the bends and spending the boost on the straights.
- **The town**: nine crossings at night, drawn by world2d. Kerbs are climbed, walls and the fence are not, and a building hides the car.

## The cars

| | Drawn as | How it drives |
|---|---|---|
| 1 | Volkswagen Golf GTI | goes where it is steered |
| 2 | Toyota AE86 | steer into a turn and tap the handbrake, then steer the other way with the throttle down to hold it sideways. Let the throttle up, still steering, to swing to the other side |
| 3 | Lada Samara | brake or lift off as it turns in and its tail comes round, then throttle to pull it straight |
| 4 | Nissan Skyline GT-R | steer into a bend and tap the brake to drift, which fills the boost; steer straight to come out |

## Files

- `assets/cars.json`: the four cars, every number. The testbed's panel changes them while you drive and copies a car to paste back.
- `valley.scene.json`, `circuit.scene.json`, `town.scene.json`: each place, its surfaces and its camera.
- `assets/valley.terrain2d.json`, `assets/circuit.terrain2d.json`, `assets/town.terrain2d.json`: the lands.
- `assets/demo_drive2d.items.json`: the cars, materials and plants, in `assets/sheets/`.
- `assets/town3d/`: the town in 3D, which only the bake opens. `assets/town/`: what the game draws. It is the library's `stronghold/solvers/lowpoly/small_town`, shot as `assets/demo_drive2d.shoot.json` says.

`yarn bake demo_drive2d` makes all the art, in about nine minutes. `yarn bake demo_drive2d sheets`, `town` or `shoot` makes a part of it.

A streetlight's light is a `lamp` in `town.scene.json`, one for each streetlight of the solver. Move the streets in the solver and the lamps move in the scene.
