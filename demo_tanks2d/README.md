# demo_tanks2d

Three tanks to fight in, over two places, in pixel art. It shows [tanks2d](../../plugins/tanks2d/README.md).

`yarn dev`, then `localhost:5173/games/demo_tanks2d/index.html`, or `dev.html?scene=town` for the testbed.

From a server: `yarn serve demo_tanks2d`, then `/games/demo_tanks2d/client.html`.

## Keys

| key | gamepad | what |
|---|---|---|
| W S, up and down | left stick | forward and back |
| A D, left and right | left stick | turn, the tank's own left and right. With nothing else pressed it turns on the spot |
| mouse | right stick | where the gun is laid. The cross is where a round would land, green when the gun is on its aim and loaded |
| left button | right trigger | the main gun |
| right button, F | left trigger | the machine gun |
| E | X | the other round, armour-piercing or high explosive. It has to be loaded |
| Space | A | brake |
| 1 2 3, or C | Y | the Sherman, the T-34-85 or the Abrams; C goes to the next |
| T | RB | three hours on |
| L | LB | lamps |
| R | Start | start again |
| Tab | Back | the other place |

Hit a tank in its side or its back: from the front most rounds are stopped or glance off. Keep the front of your own to the enemy.

## The places

- **The farm**, isometric: waves of tanks come in from the edges, each harder than the last. A river crosses it, with two fords. Fences, bales and trees that stand alone go down under the tracks; the woods do not.
- **The town**, from above, toward sunset: seven tanks and five fuel dumps, against the clock. High explosive sets off a dump, and the dump hurts every tank near it.

## Files

- `assets/tanks.json`: every number of every tank. The testbed's panel changes them while you drive and copies a tank to paste back.
- `assets/demo_tanks2d.json`: the waves, who is in the town, and what is written on the screen.
- `farm.scene.json`, `town.scene.json`: each place, its rounds, its crews and its ground.
- `assets/farm.terrain2d.json`, `assets/town.terrain2d.json`: the lands. `assets/*.shapes2d.json`: what of the buildings is in the way.
- `assets/effects.json`: flashes, smoke, fire, dust and the marks of the tracks.
- `assets/demo_tanks2d.items.json`: the tanks, the ground, the trees and the buildings, in `assets/sheets/`.

`yarn bake demo_tanks2d` makes the sheets out of the library's low-poly tanks, trees, buildings and materials. A name after it makes that one alone: `yarn bake demo_tanks2d sherman`.
