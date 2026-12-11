# demo_closeup3d

closeup3d in stronghold's winterfell tavern, on world3d. Three of the tavern's people can be talked to: the
barmaid (buy ale, bread or stew, or ask for news), the old man by the fire, and the drinker at the first table.
Walk up to one, press E, and the camera eases in and the menu comes up. Arrows and Enter (or the mouse, or a
pad) choose, and Escape or Q backs out. The purse is top right.

- `vault.scene.json`: the vault, the tavern's player on a checkerboard floor (a shapes3d `floor` drawn by solids) with
  the kit safe (`modern/office/storage/safe`, item3d's item `safe`). Walk up, press E, and the keypad comes up in the
  close-up as a steel keypad: an LCD readout over twelve raised keys (1–9, CLR, 0, ENT), clicked, or moved
  between with the arrows and pressed with Enter. 1234 opens the safe (its `code`, in `assets/demo_closeup3d.json`):
  OPEN and the green lamp; a wrong code shows ERR until the next key. Every colour, size and word of the keypad is the
  safe's definition's `keypad`, and its fonts are in `assets/fonts/` (Share Tech Mono, Barlow Condensed, OFL).
  Escape or Q backs out. `dev.html?scene=vault` plays it.
- The vault's second safe, `picksafe`, the same model 1.5 m to the right: walk up, press E, and two circles come up,
  each with a gold mark at an angle picked at random on each use. Point the left stick at the left mark and the right
  stick at the right one; while both are within `tolerance` (5°) a meter under them fills, and once they have
  stayed there for `hold` seconds (2) the safe opens. Off either mark and the meter empties. Its numbers and look are its
  definition's `lockpick` in `assets/demo_closeup3d.json`.
- `picksafe.sim.ts`, `picksafe.client.ts`: the second safe's `open` and `since`, drawn as the first.
- `plugins/lockpick`: the `lockpick` word and the act `pick` (`lockpick.closeup3d.ts`), and the gamepad's sticks
  read and the circles drawn in the box (`lockpick.plugin.ts`).
- `safe.sim.ts`, `safe.client.ts`: the safe's `open` and `since`, and the safe drawn through item3d's `mesh`, posed by
  its `unlocked` and `open` clips.
- `plugins/keypad`: the `keypad` word and the acts `key`, `clear`, `enter` and `back` (`keypad.closeup3d.ts`), and the keypad drawn in
  the box (`keypad.plugin.ts`).
- `tavern.scene.json`: the tavern as demo_world3d has it, plus `world.closeup3d` (the offers and menus) and the
  ui's panels, styles and keys.
- `player.sim.ts`, `player.client.ts`: demo_world3d's player with closeup3d's `step`, `use`, `busy` and acts,
  a purse, and a back key.
- `plugins/tavern`: the game's `buy` word (`tavern.closeup3d.ts`) and the purse on the screen
  (`tavern.plugin.ts`).
- `assets/demo_closeup3d.json`: demo_world3d's definitions, with the person's `listen` and `heed`, both
  closeup3d's `attend`.
- `assets/`: the tavern as demo_world3d's bake wrote it. `yarn bake demo_closeup3d` bakes it again from the
  library (`assets/demo_closeup3d.bake.ts`), with the vault's safe (`assets/demo_closeup3d.items.json`) and its
  looks (`assets/vault.looks.json`).

`index.html` plays it, and `dev.html` adds `window.dev`: `dev.go('tavern_bar')` stands the seat in front of
whoever's chain takes in that landmark. `demo_closeup3d.sim.test.ts` proves a whole use on the booted game.
