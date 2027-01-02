# demo_smash2d

The demo of smash2d (`plugins/smash2d`): buildings that break.

- `street`, isometric: a jeep and nine buildings to drive through or blow up.
- `street_topdown`: the same street by the other camera from above.
- `site`, side-on: a crane with a wrecking ball, and three buildings.

## Keys

On the street W A S D or the arrows drive, Space brakes, E sets off an explosion before the jeep, C is the other camera. On the site A and D move the crane and W and S the rope. A click sets off an explosion where it is, R has everything
whole again, and Tab goes to the next place. On a gamepad: triggers and left stick, A, X, RT, Y, Back.

## Files

- `assets/town.smash2d.json`, `assets/site.smash2d.json`: the buildings, drawn up in letters.
- `assets/demo_smash2d.json`: the explosions, the crane, the camera, and what is written over the game.
- `assets/demo_smash2d.items.json`: the jeep and the grounds.

## Playing it

`yarn dev`, then `localhost:5173/games/demo_smash2d/index.html`, or `dev.html` for the testbed, whose panel has how the buildings break. With a server: `yarn serve demo_smash2d`, then `client.html`.

## Remaking the art

`yarn bake demo_smash2d` draws `assets/sheets/` from the library's `sprites/car` and `sprites/ground`.
