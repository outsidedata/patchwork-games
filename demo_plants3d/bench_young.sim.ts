// The bench_young scene: every plant of the sheet loaded grown from its file at one age, for benchmarking the drawing of
// plants with nothing grown (README, Benchmarking the plants). Its kinds are main's.
import type { Scene } from '#engine/engine.ts'
import file from './bench_young.scene.json' with { type: 'json' }

export { sim } from './main.sim.ts'

export const scene = file as Scene
