# demo_world3d

Run about stronghold's light lab, and watch its people, animals and bugs go about it.

Its one scene, `main` (`main.scene.json`, `main.sim.ts`), is the light lab: the library's stronghold solver
`lightlab` (`stronghold/solvers/lightlab`), a row of rooms each built to try one condition of light inside, baked into
the place `lightlab.art` of world3d's (`plugins/world3d`), every file of it under `assets/lightlab/`. Its bear, in the
crowded room, its dog and its bird on the open ground, and its bugs, butterflies on the open ground and flies in the
hearth room, are its solver's, spawned by world3d (`bear.sim.ts`, `dog.sim.ts`, `bird.sim.ts`, `bug.sim.ts`), and its
people are the place's crowd (`person.sim.ts`). Its dark room is red and dark while you are in it, by the look its own
solver gives it; a room that gives none takes the place's. It has physics, because its solver says so. The junipers, pinyons and shrubs on the land round it are its
solver's too (`lightlab.lod3d.json` in the solver's folder): the scene gives no lod3d settings, and any it gave would
stand over the solver's. Its definitions are `assets/demo_world3d.json`.

## Playing

`yarn dev`, then `localhost:5173/games/demo_world3d/index.html`. You start on the lab street before the sun room.

| key | what it does |
| --- | --- |
| W A S D | run, the way the camera looks |
| Shift | walk |
| Space | jump |
| right mouse button, dragged | turn and tilt the camera |
| wheel | the camera nearer or further |

`dev.html` is the testbed: `?graphs=1` draws the place's graph, the panel puts you on any of its places, and the
readout shows where you stand, lights3d's lights and the still and moving shadow tiles it drew this frame, and
world3d's culling live: the room the camera is in, the triangles and the distinct vertices drawn against the place's
whole count, the runs of the kit drawn (the shell, the outdoors, each room, with its triangles) and how many runs are
left out; `window.__culled()` hands the same numbers to a script. Its `lights` folder starts with no fog (`?fog=1`
keeps it); `?atlas=` and `?tile=` set the shadow atlases' size and `?lights3d=0` takes lights3d out.

In `dev.html`, the `world3d` folder's `god view` checkbox (world3d's panel) swaps the screen to the god view: a
second camera that flies anywhere (W A S D along and across, E up, Q down, Shift faster, the right mouse button
dragged to turn, the wheel for its speed) while the game goes on as it was, every choice world3d makes (the room it
is in, the rooms it draws, the room's look, the sunbeam) still made from the chase camera, and the player standing
still. In a scene with rooms it draws, over everything, a green box round the room world3d says the camera is in, a
yellow one round each other room it is drawing, and, while the sunbeam lights a room, an arrow from the sky into that
room in the sky's colour. Unticked, it is the game's view. The `supershader3d` folder's `lookDebug` checkbox
(supershader3d's panel) draws every surface in each scene's `world.supershader3d.debug` grey.

Where you start in a stronghold place is set in the place's overrides file (`assets/lightlab/lightlab.overrides.json`): `"<a place of its nav graph, dots for slashes>.world3d_playerStart":
true`. The bake hands it to the place's build, and you start on the place that comes out marked
`world3d_playerStart`. How a place is drawn, lit and culled is its root solver's `w3d_world`, which the bake writes into
`<place>.world.json` and into the scene; the scene's `world.world3d` gives only `place` (and `people`).

## How it is made

- **You** (`player.sim.ts`): a walker on shapes3d's ground at your own feet, so you stand on whatever floor you are on
  and walk under the one over you, drawn by anim as castle_walker, carrying a torch from the start: your rig's torch
  stance (`assets/player.rig.json`), its torch idle, walk, run and jump, and on your left hand anim's prop, the torch
  stick (`assets/torch.glb`). Its flame is particle3d's `handfire` (`assets/effects.json`), with a point
  light that casts shadows (lights3d's where the scene lists it, three's own where it does not), both moved onto the hand each frame by your look (`player.client.ts`) as your definition's
  `carry` says; the stick casts no shadow (`propsCast`).
- **The sky**: skydome3d, its clock held at the hour the scene's prefab gives, no weather.
- **The people** (`person.sim.ts`): the people the light lab's solvers placed, spawned by world3d from the place's
  crowd file, each an npc3d NPC on crowd3d's body, loitering at a landmark and going on to another of its chain on its
  verbs, every verb playing one of its clips. The verbs' clips (`assets/demo_world3d.verbs.json`) and the people's
  bodies are the rig's (`assets/player.rig.json`), named so by the bake. A person the verbs table gives no body is who the
  light lab's solver casts them as, a MakeHuman person the bake makes on the rig's clips (world3d's README, The cast):
  King Bob, the innkeeper and the villagers.
- **The animals and bugs**: each a kit item of the library's pro-ng (`assets/items/`), played on its verbs by the
  game's animals table (`assets/demo_world3d.animals.json`) and bugs table (`assets/demo_world3d.bugs.json`).

## Baking

`yarn bake demo_world3d` (`assets/demo_world3d.bake.ts`) builds the animals' and bugs' items, runs stronghold's
`build.mjs` on the light lab with its overrides file, copies its files into `assets/lightlab/` with
`lightlab.art.refusals.json` beside them (every override or ask the solvers refused), writes `main.scene.json`'s
`world.world3d.place` and its catalogue, and bakes the bodies with every clip of the rig, writing the table anim plays
by back into the rig. `node --experimental-strip-types games/demo_world3d/assets/lightlab.bake.ts` bakes the place alone, with its cast's
bodies and none of the rig's.

The plants' flat pictures are shot by the library's kit runtime, so `yarn pro-ng:runtime` must be running there.

## Tests

`yarn vitest run games/demo_world3d`: the bear stands at its den and goes between its dens on the animals' own verbs,
and the bugs live at their homes (`demo_world3d.sim.test.ts`); every place's crowd file passes anim's `fit` on the rig (`demo_world3d.clips.test.ts`).
