// The conservatory: the library's stronghold solver `conservatory`, built by the bake (`assets/demo_plants3d.bake.ts`),
// the place `conservatory.art` of world3d's, every file of it under `assets/conservatory/`. The person who keeps the
// plants walks it (`keeper.sim.ts`); its own row, `house`, holds the day and stands what is bought
// (`house.sim.ts`). Its plants stand in pots on its benches and in its beds; its upgrades are item3d's kinds.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { keeper } from './keeper.sim.ts'
import { start } from './start.sim.ts'
import { plant } from './plant.sim.ts'
import { house } from './house.sim.ts'
import file from './conservatory.scene.json' with { type: 'json' }

export const sim: Sim = {
  scenemanager, loader, skydome3d, particle3d, world3d, player: keeper, start, plant, house, pot: {},
  humidifier: {}, grow_lamp: {}, circulation_fan: {}, drip_line: {},
}

export const scene = file as Scene
