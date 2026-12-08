# demo_closeup3d

closeup3d in stronghold's winterfell tavern, on world3d. Three of the tavern's people can be talked to: the
barmaid (buy ale, bread or stew, or ask for news), the old man by the fire, and the drinker at the first table.
Walk up to one, press E, and the camera eases in and the menu comes up. Arrows and Enter (or the mouse, or a
pad) choose, and Escape or Q backs out. The purse is top right.

- `tavern.scene.json`: the tavern as demo_world3d has it, plus `world.closeup3d` (the offers and menus) and the
  ui's panels, styles and keys.
- `player.sim.ts`, `player.client.ts`: demo_world3d's player with closeup3d's `step`, `use`, `busy` and acts,
  a purse, and a back key.
- `plugins/tavern`: the game's `buy` word (`tavern.closeup3d.ts`) and the purse on the screen
  (`tavern.plugin.ts`).
- `assets/demo_closeup3d.json`: demo_world3d's definitions, with the person's `listen` and `heed`, both
  closeup3d's `attend`.
- `assets/`: the tavern as demo_world3d's bake wrote it. `yarn bake demo_closeup3d` bakes it again from the
  library (`assets/demo_closeup3d.bake.ts`).

`index.html` plays it, and `dev.html` adds `window.dev`: `dev.go('tavern_bar')` stands the seat in front of
whoever's chain takes in that landmark. `demo_closeup3d.sim.test.ts` proves a whole use on the booted game.
