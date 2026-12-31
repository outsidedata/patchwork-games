# demo_drive3d

A car to drive round a banked track, drawn as debug graphics. It shows [drive3d](../../plugins/drive3d/README.md).

`yarn dev`, then `/games/demo_drive3d/index.html`. Over its server: `yarn serve demo_drive3d`, then `/games/demo_drive3d/client.html`.

- W or the up arrow: throttle. S or the down arrow: brake, and reverse once stopped.
- A and D, or the left and right arrows: steer.
- On a gamepad, the right trigger is the throttle, the left trigger the brake, and the left stick or the d-pad steers. Each gives as
  much as it is pushed, and both triggers can be held at once.

The track, its surfaces and the car are the sheets in `world.drive3d` of `main.scene.json`. Change a line and reload. The camera's
numbers are in `assets/demo_drive3d.json`.

The road turns back on itself at the first and third points, tighter than the car can turn along its middle: slow down and take
those two bends on the outside.

The cars other than `stadium`, and the swarm, are experiments: they work and are not finished.

## The cars

In `dev.html`, `my car` puts you in another car, back at the start. Each is a sheet in `world.drive3d.cars` of the scene file.

- `stadium`: the first car. Full steering turns its front wheels past where they grip, so it runs wide.
- `slot`: half as much grip again, four times the downforce, its weight near the road, the steering quicker. It stays planted.
- `glue`: three times the grip, four times the downforce, a wider stance and a stronger engine. The game starts in it.
- `drift`: rear drive, half as much power again and no traction control. Hold full throttle and the tail comes round.

## The swarm

`/games/demo_drive3d/dev.html?scene=swarm`: twelve cars the game drives, on a grid behind yours. They go round you and each other.
In the panel, `track` puts them all on another track and `watch` follows one of them, or shows the whole track.

- The blue line is the racing line. Each place of it is a weighted average of the road's middle round it, worked out once.
- The car ahead has the right of way. An orange line joins a car to the one holding it up, a green one to the one it is passing.
- A car goes for the inside of the next bend, or the outside, and keeps its lane into the bend once it is alongside.
- A car stopped or off the road for 4 seconds is put back on its line (`cpu.rescue`).
- Two cars in each other are drawn red. They pass through.

The drivers are `cpu.drivers` in `assets/demo_drive3d.json`, and the header of `plugins/driver/driver.sim.ts` says what each line is.
The grid is the `cpu` rows of `swarm.scene.json`, each naming its driver.

It has no art: drive3d draws the road and the cars, and the driver plugin the lines.
