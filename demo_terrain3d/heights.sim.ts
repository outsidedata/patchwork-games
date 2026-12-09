// The heights.scene.json file next to this one: terrain3d's heightmaps and nothing else, three pictures of
// `assets/heights/` added to a quiet ground drawn as a checkerboard (`assets/heights.json`). Its kinds are
// every tier's, `uhd.sim.ts`'s.
import type { Scene } from '#engine/engine.ts'
import file from './heights.scene.json' with { type: 'json' }

export { sim } from './uhd.sim.ts'

export const scene = file as Scene
