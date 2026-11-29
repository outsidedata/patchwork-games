// The kinds of the pokeweed scene and the pokeweed.scene.json file next to this one: pokeweed's life, one pokeweed
// for each of its phases, in a line across a front bed. The eye, its start and the greenhouse are main's
// (`main.sim.ts`). Its plants are `pokeweed.actors.json`, which `assets/sheet.mjs` writes.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { greenhouse } from './greenhouse.sim.ts'
import { specimen } from './specimen.sim.ts'
import file from './pokeweed.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, greenhouse, specimen }

export const scene = file as Scene
