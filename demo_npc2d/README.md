# demo_npc2d

The demo of npc2d (`plugins/npc2d`): an isometric village whose people act on what they see and hear.

- A farmer, an old woman and a blacksmith walk about, and turn to whoever comes near.
- Two guards go their rounds.
- Brutes camp on the hill and raid the village. Another comes to the camp when one is felled.

With its sword drawn, the hero frightens the villagers and brings the guards. The bell, rung at the notice post, calls the guards
to it.

## Keys

| key | gamepad | what |
|---|---|---|
| W A S D, arrows | left stick | walk |
| Shift | L3 | run |
| Space, E | A, X | jump, roll |
| Q | Y | draw or sheathe the sword and shield |
| J, left mouse | RB | light attack, again as it lands for the next |
| K, L | RT, B | heavy, special |
| F, right mouse | LB | guard |
| B | d-pad up | ring the bell, beside the notice post |

## Files

- `village.scene.json`: `world.npc2d`, what each kind senses and does; `actors`, who lives there, and the guards' rounds.
- `assets/village.nav.json`: the ways they walk by, written by hand. `assets/village.terrain2d.json`: the land. `assets/demo_npc2d.json`: the camp and the bell.
- `assets/*.motion2d.json`: what each body can do. `assets/village.effects.json`: blood and sparks.
- `assets/demo_npc2d.items.json`: the sheets. `yarn bake demo_npc2d` draws them into `assets/sheets/`.

`yarn dev`, then `localhost:5173/games/demo_npc2d/index.html`, or `dev.html` for the testbed, whose panel draws what each of them sees.
