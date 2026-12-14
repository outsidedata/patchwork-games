// The kinds of wolves and the wolves.scene.json file next to this one: the library's stronghold solver `animals/wolves` baked into
// the place `wolves.art` (`assets/demo_animal3d.bake.ts`, `assets/wolves/`), spawned and played by world3d on npc3d. Each wolf is
// animal3d's `animal` on its `animal_item` body, its definition `assets/animals.json` (world3d's `den` and `prowl`),
// its clips for each of the solver's verbs `assets/demo_animal3d.animals.json`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './wolves.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, wolf: animal }

export const scene = file as Scene
