// A rope bridge: on its first step it hangs a plank for every 0.9 metres between its `from` and its `to`, each hinged to the next, with a post sunk in the ground at each end that never moves. The
// planks, the posts and the hinges are physics2d's (`world.physics2d.kinds` and `joints`), and after that the bridge does nothing.
import type { Kind } from '#engine/engine.ts'
import * as math from '#plugins/math/math.sim.ts'

const LONG = 0.9 // a plank's, as `plank` says

export const bridge: Kind = {
  tick(me, _dt, w) {
    if (me.data.hung) return
    me.data.hung = true
    const { from, to } = me.data, n = Math.round(math.hypot(to[0] - from[0], to[1] - from[1]) / LONG), at = (k: number) => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]
    const planks = Array.from({ length: n }, (_, i) => w.spawn('plank', { pos: at((i + 0.5) / n).map((v, k) => (k ? v + 0.12 : v)) }))
    const [a, b] = [[from, -0.15], [to, 0.15]].map(([[x, y], off]: any) => w.spawn('post', { pos: [x + off, y + 0.85] }))
    w.spawn('hinge', { a: a.id, b: planks[0].id, localFrameA: { pos: [0.15, -0.73], rot: [1, 0] } })
    planks.slice(1).forEach((p, i) => w.spawn('hinge', { a: planks[i].id, b: p.id }))
    w.spawn('hinge', { a: planks[n - 1].id, b: b.id, localFrameB: { pos: [-0.15, -0.73], rot: [1, 0] } })
  },
}
