# demo_rpg3d

The gym: everything the rpg3d plugin (`plugins/rpg3d`) does, played on a small place laid on rolling hills. It is
demo_mmo3d brought over whole, its art, its files and its fights, with its eighteen game plugins made one core plugin
on mods, and its place made by a small solver in place of the village.

The ground is terrain3d's (`assets/gym/gym.field.json`). The place is world3d's, the scene's `world.world3d.place:
"rpg3d.art"`: the library's stronghold solver `rpg3d` laid on that land by the bake. One street, the old woman's house,
the bakehouse, the smithy and the chapel along its north side, the graveyard and the barrow across it, each building on a
pad of its own.

## Playing

`yarn dev`, then `localhost:5173/games/demo_rpg3d/index.html`. You start outside the bakehouse's door.

The keys are the player's definition's `keys` (`assets/gym/gym.json`):

| key | what it does |
| --- | --- |
| W A S D, arrows | move, the way the camera looks |
| Shift | run |
| Control | guard |
| Space | jump |
| E | use |
| J, left mouse button | light attack |
| K | heavy attack |
| R | skill |
| Q | special |
| X | draw |
| Tab | target |
| F | talk |
| 1 2 3 4 | choose a line in a talk |
| Escape | leave a talk or a shop |
| right mouse button, dragged | turn and tilt the camera |
| B, C, L, G | the bag, the character, the quests, the forge |

`dev.html` is the testbed. Its `beats` folder has a button for each beat of `assets/gym/gym.beats.json`, which starts
the gym at that beat: your class, facts, items and health, the place's facts, the Barrow King's health and phase, and
where you stand. Its panel puts you on any place of the gym's graph. The readout shows where you stand, every body
rpg3d keeps, your facts, quests, bag and quick bar.

## How it is made

- **rpg3d** (`plugins/rpg3d`): the place's people and mobs (`gym.rpg3d.json`), gas3d (health, effects, tags,
  abilities), the classes, inventory, equipment and quick bar, loot, the vendor, crafting and enchanting, the quests,
  talk, factsdb, SmartAI and the beats. What it takes from anim, hitscan3d, motion3d, kinematics3d, nav3d, volley3d
  and closeup3d comes through `world.rpg3d.mods`, each delivered by that plugin's `<a>.rpg3d.ts`.
- **Talking** is a close-up (`plugins/closeup3d`): `world.closeup3d`'s one offer, of rpg3d's word `speaker`, gives the
  reach, the "F Talk" prompt over the one in reach and the camera's view of them. You stand until the camera is back.
- **You**: rpg3d's `hero`, demo_motion3d's X Bot moved by kinematics3d and drawn by motion3d.
- **The mobs** (`zombie.sim.ts`, `zombie_man.sim.ts`, `barrow_king.sim.ts`): rpg3d's `mob` over npc3d's `npc`, each
  placed by `gym.rpg3d.json` at the person the solver placed in the graveyard or the barrow.
- **The place's people** (`old_woman.sim.ts`, `smith.sim.ts`, `priest.sim.ts`, `person.sim.ts`) and **the visitors**
  (`visitor.sim.ts`, on the fortress plugin's tour).

## Baking

`yarn bake demo_rpg3d` (`assets/demo_rpg3d.bake.ts`) writes `gym.overrides.json` from `gym.rpg3d.json`, runs the rpg3d
solver on the gym's land through world3d's bake, and bakes the bodies: castle_walker and castle_woman, the X Bot, the
zombie, the zombie man and the Barrow King.

`node games/demo_rpg3d/assets/audit.mjs <demo_mmo3d's folder>` checks that every file under `assets/gym/` is in
demo_mmo3d's format.

## Tests

`GAME=1 yarn vitest run games/demo_rpg3d/gym.game.test.ts`: a seat plays the gym from picking its class to killing
the Barrow King, once as a fighter and once as a wizard.

`yarn vitest run games/demo_rpg3d/gym.beats.test.ts`: each beat laid over a fresh gym and played on.
