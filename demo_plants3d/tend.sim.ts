// The tend scene: a young grapevine on the trellis, still growing, a strawberry with ripe berries and a sunflower in bloom,
// tended by hand: the mouse points at a part, 1 2 3 4 choose cut, pluck, pinch or take a cutting, a click gives the order (player.sim.ts,
// tend). Its kinds are main's.
import type { Scene } from '#engine/engine.ts'
import file from './tend.scene.json' with { type: 'json' }

export { sim } from './main.sim.ts'

export const scene = file as Scene
