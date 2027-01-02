// The kinds of town and the town.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { sky2d } from '#plugins/sky2d/sky2d.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { foe } from './foe.sim.ts'
import { raid } from './raid.sim.ts'
import { dump } from './dump.sim.ts'
import { crush, tree } from './crush.sim.ts'
import { start } from './start.sim.ts'
import file from './town.scene.json' with { type: 'json' }

// A building: sprite2d draws it, and the scene's shapes2d file stands it in the way.
const prop: Kind = {}

export const sim: Sim = { scenemanager, loader, sky2d, particle2d, player, foe, raid, dump, crush, tree, start, prop }

export const scene = file as unknown as Scene
