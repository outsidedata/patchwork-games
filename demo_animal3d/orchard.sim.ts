// The kinds of "The orchard" and the orchard.scene.json file next to this one: the library's stronghold solver
// `animals/orchard` baked into the place `orchard.art` (`assets/demo_animal3d.bake.ts`, `assets/orchard/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/orchard.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// The farm's animals to the west and the wild ones to the east, the orchard between them. The doberman barks at the black bear and runs it off, and goes at the boars and bites them, and they stagger; the boars scream and bark at it first; the bear clacks its teeth at the dog before it turns and runs; the piglet runs after the pig, the pig runs from the bear, and the cat runs from the dog.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './orchard.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, doberman_stylized: animal, cat: animal, pig: animal, piglet: animal, black_bear: animal, boar: animal, wild_boar: animal }

export const scene = file as Scene
