# demo_drone3d

A circuit of twelve gates over hills, flown from the camera of a racing drone with a gamepad. It shows
[drone3d](../../plugins/drone3d/README.md), with [terrain3d](../../plugins/terrain3d/README.md)'s land and
[shapes3d](../../plugins/shapes3d/README.md)'s gates and poles to hit.

`yarn dev`, then `/games/demo_drone3d/index.html`, with a gamepad.

- Left stick: throttle up and down, yaw across. At rest it holds the drone's height when the drone is level.
- Right stick: pitch up and down, roll across.

The gate to fly next is lit orange. A crash puts the drone back at the last gate it flew through.

- Your own rates: `world.drone3d.kinds.player.rates` in `main.scene.json`, Betaflight's Actual Rates. `camera`
  beside them is the camera's tilt.
- The course: the list of gates in `assets/circuit.mjs`, which writes `assets/circuit.actors.json`:
  `node --experimental-strip-types games/demo_drone3d/assets/circuit.mjs`, from the repo's root. The openings are
  MultiGP's 7 by 6 feet.
- The hills: `assets/hills.json`. The textures: `yarn bake demo_drone3d`.
