// The care scene: one plant brought in from the conservatory and worked on, as the tend scene works one, on a plain
// floor, among the conservatory's own shapes (its baked shapes file, `world.shapes3d.shapes`), so the plant meets here
// what it meets there and is drawn the same. The seat is `carer.sim.ts`'s.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { carer } from './carer.sim.ts'
import { start } from './start.sim.ts'
import { plant } from './plant.sim.ts'
import file from './care.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player: carer, start, plant, pot: {} }

export const scene = file as Scene
