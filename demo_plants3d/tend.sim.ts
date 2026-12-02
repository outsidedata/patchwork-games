// The tend scene: a young grapevine on the trellis, still growing, and a strawberry in summer with ripe berries, tended
// by hand: the mouse points at a part, 1 2 3 choose cut, pluck or pinch, a click gives the order (player.sim.ts,
// tend). Its kinds are main's.
import type { Scene } from '#engine/engine.ts'
import file from './tend.scene.json' with { type: 'json' }

export { sim } from './main.sim.ts'

export const scene = file as Scene
