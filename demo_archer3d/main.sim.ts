// The kinds of main and the main.scene.json file next to this one: an archery range on terrain3d's level land. Each
// seat's archer (`player.sim.ts`) shoots at three straw bales, near, middling and far (`plugins/range`), and can walk up
// `stair1` and `stair2` onto the `stand` and off its edge; those are shapes3d's, with no rule. Every number that never
// changes is the scene's `world`, a data file it names, or a definition in `assets/demo_archer3d.json`. Where each
// seat's archer starts is a `start` actor, one per slot.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { volley3d } from '#plugins/volley3d/volley3d.sim.ts'
import { bale } from './plugins/range/range.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './main.scene.json' with { type: 'json' }

const stair1: Kind = {}, stair2: Kind = {}, stand: Kind = {}

export const sim: Sim = { scenemanager, loader, particle3d, volley3d, player, start, bale, stair1, stair2, stand }

export const scene = file as Scene
