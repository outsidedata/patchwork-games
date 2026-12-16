// The kinds of beach and the beach.scene.json file next to this one: ocean3d's sea round an island of
// terrain3d's. The island is the user's picture, `assets/beach/island.png`, a heightmap in the field
// (`assets/beach.field.json`) over a seabed of slight noise about 6 m down; the sea finds it only through
// terrain3d's `land` mod, and breaks on it by the shore map it bakes from that (ocean3d's `surf`). The
// seat flies its `player` row, the eye, from its slot's start.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { sun } from './sun.sim.ts'
import file from './beach.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, ocean3d, player, start, sun }

export const scene = file as Scene
