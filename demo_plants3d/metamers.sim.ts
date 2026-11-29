// The kinds of the metamers scene and the metamers.scene.json file next to this one: the experiment of building a
// plant of metamers (`plugins/metamer`), pokeweed laid out by its stems beside pokeweed built of metamers. The eye, its start and the greenhouse are main's
// (`main.sim.ts`). Its plants are `metamers.actors.json`, which `assets/sheet.mjs` writes.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { greenhouse } from './greenhouse.sim.ts'
import { specimen } from './specimen.sim.ts'
import file from './metamers.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, greenhouse, specimen }

export const scene = file as Scene
