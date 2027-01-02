// The kinds of front and the front.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { sky2d } from '#plugins/sky2d/sky2d.sim.ts'
import { clouds2d } from '#plugins/clouds2d/clouds2d.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { pilot } from './pilot.sim.ts'
import { balloon } from './balloon.sim.ts'
import { battle } from './battle.sim.ts'
import { start } from './start.sim.ts'
import file from './front.scene.json' with { type: 'json' }

// A building: sprite2d draws it, and the scene's shapes2d file stands it in a plane's way.
const prop: Kind = {}

export const sim: Sim = { scenemanager, loader, sky2d, clouds2d, particle2d, player, pilot, balloon, battle, start, prop }

export const scene = file as unknown as Scene
