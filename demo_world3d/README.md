# demo_world3d

Run about pro-ng's town, and watch its people go about it.

The town is the library's pro-ng `smallville.town` (its scene `pro-ng/scenes/castle/smallville/smallville.town.json`, the game export,
`pro-ng/GAME_EXPORT.md`): a castle of curtain walls with battlements, four round towers with spiral stairs up to their
roofs, a gatehouse with a portcullis, stone stairs up to the walls, and inside the bailey the keep (the great hall with
its stair up into the solar), joined by a passage to the kitchen, the store, the stable, the chapel, the armoury and
the lodging, with the bailey's well, cart, smithy and stores. Outside the gate a cobbled lane runs south past the market
and its alehouse to the tavern (a loft up its stair, and a ceiling fan turning over its tables), the workshop and six huts. Every room is furnished from pro-ng's
kit. Each landmark is its own file (`.art.json`) placed in the town; beside each, its metadata (`.art.metadata.json`)
holds where a person stands in it, the ways between those places, its stairs and its exits, and the town's metadata
holds the streets and which landmarks join which.

The town is world3d's (`plugins/world3d`): the scene names its place, `world.world3d.place: "smallville.town"`, and
world3d reads the files pro-ng's build writes for it and nothing else of it: it draws the town's geometry and plays
its moving things' clips, and hands what a body walks on to shapes3d, its ways to nav3d, its looks and course table to
supershader3d, and its hollows, a box round each building standing at elevation 0, to lod3d, which draws no grass,
trees or stones in them. The game adds its player and its visitors.

## Playing

`yarn dev`, then `localhost:5173/games/demo_world3d/index.html`. You start on the place the town's metadata marks `start` (its `data`), on the lane outside the gate.

| key | what it does |
| --- | --- |
| W A S D | run, the way the camera looks |
| Shift | walk |
| Space | jump |
| right mouse button, dragged | turn and tilt the camera |
| wheel | the camera nearer or further |

You walk on every floor, up every stair (the towers' spirals, the hall's stair to the solar, the tavern's to its loft,
the stone stairs to the walls) and onto every roof that is stood on.

`dev.html` is the testbed: `?graphs=1` draws the town's graph, the panel puts you on any of its places, and the readout
shows where you stand and where each visitor is going, and lights3d's lights and the still and moving shadow tiles it
drew this frame. In a scene with rooms (`?scene=lightlab`) it also shows world3d's culling live: the room the camera
is in, the triangles and the distinct vertices drawn against the place's whole count, the runs of the kit drawn (the
shell, the outdoors, each room, with its triangles) and how many runs are left out; `window.__culled()` hands the same
numbers to a script. Its `lights` folder starts main cut down, to be built back a piece at a time: one visitor
(`?people=n`, `all` every one), no fog (`?fog=1` keeps it); `?atlas=` and `?tile=` set the shadow atlases' size and
`?lights3d=0` takes lights3d out. Live, it sets the carried light on and off, the exposure, the fog's numbers, and the
castle drawn in one flat grey material in place of its relief looks; "copy lights JSON" copies the fog for the files.

