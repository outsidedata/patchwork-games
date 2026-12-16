// The kinds of "The oasis" and the oasis.scene.json file next to this one: the library's stronghold solver
// `animals/oasis` baked into the place `oasis.art` (`assets/demo_animal3d.bake.ts`, `assets/oasis/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/oasis.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// An oasis in the middle where a king cobra lies, a camel and a kangaroo to the east, a stag and a doe to the west. The doe grazes up to the water and the cobra bites her; she staggers and runs, and the stag keeps after her. The camel rears at the cobra and the kangaroo barks at it.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './oasis.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, king_cobra_stylized: animal, doe_1: animal, deer_1: animal, camel_stylized: animal, kangaroo: animal }

export const scene = file as Scene
