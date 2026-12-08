// The kinds of the tavern and the tavern.scene.json file next to this one: stronghold's tavern (the library's
// `stronghold/solvers/winterfell/tavern`), the place `tavern.art` of world3d's (`world.world3d`), every file of it
// under `assets/tavern/`. Its people are those of the place's crowd file, which world3d spawns, each a `person` row;
// three of them can be talked to (`world.closeup3d.offers`). The seat's body starts outside the tavern's door.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { person } from './person.sim.ts'
import file from './tavern.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, skydome3d, particle3d, world3d, player, start, person }

export const scene = file as Scene
