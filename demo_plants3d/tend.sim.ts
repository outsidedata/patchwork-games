// The tend scene: a young grapevine on the trellis, still growing, a strawberry with ripe berries, a strawberry in a pot
// with its runners hanging over the rim, and a sunflower in bloom, tended by hand (player.sim.ts): the mouse points at
// a part, the number keys choose the tool, a click uses it. Its kinds are main's.
import type { Scene } from '#engine/engine.ts'
import file from './tend.scene.json' with { type: 'json' }

export { sim } from './main.sim.ts'

export const scene = file as Scene
