# demo_drone3d

A circuit of twelve gates over hills, flown from the camera of a racing drone with a gamepad. It shows
[drone3d](../../plugins/drone3d/README.md), with [terrain3d](../../plugins/terrain3d/README.md)'s land and
[shapes3d](../../plugins/shapes3d/README.md)'s gates and poles to hit.

`yarn dev`, then `/games/demo_drone3d/index.html`, with a gamepad.

- Left stick: throttle up and down, yaw across. At rest it holds the drone's height when the drone is level.
- Right stick: pitch up and down, roll across.

The gate to fly next is lit orange. A crash puts the drone back at the last gate it flew through.

- The OSD (`"osd": true` in `drone3d`) and the bad signal (`signal` in `postprocess3d`) are in `main.scene.json`.
- Another drone: `dev.html`'s panel, `drone`: the 4S and the 6S 5 inch racers, the 3 inch and the whoop. `view` looks at it
  from outside. The game starts with the `drone` of the `player` prefab in `main.scene.json`.
- The drones: `assets/demo_drone3d.items.json`, kit items of the library's `pro-ng/kit/modern/fpv/`. Your own rates and every
  other number a drone flies by are in its `<drone>.flight.json` there. `yarn bake demo_drone3d` brings them in.
- The course: the list of gates in `assets/circuit.mjs`, which writes `assets/circuit.actors.json`:
  `node --experimental-strip-types games/demo_drone3d/assets/circuit.mjs`, from the repo's root. The openings are
  MultiGP's 7 by 6 feet.
- The hills: `assets/hills.json`. The textures: `yarn bake demo_drone3d`.
