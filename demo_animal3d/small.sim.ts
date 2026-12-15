// The kinds of "Small things hide" and the small.scene.json file next to this one: the library's stronghold solver
// `animals/small` baked into the place `small.art` (`assets/demo_animal3d.bake.ts`, `assets/small/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/small.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A cobra lies in the middle of a patch of sand the small animals range over. The sand mouse digs in when it sees the cobra near and comes out after; the tortoise goes into its shell; the hamster runs at the cobra and rolls into it, and the cobra bites what is in reach; the crab sidles after the hermit crab, which fights it, and burrows from the cobra.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './small.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, king_cobra_stylized: animal, sand_mouse_stylized: animal, hamster_stylized: animal, tortoise_stylized: animal, hermit_crab_stylized: animal, crab_stylized: animal }

export const scene = file as Scene
