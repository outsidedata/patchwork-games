// The farmland.scene.json file next to this one: rolling hills under farm fields, a warped Voronoi pattern
// with a hedge between every two, terrain3d's `voronoi` in `assets/farmland.json`. Its kinds are every tier's,
// `uhd.sim.ts`'s.
import type { Scene } from '#engine/engine.ts'
import file from './farmland.scene.json' with { type: 'json' }

export { sim } from './uhd.sim.ts'

export const scene = file as Scene
