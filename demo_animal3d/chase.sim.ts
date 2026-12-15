// The kinds of "The chase that fails" and the chase.scene.json file next to this one: the library's stronghold solver
// `animals/chase` baked into the place `chase.art` (`assets/demo_animal3d.bake.ts`, `assets/chase/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/chase.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A lynx, a small lynx and a coyote to the west; a rabbit and two deer to the east. The deer stand alert at what they see and run, the rabbit hops off, the coyote howls and the hunters run after them; none of the hunters has a bite here, so every one gets away.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './chase.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, lynx: animal, lynx_stylized: animal, coyote_stylized: animal, rabbit: animal, deer_1: animal, doe_1: animal }

export const scene = file as Scene
