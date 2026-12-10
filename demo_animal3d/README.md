# demo_animal3d

animal3d's demo: a checkerboard floor with every rigged animal of the library's pro-ng kit (`animals/rigged/`) standing
on it side by side, idling.

- `node games/demo_animal3d/assets/animals.mjs` fills the game from the kit: every animal's item, its definition, and its
  rig, kinds, row and place in `main.scene.json`, the row playing its kit default `Playing`. Every animal's clips are
  named by the library's verbs (`scripts/animals/verbs.json`), and its `Playing` is one of them: `idle`, or `swim` for
  the fish and `look` for the crow. Run it again when the kit gains animals or changes a default `Playing`, then bake.
- Order: fix the animals in the library first, then run `animals.mjs`, then `yarn bake demo_animal3d`. The bake builds
  the animals one after another and stops at the first that fails to build, so a broken kind is fixed in the library,
  not here.

- Each animal is its own kind, run by animal3d's `animal` (`main.sim.ts`), with no behaviours, so it stands and anim
  plays its rig's `still` role: its row's clip.
- The floor is terrain3d's flat field with one checker layer (`assets/flat.json`, `assets/checker.mjs`).
- `yarn bake demo_animal3d` builds the animals (`assets/demo_animal3d.items.json`), their looks, their rigs and the
  checker (`assets/demo_animal3d.bake.ts`). None of it is committed. Each animal's rig holds its one clip, its idle,
  measured off its glb by animal3d's measure (its length, how far and which way it carries the body). The bones the measure reads are in `assets/demo_animal3d.measure.json`: an animal with none
  there gets them picked off its skeleton by the bake and written in, and from then on the file is kept as it is.
- `dev.html` is the testbed: `?scene=<scene>`, the frame rate, the step and the last errors.
- W/S fly, A/D turn, Q/E tilt, Shift/Control up and down, the wheel paces.
- Test: `yarn vitest run games/demo_animal3d`.

## movement

The `movement` scene: the seat is an animal on the checkerboard, named by `as` in `movement.scene.json`'s `player` prefab (`alligator`, `rat` or `elephant`; any other animal with an entry in `assets/movement.json` the same way). W/A/S/D walk it, right-drag turns the view, the wheel zooms, F presses its `attack` slot and Z its `sleep` slot. Each animal's entry in `assets/movement.json` fills the slots it has with its own verbs (the elephant's attack is `attack_head`, the alligator has no sleep, the rat no attack); a slot it does not fill does nothing. Its tests are in `demo_animal3d.sim.test.ts`.
