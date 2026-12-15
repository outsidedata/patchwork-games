// The kinds of "Mother and cub" and the cub.scene.json file next to this one: the library's stronghold solver
// `animals/cub` baked into the place `cub.art` (`assets/demo_animal3d.bake.ts`, `assets/cub/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/cub.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A polar bear and her cub, each going between its own places. When the cub is far from her she runs to it; when she is by it the cub falls over, plays on its back while she stays, and gets up when she goes.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './cub.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, polar_bear_stylized: animal, polar_bear_cub_stylized: animal }

export const scene = file as Scene
