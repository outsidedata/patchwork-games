# demo_fight2d

The demo of fight2d (`plugins/fight2d`): a hero against waves of foes, brutes with their fists, guards with a sword and a shield, and
archers.

- `side`: a cobbled street side-on.
- `field`: a sand ring seen from above.

A wave comes in once the last one is down. The fourth has all three kinds, and after it the first comes again. Felled, the hero
gets up with its health again.

## Keys

| key | gamepad | what |
|---|---|---|
| W A S D, arrows | left stick | walk |
| Shift | L3 | run |
| Space, E | A, X | jump, roll |
| J, left mouse | RB | light attack, again as it lands for the next |
| K, L | RT, B | heavy, special |
| F, right mouse | LB | guard; aim the crossbow, and the light attack shoots |
| Q | Y | the next weapon: fists, sword and shield, great sword, crossbow |
| Tab | Back | the other scene |

## Files

- `side.scene.json`, `field.scene.json`: `world.fight2d`, every fighter's arms, guard and fall.
- `assets/demo_fight2d.json`: the waves, and how each foe fights.
- `assets/*.motion2d.json`: what each body can do. `assets/*.terrain2d.json`: the grounds. `assets/*.effects.json`: blood and sparks.
- `assets/demo_fight2d.items.json`: the sheets. `yarn bake demo_fight2d` draws them into `assets/sheets/`.

`yarn dev`, then `localhost:5173/games/demo_fight2d/index.html`, or `dev.html?scene=field` for the testbed.
