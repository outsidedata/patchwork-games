// The kinds of "Giants" and the giants.scene.json file next to this one: the library's stronghold solver
// `animals/giants` baked into the place `giants.art` (`assets/demo_animal3d.bake.ts`, `assets/giants/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/giants.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Elephants and a mammoth to the west, rhinos and a buffalo to the east, their ranges on the same ground. Each goes at the other side: the elephant stomps and butts, the mammoth charges and sweeps its tusks, the rhinos horn; the small elephant trumpets and faints when it is beaten; the buffalo paws the ground, and struck it goes down and gets up.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './giants.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, elephant: animal, elephant_stylized: animal, mammoth: animal, rhinoceros: animal, rhino_stylized: animal, buffalo_stylized: animal }

export const scene = file as Scene
