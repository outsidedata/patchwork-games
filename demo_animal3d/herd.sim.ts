// The kinds of "The herd" and the herd.scene.json file next to this one: the library's stronghold solver
// `animals/herd` baked into the place `herd.art` (`assets/demo_animal3d.bake.ts`, `assets/herd/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/herd.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two wolves to the west and a herd of elk, moose and buck to the east. The wolves roar and bark at the elk and run it down; the grey wolf bites it, it staggers, falls and dies, and both wolves eat; the moose stands its ground and lifts its head at the wolves; the buck sprints off.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './herd.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, wolf_1: animal, wolf_2: animal, elk: animal, moose: animal, buck: animal }

export const scene = file as Scene
