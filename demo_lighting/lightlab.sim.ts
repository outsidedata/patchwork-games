// The kinds of the light lab and the lightlab.scene.json file next to this one: stronghold's light lab (the library's
// `stronghold/solvers/lightlab`), a row of rooms each built to try one condition of light inside, open ground and a
// street before them, built from its solver by the bake as the place `lightlab.art` of world3d's. It is the one scene
// of the game, lit by everything at once: the sky's light and shadow, lights3d's lamps and their shadows, the rooms'
// light maps, the sun through the sun room's window and door, and the hero's shadow. Its bear, dog, bird and bugs are
// its solver's, spawned by world3d. The seat's body starts on the street before the sun room.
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
import { bear } from './bear.sim.ts'
import { bug } from './bug.sim.ts'
import { dog } from './dog.sim.ts'
import { bird } from './bird.sim.ts'
import file from './lightlab.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, skydome3d, particle3d, world3d, player, start, person, bear, dog, bird, bug }

export const scene = file as Scene
