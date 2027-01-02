# demo_flight2d

Two planes to fly through a day, over two places, in pixel art. It shows [flight2d](../../plugins/flight2d/README.md), [sky2d](../../plugins/sky2d/README.md) and [clouds2d](../../plugins/clouds2d/README.md).

`yarn dev`, then `localhost:5173/games/demo_flight2d/index.html`, or `dev.html?scene=front` for the testbed.

From a server: `yarn serve demo_flight2d`, then `/games/demo_flight2d/client.html`.

## Keys

| key | gamepad | what |
|---|---|---|
| W S, up and down | left stick | climb and dive |
| A D, left and right | left stick | turn, the plane's own left and right |
| E Q | triggers | throttle up and down. It stays where it is let go of |
| Space | A | guns |
| 1 2 3 4 | d-pad | loop, roll, Immelmann turn, split S |
| P | Y | the other plane |
| T | RB | three hours on |
| C | LB | more clouds, and round to none |
| L | X | lamps |
| R | Start | start again |
| Tab | Back | the other place |

## The places

- **The airfield**, isometric: take off along the runway, fly the nine hoops in order, and land again. To land, shut the throttle low over the runway and keep the nose level. Two planes of the field's own go round it.
- **The front**, from above, toward sunset: waves of planes that hunt you, and four balloons. They lose you when you go into a cloud.

## Files

- `assets/planes.json`: every number of every plane. The testbed's panel changes them while you fly and copies a plane to paste back.
- `assets/demo_flight2d.json`: the hoops, the waves and what is written on the screen.
- `airfield.scene.json`, `front.scene.json`: each place, its sky, its clouds, its rounds, stunts and pilots. The hoops are the `hoop` actors.
- `assets/airfield.terrain2d.json`, `assets/front.terrain2d.json`: the lands, which have no end. `assets/*.shapes2d.json`: what of the buildings a plane flies into.
- `assets/effects.json`: smoke, fire and sparks.
- `assets/demo_flight2d.items.json`: the planes, the ground, the trees and the buildings, in `assets/sheets/`.

`yarn bake demo_flight2d` makes the sheets out of the library's low-poly planes, trees, buildings and materials, in about seven minutes.
