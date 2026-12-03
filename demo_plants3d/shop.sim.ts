// The plant shop: the library's stronghold solver `plant_shop`, built by the bake (`assets/demo_plants3d.bake.ts`), the
// place `plant_shop.art` of world3d's, every file of it under `assets/shop/`. The person walks it (`keeper.sim.ts`); its
// own row, `stall`, holds nothing, and the plants for sale stand in pots on its nursery tables (`stall.sim.ts`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { keeper } from './keeper.sim.ts'
import { start } from './start.sim.ts'
import { plant } from './plant.sim.ts'
import { stall } from './stall.sim.ts'
import file from './shop.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, particle3d, world3d, player: keeper, start, plant, stall, pot: {} }

export const scene = file as Scene
