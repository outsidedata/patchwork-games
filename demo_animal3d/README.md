# demo_animal3d

animal3d's demo: a checkerboard floor with every rigged animal of the library's pro-ng kit (`animals/rigged/`) standing
on it side by side, idling.

- `node games/demo_animal3d/assets/animals.mjs` fills the game from the kit: every animal's item, its definition, and its
  walker kind, row and place in `main.scene.json`, the row's `verb` its kit default `Playing`. Every animal's clips are
  named by the library's verbs (`scripts/animals/verbs.json`), and its `Playing` is one of them: `idle`, or `swim` for
  the fish and `look` for the crow. Run it again when the kit gains animals or changes a default `Playing`, then bake.
- Order: fix the animals in the library first, then run `animals.mjs`, then `yarn bake demo_animal3d`. The bake builds
  the animals one after another and stops at the first that fails to build, so a broken kind is fixed in the library,
  not here.

- Each animal is its own kind, run by animal3d's `animal` on its `animal_item` body (`main.sim.ts`), with its item, its
  measured table (`measure`) and no behaviours, so it stands playing its row's `verb`, drawn as its item by
  animal3d.plugin. No anim and no rig.
- The floor is terrain3d's flat field with one checker layer (`assets/flat.json`, `assets/checker.mjs`).
- `yarn bake demo_animal3d` builds the animals (`assets/demo_animal3d.items.json`), their looks, their measured verbs
  and the checker (`assets/demo_animal3d.bake.ts`). None of it is committed. Every verb of an animal is measured off its
  glb by animal3d's measure (its length, how far and which way it carries the body) into `<animal>.verbs.json` (the
  movement scene's) and `items/<animal>.table.json` (the main scene's `<animal>-table`). The bones the measure reads are in `assets/demo_animal3d.measure.json`: an animal with none
  there gets them picked off its skeleton by the bake and written in, and from then on the file is kept as it is.
- `dev.html` is the testbed: `?scene=<scene>`, the frame rate, the step and the last errors.
- W/S fly, A/D turn, Q/E tilt, Shift/Control up and down, the wheel paces.
- Test: `yarn vitest run games/demo_animal3d`.

## movement

The `movement` scene: the seat is an animal on the checkerboard, named by `as` in `movement.scene.json`'s `player` prefab, and changed with `[` and `]` through the player definition's `animals` (the alligator, the rat, the elephant, the bald eagle, the duck, the goose and the bear). W/A/S/D walk it, right-drag turns the view, the wheel zooms, F presses its `attack` slot and Z its `sleep` slot. 45 m ahead of the start is a pond: `assets/pond.png`, drawn by `node games/demo_animal3d/assets/pond.mjs`, is the heightmap of `assets/pond.json` (the floor's field, flooded), 3 m deep in the middle. An animal walked into water deeper than its `water.wade` paddles at the surface, and walks out where it shallows; one that does not paddle stops at the edge. Paddling, Q takes an animal that swims underwater (the alligator) under: W forward, A and D turn, Q down, E up, back to paddling at the surface. K takes a bird off on its takeoff verbs: flying, A and D turn, S flaps up, W comes down to the bird's floor over the ground and no lower; let go, the goose and the bald eagle coast and sink, then flap back up, and the duck flaps. K within reach of the ground lands it, on its landing verbs; higher up K does nothing. Each animal's entry in `assets/movement.json` fills the slots it has with its own verbs; a slot it does not fill does nothing. The paces of flying and swimming verbs are the `speeds` of `assets/demo_animal3d.measure.json`. Its tests are in `demo_animal3d.sim.test.ts`.
