// The kinds of the rome.scene.json file next to this one: main's, on the Roman countryside solver's place
// (stronghold `rome/countryside`: three towns, a camp and an amphitheatre joined by roads on the hills), the place
// `countryside.art` of world3d's (`world.world3d`). Every file of it is under `assets/rome/`, written by the bake; its
// definitions are main's (`assets/demo_world3d.json`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { visitor } from './visitor.sim.ts'
import { person } from './person.sim.ts'
import file from './rome.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, skydome3d, particle3d, world3d, player, start, visitor, person }

export const scene = file as Scene
