# instinct

demo_animal3d's own plugin: what one animal does about another. It delivers behaviours and bodies to npc3d and has
two things for a scene's `<scene>.sim.ts`. Every setting is described in the header of the file that reads it.

| File | What it holds |
|---|---|
| `instinct.npc3d.ts` | the behaviours `strike`, `reel`, `shy`, `call`, `display`, `follow`, `hide`, `fall`, `carry`, `lay`, `track`, and the bodies `flock_item`, `swim_item`, `laid` |
| `instinct.sim.ts` | the kind `egg`, and `tracked(kind)`, a kind that leaves a trail |

The game's other plugin, `hunger`, delivers `chase` and `feed`.

## Switching it on

In the scene's `world`:

```json
"npc3d": { "mods": { "bodies": ["animal3d", "instinct"], "behaviors": ["hunger", "instinct"] } },
"kinematics3d": { "mods": { "behaviors": ["animal3d"] } },
"shipped": { "plugins": ["hunger", "instinct"] }
```

`bodies` names `instinct` only in a scene with a bird, a swimmer or an egg, and `kinematics3d` is there for the same
scenes: `flock_item` and `swim_item` move through kinematics3d on animal3d's `air` and `water` words, the ones the
movement scene's animal flies and swims by.

## An animal's definition

Its behaviours, and the lists they name, are in the scene's definitions file (`assets/<scene>.json`):

```json
"deer": {
  "body": "animal_item", "item": "deer", "measure": "deer-table",
  "threats": ["wolf"],
  "dies": "fall",
  "behaviors": {
    "shy": { "weight": 8, "from": "threats", "range": 18, "away": 25, "bounds": [200, 200], "clip": "run_fast",
             "wounded": { "under": 100, "clip": "run_fast_wounded" } },
    "reel": { "weight": 30, "for": 2, "clips": ["hit_run_legs", "hit_run_backside"] },
    "fall": { "clip": "walk_slow_wounded_to_lie", "rest": "dead", "for": 600, "commit": true }
  }
}
```

A bird's definition names `"body": "flock_item"` and gives `ground`, `takeoff`, `landing`, `turn` and `air`. A
swimmer's names `"body": "swim_item"` and gives `water`, `turn`, `shore` and `wet`. An egg's is `{ "body": "laid" }`.

Every verb a setting names is one of that animal's own, from its measured table. A verb the animal has not got throws
when the behaviour starts, naming the animal, the key and the verb. A verb that goes somewhere goes at its measured
pace, so no setting is a speed. Where an animal's clip moves it nowhere, the pace is the `speeds` entry for that verb
in `assets/demo_animal3d.measure.json`.

## The row

An animal's prefab carries what these behaviours and bodies keep, each at the value shown:

```json
"toward": null, "stage": 0, "began": 0, "by": 0, "reeled": 0, "called": [], "carried": [], "laid": 0,
"pointed": [], "trail": [], "held": 0, "hid": 0, "spent": 0, "tired": 0,
"mode": "ground", "step": 0, "flight": "", "dry": "", "swimming": false
```

`toward` is `{ id, doing }`: the row it is acting on or answering, and the key it does so under. It stands for as long
as the row's `doing` is that key.

## Tests

`yarn vitest run games/demo_animal3d/scenarios.sim.test.ts` steps every scenario of `assets/scenarios.json` on the
server with nothing moved by hand, prints each one's timeline, and fails a scenario whose animals did not do what its
entry says. `-t <scene>` runs one.
