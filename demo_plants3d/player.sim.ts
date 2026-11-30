// The row one seat possesses: the eye that circles the plant, which the camera sits on (chasecamera3d), and the hand
// that tends it. `before` stands it once on its slot's `start`: looking at the start's `pos`, round it at the start's
// `yaw`, `pitch` and `dist`.
//
// Its acts are the page's keys and mouse:
//   look(dyaw, dpitch)   turns the orbit, its pitch held within the definition's `pitch`
//   zoom(d)              moves the eye in or out by `d` times `zoom`, within `near` and `far` metres
//   grow(held)           1 while the grow key is held, 0 let go; while held every plant is `growing` days older a second
//   prune                spur pruning, as a grower prunes a vine in winter: every stem but the trunk that has more
//                        than two internodes is cut back above its second, so two buds are left on it; a plant that is
//                        only its trunk has its trunk cut so
//   replant              every plant back to its `planted` age, uncut
// A seat's message arrives from outside the program, so each act refuses arguments of the wrong kind.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { grow, layout, prune } from '#plugins/plants3d/plants3d.sim.ts'
import type { Str } from '#plugins/plants3d/plants3d.rules.ts'

const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))

// Each axis of the plant, from the root's first, as the ids of its internodes in order.
function axes(str: Str): number[][] {
  const all: number[][] = [[]]
  const open: number[][] = [all[0]]
  for (const m of str) {
    if (m.s === '[') { const a: number[] = []; all.push(a); open.push(a) }
    else if (m.s === ']') open.pop()
    else if (m.s === 'I') open[open.length - 1].push(m.id)
  }
  return all.filter(a => a.length)
}

export const player: Kind = {
  before(me, _dt, w) {
    if (me.data.stood) return
    const s = w.find('start', r => r.data.slot === me.data.seat)
    me.data.pos = [...s.data.pos]
    me.data.look = { yaw: s.data.yaw, pitch: s.data.pitch, dist: s.data.dist }
    me.data.stood = true
  },
  tick(me, dt, w) {
    if (!me.data.growing) return
    const k = def(w, me.kind)
    for (const p of w.all('plant')) grow(p, w, k.growing * dt)
  },
  acts: {
    look(me, w, _seat, dyaw: number, dpitch: number) {
      if (!finite(dyaw, dpitch)) return
      const k = def(w, me.kind)
      me.data.look.yaw += dyaw
      me.data.look.pitch = Math.min(k.pitch[1], Math.max(k.pitch[0], me.data.look.pitch + dpitch))
    },
    zoom(me, w, _seat, d: number) {
      if (!finite(d)) return
      const k = def(w, me.kind)
      me.data.look.dist = Math.min(k.far, Math.max(k.near, me.data.look.dist * (1 + d * k.zoom)))
    },
    grow(me, _w, _seat, held: number) {
      if (held !== 0 && held !== 1) return
      me.data.growing = held === 1
    },
    prune(_me, w) {
      for (const p of w.all('plant')) {
        // one cut at a time, looking at the plant again after each: a cut takes away the stems that grew past it
        for (;;) {
          const all = axes(layout(w, p).str)
          const long = (all.length > 1 ? all.slice(1) : all).find(a => a.length > 2)
          if (!long) break
          prune(p, w, long[1])
        }
      }
    },
    replant(_me, w) {
      for (const p of w.all('plant')) {
        p.data.age = p.data.planted
        p.data.cuts = []
      }
    },
  },
}
