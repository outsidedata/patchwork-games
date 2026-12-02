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
//   replant              every plant back to its `planted` age, untended
//   hold(tool)           the hand holds the definition's `tools` at `tool`: the row's `tool`
//   tend(row, id)        gives the plant `row` the order of the tool held (`{ order, keep }`), at its module `id`
//                        (the handle the page's mouse holds, plants3d's `parts`); one the plant cannot take there, or
//                        one given while the hand holds a cutting, is refused. A card whose picture set the
//                        definition's `harvest` names, given the order, is one more on the row's `harvest`: a ripe
//                        strawberry plucked is picked. A tool that keeps what it cuts makes it a plant of its own, a
//                        cutting (plants3d's `taken`), where the plant stood, tipped `lay` degrees over toward where
//                        the eye looks, and the hand holds it: the row's `holding` is its row
//   carry(x, y, z)       the cutting held stands at [x, y, z]
//   place                the hand lets go of the cutting where it stands
// A seat's message arrives from outside the program, so each act refuses arguments of the wrong kind.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { grow, layout, refusal, tend } from '#plugins/plants3d/plants3d.sim.ts'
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
          tend(p, w, 'cut', long[1])
        }
      }
    },
    hold(me, w, _seat, tool: number) {
      if (!finite(tool) || def(w, me.kind).tools[tool] === undefined) return
      me.data.tool = tool
    },
    tend(me, w, _seat, row: number, id: number) {
      if (!finite(row, id) || me.data.holding !== 0) return
      const k = def(w, me.kind)
      const { order, keep }: { order: string; keep: boolean } = k.tools[me.data.tool]
      const plant = w.all('plant').find(r => r.id === row)
      if (!plant || refusal(w, plant, order, id)) return
      const card = layout(w, plant).cards.find(c => c.id === id)
      const was = structuredClone(plant.data)
      tend(plant, w, order, id)
      if (card && k.harvest.includes(card.set)) me.data.harvest += 1
      if (!keep) return
      // tipped `lay` degrees about the level line square to where the eye looks
      const half = (k.lay * Math.PI) / 360, yaw = me.data.look.yaw
      const cutting = w.spawn('plant', {
        plant: was.plant, pos: [...was.pos], rot: [Math.cos(yaw) * Math.sin(half), 0, -Math.sin(yaw) * Math.sin(half), Math.cos(half)],
        age: was.age, planted: was.age, tends: [], taken: { from: was, order, id },
      })
      me.data.holding = cutting.id
    },
    carry(me, w, _seat, x: number, y: number, z: number) {
      if (!finite(x, y, z) || me.data.holding === 0) return
      w.get(me.data.holding).data.pos = [x, y, z]
    },
    place(me) {
      me.data.holding = 0
    },
    replant(_me, w) {
      for (const p of w.all('plant')) {
        p.data.age = p.data.planted
        p.data.tends = []
      }
    },
  },
}
