// The kinds of main and the main.scene.json file next to this one: a yard on terrain3d's level land. Each seat's caster
// (`player.sim.ts`) casts at five posts (`plugins/yard`), three near enough for a ring to reach and two far off, and
// on a buddy who walks about (`buddy.sim.ts`). Every
// number that never changes is the scene's `world`, a data file it names, or a definition in `assets/demo_spell3d.json`.
// Where each seat's caster starts is a `start` actor, one per slot.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { volley3d } from '#plugins/volley3d/volley3d.sim.ts'
import { post } from './plugins/yard/yard.sim.ts'
import { buddy } from './buddy.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './main.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, particle3d, volley3d, player, buddy, start, post }

export const scene = file as Scene
