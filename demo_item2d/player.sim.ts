// The seat's worker, moved by motion2d. `hand` picks up the nearest thing lying loose that its sheet can hold, stooping for it,
// the thing in its hand from the moment its clip reaches the ground; with nothing near, it puts down what it took up last.
// `turn` turns the nearest item round by one of the ways it is drawn.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { itemOf, put, take } from '#plugins/item2d/item2d.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'

// The nearest row lying loose within `reach` whose item passes.
function nearest(w: W, pos: number[], reach: number, which: (item: string) => boolean): Row | undefined {
  const far = (r: Row) => math.hypot(r.data.pos[0] - pos[0], r.data.pos[1] - pos[1])
  return Object.entries(w.world.item2d.kinds as Record<string, { item: string }>).filter(([, k]) => which(k.item)).flatMap(([kind]) => w.all(kind))
    .filter(r => far(r) < reach).sort((a, b) => far(a) - far(b))[0]
}

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data, { put: ahead } = def(w, me.kind)
    if (!d.stood) Object.assign(d, { pos: w.find('start', s => s.data.slot === d.seat).data.pos, stood: true })
    const stooped = d.play?.motion === 'stoop'
    drive(me, w, dt, stooped ? [0, 0] : d.stick, d.run ? ['fast'] : [])
    if (!d.markers.includes('reach')) return
    if (d.taking) {
      const row = Object.keys(w.world.item2d.kinds).flatMap(k => w.all(k)).find(r => r.id === d.taking)
      if (row) take(me, w, row)
      d.taking = 0
    } else if (d.holding.length) {
      const item = d.holding[d.holding.length - 1], a = d.facing * 2 * Math.PI
      put(me, w, item, item, { pos: [d.pos[0] + math.cos(a) * ahead, d.pos[1] - math.sin(a) * ahead, d.pos[2]], facing: d.facing })
    }
  },
  acts: {
    move(me, _w, _seat, x: unknown, y: unknown) {
      if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
      const l = Math.max(1, math.hypot(x, y))
      me.data.stick = [x / l, y / l]
    },
    run(me, _w, _seat, on: unknown) { me.data.run = on === true || on === 1 },
    hand(me, w) {
      const d = me.data, row = nearest(w, d.pos, def(w, me.kind).reach, item => itemOf(w.world, item).held?.[d.sheet] !== undefined)
      if (!row && !d.holding.length) return
      d.taking = row?.id ?? 0
      queue(me, w, 'pickup')
    },
    turn(me, w) {
      const row = nearest(w, me.data.pos, def(w, me.kind).turns, () => true)
      if (row) row.data.facing = (row.data.facing + 0.125) % 1
    },
  },
}
