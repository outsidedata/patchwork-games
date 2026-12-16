// The kinds of "The jungle" and the jungle.scene.json file next to this one: the library's stronghold solver
// `animals/jungle` baked into the place `jungle.art` (`assets/demo_animal3d.bake.ts`, `assets/jungle/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/jungle.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two tigers to the west; a warthog, a monkey, a snake and two birds to the east. The tigers run the warthog down; the tiger bites it, it staggers, falls and dies, and the tiger eats; the snake strikes at the warthog and the monkey as they pass; the monkey runs from the tigers; the toucan squawks at a tiger and flies off, and the parrot flies after the toucan and preens where it lands.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './jungle.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, tiger_m: animal, tiger: animal, warthog: animal, monkey_stylized: animal, anaconda_stylized: animal, toucan: animal, parrot_stylized: animal }

export const scene = file as Scene
