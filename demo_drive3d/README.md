# demo_drive3d

A car to drive round a banked track: the library's low-poly cars on solid ground. It shows [drive3d](../../plugins/drive3d/README.md).

`yarn dev`, then `/games/demo_drive3d/index.html`. Over its server: `yarn serve demo_drive3d`, then `/games/demo_drive3d/client.html`.

- W or the up arrow: throttle. S or the down arrow: brake, and reverse once stopped.
- A and D, or the left and right arrows: steer.
- Space: the handbrake.
- Shift: boost, in the `arcade` car.
- R: back on the road, stopped.
- On a gamepad, the right trigger is the throttle, the left trigger the brake, and the left stick or the d-pad steers. Each gives as
  much as it is pushed, and both triggers can be held at once. The bottom face button is the handbrake, the right shoulder the boost, and
  the top one puts the car back on the road.

The track, its surfaces and the car are the sheets in `world.drive3d` of `main.scene.json`. Change a line and reload. The camera's
numbers are in `assets/demo_drive3d.json`.

## The cars

| Car | Drawn as |
|---|---|
| `normal` | 1976 Volkswagen Golf GTI |
| `fast` | 1974-77 Porsche 911 |
| `too fast` | 1987 Sauber C9 |
| `drift` | Toyota AE86 |
| `rally` | VAZ-2108 (Lada Samara) rally car |
| `arcade` | Nissan Skyline GT-R (R34) |

A car's `look` names it. Any car of the library's `pro-ng/kit/lowpoly/automobiles/cars` can be named there.

## Remaking the art

`yarn bake demo_drive3d` makes every car the scenes name, from the library. It takes about two minutes. The models are not in git, so a
fresh copy needs it run once.

## The race

`/games/demo_drive3d/dev.html`: you start behind five cars the game drives, all in `normal`. They go when you press the throttle.
Cars pass through each other. In the panel:

- `track`: `oval`, two straights and two banked bends, or `circuit`, bends both ways.
- `my car`: `normal`, `fast`, `too fast`, `drift`, `rally` or `arcade`. The other five stay in `normal`.
- The sliders under it are every number the car has. They change yours while you drive, and the pointer over one says what it does.
- `copy what I changed` copies those lines, to paste into `race.scene.json`. The page saves nothing: a reload is the file's.

The board at the top left has every car in order, with its lap, its last lap and its best. The scene is `race.scene.json`.

## Drifting

`/games/demo_drive3d/dev.html?scene=pad`: the `drift` car on a flat pad, 360 by 250 metres, with two marks to go round.

1. Drive, steer into a turn and tap the handbrake. The tail swings out.
2. Steer the other way and hold the throttle. The car stays sideways and goes round in a circle for as long as you hold both.
3. For a figure 8, let the throttle up and keep steering the same way. The tail swings over to the other side. Then throttle down and
   steer against it again.
4. To stop drifting, let everything go. The tyres catch when it is nearly straight.

With the throttle down and no steering against it, the car goes too far round and loses its speed.

## The rally stage

`/games/demo_drive3d/dev.html?scene=stage`: the `rally` car on a loop of gravel 1.9 km round, with three jumps, two hairpins, a hill and a
stretch of tarmac. The board has your lap times.

1. Brake or let the throttle up as you turn in. The tail comes round.
2. When the car points where you want to go, throttle. It pulls straight and out of the bend.
3. For a hairpin, steer away from it first and then into it, or pull the handbrake.

In the air nothing you press changes where the car goes, so be straight before a jump.

## The coast road

`/games/demo_drive3d/dev.html?scene=coast`: the `arcade` car on a wide road 4 km round, long bends joined by straights.

1. Steer into a bend and tap the brake, with the throttle held. The car snaps into a drift and fills the boost.
2. Keep steering into the bend to hold it. Let the steering go to come out, with a kick. Steer the other way to swing over.
3. Hold shift on the straight to spend the boost.

## The swarm

`/games/demo_drive3d/dev.html?scene=swarm`: twelve cars the game drives, on a grid behind yours. They go round you and each other.
In the panel, `track` puts them all on another track and `watch` follows one of them, or shows the whole track.

- The blue line is the racing line. Each place of it is a weighted average of the road's middle round it, worked out once.
- The car ahead has the right of way. An orange line joins a car to the one holding it up, a green one to the one it is passing.
- A car goes for the inside of the next bend, or the outside, and keeps its lane into the bend once it is alongside.
- A car stopped for 4 seconds is put back on its line (`cpu.rescue`).
- Two cars in each other are drawn red. They pass through.

The drivers are `cpu.drivers` in `assets/demo_drive3d.json`, and the header of `plugins/driver/driver.sim.ts` says what each line is.
The grid is the `cpu` rows of `swarm.scene.json`, each naming its driver.

It has no art: drive3d draws the road and the cars, and the driver plugin the lines.
