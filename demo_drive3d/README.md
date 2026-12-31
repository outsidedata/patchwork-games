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

It has no art: drive3d draws all of it.
