# demo_animal3d

animal3d's demo: a checkerboard floor with every rigged animal of the library's pro-ng kit (`animals/rigged/`) standing
on it, idling. All 26: alligator, brown_bear, buck, buffalo, calf, camel, cat, cow, crow, elephant, horse, hyena,
labrador, leopard, lion, lioness, lynx, puma, rabbit, reindeer, tiger, tiger_m, toucan, warthog, wild_boar, wildebeest.

- Each animal is its own kind, run by animal3d's `animal` (`main.sim.ts`), with no behaviours, so it stands and anim
  plays its rig's `still` role: the clip `assets/demo_animal3d.animals.json` names as its idle.
- The floor is terrain3d's flat field with one checker layer (`assets/flat.json`, `assets/checker.mjs`).
- `yarn bake demo_animal3d` builds the animals (`assets/demo_animal3d.items.json`), their looks, their rigs and the
  checker (`assets/demo_animal3d.bake.ts`). None of it is committed.
- W/S fly, A/D turn, Q/E tilt, Shift/Control up and down, the wheel paces.
- Test: `yarn vitest run games/demo_animal3d`.
