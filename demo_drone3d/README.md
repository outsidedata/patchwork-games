# demo_drone3d

A circuit of twelve gates over hills, flown from the camera of a racing drone with a gamepad. It shows
[drone3d](../../plugins/drone3d/README.md), with [terrain3d](../../plugins/terrain3d/README.md)'s land and
[shapes3d](../../plugins/shapes3d/README.md)'s gates and poles to hit.

`yarn dev`, then `/games/demo_drone3d/index.html`, with a gamepad.

- Left stick: throttle up and down, yaw across. At rest it holds the drone's height when the drone is level.
- Right stick: pitch up and down, roll across.
- Left shoulder button, held: turtle mode. On its back, push the right stick and the drone flips over.

The gate to fly next is lit orange. A crash puts the drone back at the last gate it flew through, whole
and on a full battery, and so does coming down on an empty one.

- It flies with drone3d's realistic modeling. `"modeling": "simple"` in `main.scene.json`, or `modeling` on `dev.html`'s panel, turns it
  off. The wind is `air` beside it.
- `dev.html` has drone3d's own panel, which changes everything about the drone while it flies: its parts, rates, tune and mode, the air,
  the camera's angle and field of view, the OSD and the signal. The readout shows its battery and each motor.
- The OSD (`"osd": true`) and the bad signal (`signal`) are `drone3d`'s in `main.scene.json`. The pilot stands at the start, and the
  picture gets worse the farther the drone flies from there.
- Another drone: `dev.html`'s panel, `drone`: the 4S and the 6S 5 inch racers, the 3 inch and the whoop. `view` looks at it
  from outside. The game starts with the `drone` of the `player` prefab in `main.scene.json`.
- FPV planes: `dev.html?scene=plane`, over the same hills with no gates. The AR Wing Pro, a flying wing, starts in the air at its cruise
  speed, and so it does after a crash. The panel's `drone` picks the Bixler 2, which has a rudder on the left stick. Their numbers are
  `planes` in `plane.scene.json`, and [drone3d's README](../../plugins/drone3d/README.md#planes) says where each is from.
- Six concrete bunkers on grass: `dev.html?scene=bunker`. The panel's `drone` picks any of the four drones or the two planes. Each starts
  15 m over the ground, a drone hanging still and a plane at its cruise speed, and picking a plane, or a drone after a plane, starts over
  there. The doorways and windows are open to fly through. The pilot stands under the start, wearing goggles and holding a radio, and is flown through.
  `yarn bake demo_drone3d bunker`, after `yarn bake demo_drone3d`, builds the place from the library's stronghold solver
  `fpv_tracks/bunker`, and the pilot and its gear.
- The drones: `assets/demo_drone3d.items.json`, kit items of the library's `pro-ng/kit/modern/fpv/`. Your own rates, a
  drone's parts and every other number it flies by are in its `<drone>.flight.json` there. `yarn bake demo_drone3d` brings them in.
- The course: the list of gates in `assets/circuit.mjs`, which writes `assets/circuit.actors.json`:
  `node --experimental-strip-types games/demo_drone3d/assets/circuit.mjs`, from the repo's root. The openings are
  MultiGP's 7 by 6 feet.
- The hills: `assets/hills.json`. The textures: `yarn bake demo_drone3d`.
