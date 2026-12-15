// The kinds of "The mountain herd turns" and the mountain.scene.json file next to this one: the library's stronghold solver
// `animals/mountain` baked into the place `mountain.art` (`assets/demo_animal3d.bake.ts`, `assets/mountain/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/mountain.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two wolves and a puma to the west; a mountain herd to the east. A sentinel sheep whistles at the hunter it sees and the goat that hears it runs; the rams, the goat and the reindeer stand, threaten and butt what comes at them; the moose runs, and runs on wounded once it is struck.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './mountain.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, wolf_1: animal, wolf_2: animal, puma: animal, bighorn_sheep: animal, mountain_goat: animal, bighorn_stylized: animal, goat: animal, reindeer: animal, moose: animal }

export const scene = file as Scene
