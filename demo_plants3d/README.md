# demo_plants3d

The demo of the plants3d plugin: one plant on the ground, grown by the rules in `assets/plants.json` and tended
through the seat's keys.

- Drag to turn round it, wheel to come in or go out.
- Hold G to grow it (`growing` days a second, `assets/demo_plants3d.json`).
- P prunes it as a grower prunes a vine in winter: every stem but the trunk cut back to two buds (the trunk alone,
  in its first winter).
- R replants it at the age the scene began with, uncut.

The sheet holds three plants: a grapevine (shoots each spring from last year's wood, canes going woody in autumn,
leaves and grapes through the seasons), an amaryllis (leaves from the bulb, rest, a flower stalk in winter) and a
monstera (a clump of stems, each leaf on a long stalk of its own that rises and leans out as it ages, rolled leaves
opening into heart-shaped ones and then split ones, aerial roots, and a new shoot from under a cut).
`dev.html?plant=<name>&age=<days>` shows either at any age, with every field of the sheet, its rules among them,
editable live.

`yarn bake demo_plants3d` packs the library's generated pictures the sheet names into `assets/plants/`.

## Playing it

`yarn dev`, then `/games/demo_plants3d/index.html` (or `dev.html` for the testbed). Its server: `yarn serve
demo_plants3d`, then `/games/demo_plants3d/client.html`.

## Remaking the art

`yarn bake demo_plants3d` reads the library's generated pictures (`textures/generated/sprigs/grapevine_*`,
`textures/generated/houseplant_leaves/amaryllis*`,
`textures/generated/houseplant_leaves/monstera*`) and writes `assets/plants/main.atlas.json` and
`assets/plants/main.pages.ktx2`.
