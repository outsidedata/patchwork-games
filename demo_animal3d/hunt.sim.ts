// The kinds of the hunt and the hunt.scene.json file next to this one: the library's stronghold solver `animals/hunt` baked into
// the place `hunt.art` (`assets/demo_animal3d.bake.ts`, `assets/hunt/`), spawned and played by world3d on npc3d. Each wolf and
// deer is animal3d's `animal` on its `animal_item` body, its definition `assets/hunt.json`: world3d's `den` and `prowl` on
// its chains, and npc3d's own behaviours off them: a wolf chases a deer it sees and bites one within reach; a deer runs
// from a wolf it sees, and falls dead when it is killed.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './hunt.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, wolf: animal, deer: animal }

export const scene = file as Scene
