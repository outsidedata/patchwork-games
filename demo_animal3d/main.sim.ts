// The kinds of main and the main.scene.json file next to this one: a checkerboard floor (terrain3d's flat field, one
// checker layer) with every rigged animal of the library's pro-ng kit standing on it. Each animal is its own kind, run
// by animal3d's `animal` (`plugins/animal3d`): its definition (`assets/demo_animal3d.json`) gives no behaviours, so
// npc3d leaves it standing and anim plays its rig's `still` role, the animal's idle (`assets/demo_animal3d.animals.json`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './main.scene.json' with { type: 'json' }

const animals = Object.fromEntries(Object.keys(file.world.anim.kinds).map(kind => [kind, animal]))

export const sim: Sim = { ...animals, scenemanager, loader, npc3d, player, start }

export const scene = file as Scene
