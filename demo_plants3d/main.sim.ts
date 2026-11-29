// The kinds of main and the main.scene.json file next to this one: the seat's eye, its `player` row; where it
// starts; the greenhouse; and its plants, rows plants3d draws (`plugins/plants3d`), each one an entry of
// `main.actors.json`, which `assets/sheet.mjs` writes. Every number of them that never changes is its definition in
// `assets/demo_plants3d.json`, or a plant's entry in the plant sheet `assets/plants.json`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { greenhouse } from './greenhouse.sim.ts'
import { plant } from './plant.sim.ts'
import file from './main.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, greenhouse, plant }

export const scene = file as Scene
