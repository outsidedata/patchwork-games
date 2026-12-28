// The heights.scene.json file next to this one: terrain3d's heightmaps and nothing else, four pictures of
// `assets/heights/` added to a quiet ground drawn as a checkerboard (`assets/heights.json`). One of them, the
// hill, has a painted map beside it, `hill-paint.png`, and `assets/heights.json` says which surface each of its
// colours is and which texture each surface is drawn with. Its kinds are every tier's, `uhd.sim.ts`'s.
import type { Scene } from '#engine/engine.ts'
import file from './heights.scene.json' with { type: 'json' }

export { sim } from './uhd.sim.ts'

export const scene = file as Scene
