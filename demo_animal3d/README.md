# demo_animal3d

animal3d's demo: a checkerboard floor with every rigged animal of the library's pro-ng kit (`animals/rigged/`) standing
on it side by side, idling.

- `node games/demo_animal3d/assets/animals.mjs` fills the game from the kit: every animal's item, its idle (its kit
  default `Playing`, or for one whose default is none the clip `assets/demo_animal3d.stand.json` names), its definition,
  and its rig, kinds, row and place in `main.scene.json`. Run it again when the kit gains animals or a fix in the
  library changes an animal's standing take (its default `Playing`), then bake.
- Order: fix the animals in the library first, then run `animals.mjs`, then `yarn bake demo_animal3d`. The bake builds
  the animals one after another and stops at the first that fails to build, so a broken kind is fixed in the library,
  not here.

- Each animal is its own kind, run by animal3d's `animal` (`main.sim.ts`), with no behaviours, so it stands and anim
  plays its rig's `still` role: the clip `assets/demo_animal3d.animals.json` names as its idle.
- The floor is terrain3d's flat field with one checker layer (`assets/flat.json`, `assets/checker.mjs`).
- `yarn bake demo_animal3d` builds the animals (`assets/demo_animal3d.items.json`), their looks, their rigs and the
  checker (`assets/demo_animal3d.bake.ts`). None of it is committed. Each animal's rig is whole, for any game to load
  as it is: every clip of its item, each measured off its glb by animal3d's measure (its length, how far and which way
  it carries the body). The bones the measure reads are in `assets/demo_animal3d.measure.json`: an animal with none
  there gets them picked off its skeleton by the bake and written in, and from then on the file is kept as it is.
- `dev.html` is the testbed: `?scene=<scene>`, the frame rate, the step and the last errors.
- W/S fly, A/D turn, Q/E tilt, Shift/Control up and down, the wheel paces.
- Test: `yarn vitest run games/demo_animal3d`.
