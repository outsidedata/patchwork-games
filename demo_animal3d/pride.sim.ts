// The kinds of "The pride and the wounded" and the pride.scene.json file next to this one: the library's stronghold solver
// `animals/pride` baked into the place `pride.art` (`assets/demo_animal3d.bake.ts`, `assets/pride/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/pride.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A pride to the west and wildebeest and buffalo to the east. The lion roars at the herd it sees and the pride runs it down; a grazer that is struck staggers and runs on wounded, snorting; struck to nothing it lies down.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './pride.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, lion: animal, lion_stylized_2: animal, lioness_stylized_2: animal, lioness: animal, wildebeest: animal, buffalo: animal }

export const scene = file as Scene
