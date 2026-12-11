// The kinds of the vault and the vault.scene.json file next to this one: the tavern's player on a checkerboard floor
// (a shapes3d `floor` plane drawn by solids) with the kit safe of item3d's (`safe.sim.ts`), opened by the code on its
// keypad in closeup3d's box (`plugins/keypad`), and beside it a second, picked with the gamepad's sticks
// (`picksafe.sim.ts`, `plugins/lockpick`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { safe } from './safe.sim.ts'
import { picksafe } from './picksafe.sim.ts'
import file from './vault.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, safe, picksafe, floor: {} }

export const scene = file as Scene
