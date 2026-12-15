// The kinds of "Dogs on a trail" and the trail.scene.json file next to this one: the library's stronghold solver
// `animals/trail` baked into the place `trail.art` (`assets/demo_animal3d.bake.ts`, `assets/trail/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/trail.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Three dogs to the west and two raccoons to the east. A raccoon leaves a trail where it walks; a dog that comes on the trail follows it nose down to the raccoon and points or barks; the puppy runs after the dogs; a raccoon stands up at a dog or barks at it, and sprints off.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { tracked } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './trail.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, bloodhound: animal, labrador: animal, puppy_stylized: animal, raccoon: tracked(animal), raccoon_2: tracked(animal) }

export const scene = file as Scene