In `dev.html`, the `world3d` folder's `god view` checkbox (world3d's panel) swaps the screen to the god view: a
second camera that flies anywhere (W A S D along and across, E up, Q down, Shift faster, the right mouse button
dragged to turn, the wheel for its speed) while the game goes on as it was, every choice world3d makes (the room it
is in, the rooms it draws, the room's look, the sunbeam) still made from the chase camera, and the player standing
still. In a scene with rooms it draws, over everything, a green box round the room world3d says the camera is in, a
yellow one round each other room it is drawing, and, while the sunbeam lights a room, an arrow from the sky into that
room in the sky's colour. Unticked, it is the game's view. The `supershader3d` folder's `lookDebug` checkbox
(supershader3d's panel) draws every surface in each scene's `world.supershader3d.debug` grey.

`dev.html?scene=village` is the village: stronghold's village solver run once, compiled into the library's pro-ng
scene `pro-ng/scenes/village/village.art.json` and its metadata, and baked the way the town is, its files in
`assets/village/`. It is main with the village in place of the town, world3d's place `village.art`: the same kinds and
definitions, the player on the start place its metadata marks, the visitors on its graph.

`dev.html?scene=tavern` is the tavern, `dev.html?scene=spire` the spire (stronghold's `winterfell/spire`) and
`dev.html?scene=house` the house (stronghold's `colonial/yard`): each a place stronghold's solvers build, baked into
`assets/<scene>/` and drawn by world3d the way the village is, with the place's people.

`dev.html?scene=mansion` is stronghold's Victorian `mansion`, baked into `assets/mansion/` the way the others are: 38 rooms on four levels (cellar, ground, bedroom floor, attic), each furnished by its own solver from the library's `victorian_mansion` kit, and you start at `hall/inside the front door`.

`dev.html?scene=cathedral` is stronghold's High Gothic `gothic/cathedral`, baked into `assets/cathedral/` the way the others are: the west front, eight nave bays with their aisles and flying buttresses, the choir and apse, the chapter house, and its priest, canons, father and old woman; you start at `inside the west door`. Its verbs' clips and its people's bodies are `assets/demo_world3d.verbs.json`'s.

`dev.html?scene=mall` is stronghold's `mall`, baked into `assets/mall/` the way the others are: a two-level 1980s enclosed mall, its skylit concourse with balconies, bridges, escalators, a stair and a glass elevator, its shops on both levels, six entrances from the parking lot, the food court upstairs and a department store at each end. It has no people, and you start at `centre court south entrance/outside the parking doors`.

Where you start in a stronghold place is set in the place's overrides file (`assets/<folder>/<folder>.overrides.json`,
the town's `assets/smallville.overrides.json`): `"<a place of its nav graph, dots for slashes>.world3d_playerStart":
true` (the spire's `drum 1.outside the door`, the house's `house.patio`, rome's `w3d_world`, the middle of its
countryside). The bake hands it to the place's build, and you start on the place that comes out marked
`world3d_playerStart`. How a place is drawn, lit and culled is its root solver's `w3d_world`, which the bake writes into
`<place>.world.json` and into the scene; the scene's `world.world3d` gives only `place` (and `people`).

## How it is made

- **The town drawn** (world3d): `assets/smallville.town.glb` as pro-ng's `procedural.py` cuts it, every
  building one solid, with its roofs' coverings, its timber and its kit, drawn as one geometry by supershader3d, the
  scene's one shader, in at most three draw calls (solid, relief, see-through). Every material is the library's
  (`pro-ng/materials.json`, its look in `pro-ng/material/looks/`), composed into `assets/smallville.town.looks.json`
  with its pictures in `assets/looks/`, drawn from one GPU-compressed KTX2 array of them,
  `assets/looks/smallville.town.pictures.ktx2`. Each vertex carries its material's number and what its look reads, and the
  glb's extras say how its attributes make the shader's inputs, so the game names no material: a material or a look
  changed in the library shows in the game once it is baked again. world3d hands supershader3d the looks file and the
  wall looks the buildings' course table.
- **The town's moving things** (world3d, `assets/smallville.town.clips.json`): a kit thing that moves (the
  tavern's ceiling fan) is skinned in the glb, so the town's one mesh is a skinned mesh, its skeleton the glb's skin,
  in the same draw calls. Each clip of `smallville.town.clips.json` is played on it by one animation mixer, advanced by
  the frame's time: a clip of bones from the glb's animation `<thing> <clip>`, a clip of poses as the morph targets'
  weights, blended linearly from pose to pose. Every clip whose `start` is `on` plays when the town is built, looping
  where `loop` is true. The game starts and stops one with world3d's `clip(thing, clip, on)`,
  `plugins.world3d.clip('tavern/tavern fan', 'spin', false)` say. Walk shapes stay where they were baked.
- **What you walk on** (`assets/smallville.town.shapes3d.json`, which world3d hands shapes3d): shapes3d's
  shapes, written by pro-ng's `shapes.py` from the same numbers each solid is cut from: every wall a box, cut at its
  doors and passages; every floor; every roof that is stood on, cut round the stairs that come up through it; each
  stair's straight stretches planes over its treads and its low treads boxes; and each kit part a box from the part
  itself.
- **You** (`player.sim.ts`): a walker on shapes3d's ground at your own feet, so you stand on whatever floor you are on
  and walk under the one over you, drawn by anim as castle_walker, carrying a torch from the start: your rig's torch
  stance (`assets/player.rig.json`), its torch idle, walk, run and jump, and on your left hand anim's prop, the torch
  stick (`assets/torch.glb`). In the town its flame is particle3d's `handfire` (`assets/effects.json`), with a point
  light that casts shadows (lights3d's where the scene lists it, three's own where it does not), both moved onto the hand each frame by your look (`player.client.ts`) as your definition's
  `carry` says; the stick casts no shadow (`propsCast`).
- **The sky** (main): skydome3d, its clock held at the hour the scene's prefab gives, no weather.
- **The town's lights** (main): lights3d lights the light you carry and the fog (`world.lights3d`). Every shadow of what never moves (the town) is drawn once into lights3d's
  still atlas; what anim and crowd3d move, your body and the visitors, is drawn each frame into its moving atlas. The
  light you carry moves with you, so its shadow of the town stays as it was first drawn.
- **The ways** (`assets/smallville.town.nav.json`, which world3d hands nav3d as the graph `place`): nav3d's graph, made of shapes3d's shapes, written by pro-ng's
  `town_nav.py` from the landmarks' and the town's metadata: in each landmark the places set by hand (by the hall fire,
  behind the tavern's counter, at the altar) and the ways between them, each stair a way up its curve from its foot to
  its top (pro-ng's `stairs.py`), each landmark's exits joined by hand where landmarks meet (the passage to the hall
  and the kitchen) or to the street it faces, and along each street a way from place to place. Each place is named
  `<landmark>/<place>`, and each way's word (`room`, `door`, `stair`, `passage`, `street`, `ground`) is in its data.
- **The people** (`visitor.sim.ts`): 30 npc3d NPCs on its crowd3d body, not walkers. Each goes on the fortress plugin's
  `tour` (`plugins/fortress/fortress.npc3d.ts`): each starts on one of the graph's places, the 30 spread evenly over every place
  it has, then rolls any other place of the graph, walks there along nav3d's route at a steady walk, each leg at the graph's heights so it climbs every stair,
  and stands a while. crowd3d draws every one of them, in the town, as the one Mixamo body,
  castle_woman. They walk through each other, and through you.
- **The place's people** (`person.sim.ts`): in the village and the tavern, the people the place's stronghold
  solvers placed, spawned by world3d from the place's crowd file (the library's `stronghold/NAV.md`): the tavern's
  drinkers and barmaid, the smithy's smith, the village's old women, one of them limping. Each is an npc3d NPC on
  crowd3d's body, on world3d's `loiter` (parked at a landmark, a loiter verb of its activities) and `transfer` (on to
  another landmark of its chain, on a transfer verb), every verb playing any one of its clips. The verbs' clips and the
  people's models are the rig's (`assets/player.rig.json`), named so by the bake.

## Baking

`yarn bake demo_world3d` (`assets/demo_world3d.bake.ts`) has the library's pro-ng make the town in one build
(`pro-ng/build.mjs`: it fetches the texture sets, cuts the town in Blender, packs the glb with its shader and pictures,
and writes its ways), copies what it wrote in, writes `main.scene.json`'s `world.world3d.place` and an entry of its
catalogue for each of world3d's parts (`smallville.town.glb`, `smallville.town.looks`, …) and one for its pictures'
KTX2 stack (core's bake's `stack`, `smallville.town_pictures`) in place of the pictures one by one, does the
same for the village in `village.scene.json`, bakes the two
bodies, castle_walker (you) and castle_woman (every visitor), with every clip of your rig (`assets/player.rig.json`),
writing the table anim plays by back into the rig. The bodies come from the paths the rig's `bodies` give, the clips
from `~/troupe-collection`. The particle sheet (`assets/particles/`) and the torch stick (`assets/torch.glb`) are
demo_particle3d's and demo_motion3d's, copied. Change the town, a material or a look in the library and bake again.

The village, tavern, spire and house are stronghold places: the bake runs stronghold's `build.mjs` on each, with its
overrides file (which marks the start), and copies its files into `assets/<scene>/`, with `<place>.refusals.json` beside them:
every override or ask the solvers refused, `[{ path, reason }]`, `path` the solvers' names from the top one down.

`yarn bake demo_world3d <scene>` (`spire`, `house`, …) bakes that one scene's place and nothing else, no bodies.

The tavern's light is baked. Its solver's world gives `lightmap`, so baking the tavern ends with world3d's
light bake (`plugins/world3d/world3d.lightbake.ts`): each of its rooms (the ground floor, the upper floor and the two
chambers) lit once by the candles, sconces, rushlights and chandeliers standing in it, their soft shadows and the room's
ambient occlusion, into a picture of its own, written beside the place as `assets/tavern/tavern.art.lightmap.json`,
`tavern.art.lightmap.bin` and one `tavern.art.lightmap.<n>.bin` a room. In the game, the room the camera is in is drawn by its picture, and that
room's lamps do not shine through lights3d; the other rooms, the outside, you and the tavern's people draw as they do
with no bake. Its numbers are the world's `lightmap`: 20 texels a metre, 2 texels between charts, a triangle's middle
moved 0.05 m to find its room, rays started 0.002 m off their surface, 32 shadow rays a texel at a lamp's 0.05 m ball,
and 32 occlusion rays a texel reaching 0.5 m. A lamp moved in the library is lit once the tavern is baked again.

## Tests

`yarn vitest run games/demo_world3d/demo_world3d.sim.test.ts`: you start on the town's start place and stand on it; a visitor walks the town to one of its places and stops on it at its height, its course written once
a leg; and in the tavern, each person loiters on a clip of a loiter verb of its landmark.

How world3d draws a place, plays its clips and hands its files on is proven by world3d's own tests
(`plugins/world3d/*.test.ts`).
