// The kinds of "On the scent" and the scent.scene.json file next to this one: the library's stronghold solver
// `animals/scent` baked into the place `scent.art` (`assets/demo_animal3d.bake.ts`, `assets/scent/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/scent.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two dogs to the west; a fox, a raccoon and two deer to the east, and an egg lying between them. The fox leaves a trail where it walks; the labrador comes on it, follows it nose down to the fox and barks, and the fox sprints off; the puppy runs after the labrador; the raccoon finds the egg, carries it home and sits by it; the deer run from the dogs.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { tracked, egg } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './scent.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, egg, labrador: animal, puppy_stylized: animal, fox_1: tracked(animal), raccoon: animal, deer: animal, doe: animal }

export const scene = file as Scene
