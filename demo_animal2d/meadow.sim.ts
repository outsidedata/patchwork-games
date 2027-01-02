// The kinds of meadow and the meadow.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { den } from './den.sim.ts'
import { beast } from './beast.sim.ts'
import file from './meadow.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, particle2d, player, start, den, wolf: beast, doe: beast, bear: beast, duck: beast }

export const scene = file as unknown as Scene
