// The kinds of "The canopy" and the canopy.scene.json file next to this one: the library's stronghold solver
// `animals/canopy` baked into the place `canopy.art` (`assets/demo_animal3d.bake.ts`, `assets/canopy/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/canopy.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two cats to the west; monkeys, a toucan and a parrot to the east, and a second parrot in the middle. A cat runs a monkey down and kills it, the leopard growling first; a monkey strikes out at a cat beside it; the toucan squawks at a cat and flies off; the parrot flies to the other parrot, lands by it and preens, and the other preens back.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './canopy.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, jaguar_stylized: animal, leopard_stylized: animal, monkey_stylized: animal, toucan: animal, parrot_stylized: animal, parrot_2_stylized: animal }

export const scene = file as Scene
