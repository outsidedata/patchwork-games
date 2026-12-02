// The needs scene: the test plants (plain, hungry, extremes, wet, dry, fussy, pod, bead), none of them a real plant,
// each made to show one way the conditions a game gives a plant shape it (README, The needs scene). Its kinds are
// main's.
import type { Scene } from '#engine/engine.ts'
import file from './needs.scene.json' with { type: 'json' }

export { sim } from './main.sim.ts'

export const scene = file as Scene
