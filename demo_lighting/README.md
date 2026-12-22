# demo_lighting

Walk about a light lab: a row of rooms, each built to try one condition of light inside, with open ground and a street
before them. It is the test bed of core's lighting: the sky's light, shadow3d's sun shadow, lights3d's lamps, the rooms'
light maps, the sun through the sun room's window and door, and the hero's shadow, all at once.

The place is the library's stronghold solver `lightlab`, baked as world3d's place `lightlab.art`. Its rooms: the sun
room, the two rooms (west and east, a door between them and no sky in either), the hearth room, the long room, the
crowded room, the stairwell's two floors, the torch hall, the lever room (two doors one lever opens, a hanging lamp
that casts shadows) and the dark room (red and dark while you are in it, by its own look; every room that gives no look
of its own takes the place's), each with a baked light map. A bear, a dog, a bird and
bugs, the solver's, go about the place. The player is castle_walker, a torch put away at the start, its flame and light
lit when it is taken out.

## Controls

- W, A, S, D: walk the way the camera faces.
- Shift, held: walk slowly.
- Space: jump.
- E: use what is in front of you (a door opens or shuts).
- T: put the torch away, or take it out.
- Right mouse button, dragged: turn the camera. The wheel: nearer or farther.

## Playing it

- `yarn dev`, then `/games/demo_lighting/index.html`: the game in one tab.
- `yarn serve demo_lighting`, then `/games/demo_lighting/client.html`: one seat on the game's server.
- `/games/demo_lighting/dev.html`: the testbed, with world3d's panel (the god view and the lighting presets;
  `?lighting=<name>` lays a preset into the scene before the boot), render3d's (the pixel ratio and each material's
  texture slots) and shadow3d's (its switch, each part's box, numbers and draws), and a readout of the frames, where you
  stand, the room the camera is in and the last errors.

## Remaking the art

`yarn bake demo_lighting` (`assets/demo_lighting.bake.ts`):

- the animals and bugs, each a kit item of the library's pro-ng (`assets/demo_lighting.items.json`), into
  `assets/items/` (pro-ng's kit runtime, `yarn pro-ng:runtime` in the library, must be running for their cards), and
  each animal's clips measured (`assets/demo_lighting.measure.json`);
- the light lab, built from the library's stronghold solver `lightlab` with its overrides file
  (`assets/lightlab/lightlab.overrides.json`, which marks the player's start and asks for the light maps), into
  `assets/lightlab/`, its light maps baked with it, and the scene's lines that follow from the place written into
  `lightlab.scene.json`;
- the people's bodies, castle_walker, castle_woman, farmer_man, farmer_woman and farmhand, with every clip of
  `assets/player.rig.json`, by anim's `bakeRig`, from the FBX files its `bodies` name.

The grass (`assets/ground/`) is cut from the set `assets/cc0-textures.json` names. The particle sheet
(`assets/particles/`), the torch stick (`assets/torch.glb`) and the sun room's two pictures (`assets/decals/`, named by
`assets/demo_lighting.decals.json`) are demo_world3d's, copied.

## Credit

- The grass: ambientCG's Grass004, CC0.
- The people's bodies and clips: Mixamo.

## Tests

`yarn vitest run games/demo_lighting/lightlab.sim.test.ts`: a seat starts on the open ground and walks when it presses
forward.
