# demo_animal2d

The demo of animal2d (`plugins/animal2d`): the library's animals as pixel art, living by themselves on npc2d, and the seat as any of the four.

- `meadow`: woods, a hill and a pond, isometric. `above`: the same land and the same sheets, straight on from above. `bank`: a pond between two hills, from the side.
- Two wolves go about, stalk a doe they see, rush it and bite. They run from the bear.
- Does wander, and bolt from a wolf or the bear. Another comes when one is gone.
- Ducks fly round the pond and come down on it or beside it. The bear swims across it.

The others take the seat for what it is: as a doe it is hunted, and as a wolf everything runs from it.

## Keys

| key | gamepad | what |
|---|---|---|
| W A S D, arrows | left stick | walk, paddle, steer in the air |
| Shift | L3 | run |
| F, left mouse | RB | bite: the wolf, the bear |
| R | X | lie down, sit or graze, and get up |
| Space | A | take off, and land from near the ground: the duck |
| E, Q | RT, LT | up and down in the air |
| ], [ | d-pad right, left | the next animal, the last |

## Files

- `meadow.scene.json`, `above.scene.json`, `bank.scene.json`: `world.animal2d`, what each animal can do; `world.npc2d`, what it senses and does; `world.fight2d`, what it can take.
- `assets/meadow.terrain2d.json`, `assets/bank.terrain2d.json`: the lands. `assets/demo_animal2d.json`: how many does there are.
- `assets/demo_animal2d.items.json`: the sheets. `yarn bake demo_animal2d` draws them into `assets/sheets/`, and `yarn bake demo_animal2d wolf` the wolf's alone.

`yarn dev`, then `localhost:5173/games/demo_animal2d/index.html`, or `dev.html` for the testbed, whose panel picks the scene and draws what each animal sees.
