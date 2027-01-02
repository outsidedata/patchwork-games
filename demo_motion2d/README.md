# demo_motion2d

The demo of motion2d (`plugins/motion2d`): a hero drawn as pixel art from the troupe's castle walker and its clips, in two
scenes, each with nine weapons and two dummies to hit.

- `side`, a side scroller. Going right: a low wall to vault, a high block to climb, a hill, a ledge to hang from, a ladder up
  a tower, a pool, a rope, shelves, and a lift. A chair stands to the left of the start.
- `field`, an isometric yard walked eight ways: hedges, a brick block, a ramp up to a deck, a lift, crates and a chair.

## Keys

| key | gamepad | what |
|---|---|---|
| W A S D, arrows | left stick | walk; up and down a ladder or a rope; swim |
| Shift | L3 | run. At a run the low wall is vaulted and the high block climbed with no key |
| Space | A | jump; out of the pool; off the rope |
| E | X | use: the ledge, the ladder, the rope, the chair. Elsewhere, roll, or step back standing still |
| G | R3 | draw the weapon, or put it away |
| Q, Z | Y | the next weapon, the one before |
| F, right mouse | LB | guard; aim a crossbow or the bow |
| J, left mouse | RB | light attack, again as it lands for the next; shoots while aiming |
| K | RT | heavy attack |
| L | B | special attack |
| T | d-pad right | taunt, unarmed |
| H, X | | take a hit, fall |
| Tab | Back | the other scene |

On the ledge, up climbs onto it and down lets go.

## Files

- `assets/hero.side.motion2d.json`, `assets/hero.field.motion2d.json`, `assets/dummy.motion2d.json`: what each body can do.
- `assets/demo_motion2d.items.json`: every sheet, the hero's by weapon and what each holds, and the props.
  `yarn bake demo_motion2d` draws them into `assets/sheets/`.
- `assets/side.shapes2d.json`, `assets/field.shapes2d.json`: the ground, the walls and the stations.
- `side.scene.json`, `field.scene.json`: `world.fight2d`, each weapon's reach and the shots.
- `player.sim.ts`: the hero, its weapons and its keys.

`yarn dev`, then `localhost:5173/games/demo_motion2d/index.html`, or `dev.html?scene=field` for the testbed.
