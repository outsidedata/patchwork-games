# demo_spell3d

spell3d's demo: an X Bot with a wand, and five posts to cast at, three near and two far, and a buddy who walks about.

| input | does |
|---|---|
| click | takes the mouse |
| left button, or 1 | arcane bolt; pressed again and again, three casts that follow on |
| right button, or 2 | firebolt |
| Q, or 3 | frost ring: hits everything within 4 metres |
| E, or 4 | ward, on the caster |
| R, or 5 | protect, on the buddy looked at |
| mouse, wheel | looks, moves the camera in and out |
| W A S D | moves |
| Shift | runs |
| Space | jumps |
| C | rolls; a spell being cast is dropped |

- `assets/spells.json`: the five spells, each with its story (spell3d).
- `assets/flights.json`: how the bolts fly (volley3d).
- `assets/fx/`: the effects the stories are told with (particle3d).
- `assets/xbot.motion3d.json`: every move, from the Pro Magic Pack (motion3d). `yarn bake demo_spell3d` builds the body and
  the wand.
- `buddy.sim.ts`: the buddy's walk.
- `plugins/yard`: the posts, and how long a spell stays on whoever it is on.
