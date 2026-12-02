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
//   replant              every plant back to its `planted` age, untended, with no shape met and nothing given
//   hold(tool)           the hand holds the definition's `tools` at `tool`: the row's `tool`
//   use(row, id, x, y, z)   a click, with `row` and `id` the plant and module of the handle the mouse holds (−1
//                        with none) and [x, y, z] where the mouse meets the floor, left out where it meets none. A hand holding something lets go of
//                        it where it stands. Else a tool that lifts (`{ lift: <kind> }`) holds `row`, a row of that
//                        kind. Else a tool that puts a shape in (`{ put: <kind> }`) stands a row of that
//                        shapes3d kind at [x, y, z] and holds it. Else the tool's job (`{ job, keep }`) is given the
//                        plant at the module; one the plant cannot take there is refused. A card whose picture set the
//                        definition's `harvest` names, given the job, is one more on the row's `harvest`: a ripe
//                        strawberry plucked is picked. A tool that keeps what it cuts makes it a plant of its own, a
//                        cutting (plants3d's `taken`), where the plant stood, tipped `lay` degrees over toward where
//                        the eye looks, and the hand holds it: the row's `holding` is its row
//   carry(x, y, z)       the plant, cutting or shape held stands at [x, y, z]; a plant is moved with its past
//                        (plants3d's `moved`). Every plant rooted within `rooted` metres of a shape carried, as one in
//                        a pot is, is carried with it, with its past
// Every shape the hand puts in or carries is written on every plant (plants3d's `stood`), so a plant grows among it
// from the age it was put there and not before.
// A seat's message arrives from outside the program, so each act refuses arguments of the wrong kind.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { behaviors, solids } from '#plugins/shapes3d/shapes3d.plants3d.ts'
import { grow, layout, moved, refusal, stood, tend } from '#plugins/plants3d/plants3d.sim.ts'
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
    use(me, w, _seat, row: number, id: number, x?: number, y?: number, z?: number) {
      if (!finite(row, id)) return
      const tool: { job?: string; keep?: boolean; put?: string; lift?: string } = def(w, me.kind).tools[me.data.tool]
      if (me.data.holding !== 0) me.data.holding = 0
      else if (tool.put !== undefined) { if (finite(x, y, z)) put(me, w, tool.put, [x!, y!, z!]) }
      else if (tool.lift !== undefined) { if (w.all(tool.lift).some(r => r.id === row)) me.data.holding = row }
      else tendAt(me, w, tool.job!, tool.keep!, row, id)
    },
    carry(me, w, _seat, x: number, y: number, z: number) {
      if (!finite(x, y, z) || me.data.holding === 0) return
      const held = w.get(me.data.holding)
      if (held.kind === 'plant') { moved(held, w, [x, y, z]); return }
      const was = solidOf(w, held.id), from: number[] = held.data.pos
      // every plant rooted on it goes with it, and with its past, before it is moved
      const near = behaviors()[was.word].near, rooted: number = def(w, me.kind).rooted
      for (const p of w.all('plant')) if (near(was.shape, p.data.pos).gap < rooted) moved(p, w, [p.data.pos[0] + x - from[0], p.data.pos[1] + y - from[1], p.data.pos[2] + z - from[2]])
      held.data.pos = [x, y, z]
      for (const p of w.all('plant')) stood(p, held.id, was, solidOf(w, held.id))
    },
    replant(_me, w) {
      for (const p of w.all('plant')) {
        p.data.age = p.data.planted
        p.data.tends = []
        p.data.met = []
        p.data.got = []
      }
    },
  },
}

// A shape of the truth as plants3d's `stood` keeps it.
function solidOf(w: W, id: number) {
  const s = solids(w).find(s => s.id === id)!
  return { word: s.word, shape: s.shape }
}

function tendAt(me: Row, w: W, job: string, keep: boolean, row: number, id: number) {
  const k = def(w, me.kind)
  const plant = w.all('plant').find(r => r.id === row)
  if (!plant || refusal(w, plant, job, id)) return
  const card = layout(w, plant).cards.find(c => c.id === id)
  const was = structuredClone(plant.data)
  tend(plant, w, job, id)
  if (card && k.harvest.includes(card.set)) me.data.harvest += 1
  if (!keep) return
  // tipped `lay` degrees about the level line square to where the eye looks
  const half = (k.lay * Math.PI) / 360, yaw = me.data.look.yaw
  const cutting = w.spawn('plant', {
    plant: was.plant, pos: [...was.pos], rot: [Math.cos(yaw) * Math.sin(half), 0, -Math.sin(yaw) * Math.sin(half), Math.cos(half)],
    age: was.age, planted: was.age, tends: [], met: [], got: [], taken: { from: was, job, id },
  })
  me.data.holding = cutting.id
}

function put(me: Row, w: W, kind: string, pos: number[]) {
  const shape = w.spawn(kind, { pos })
  me.data.holding = shape.id
  for (const p of w.all('plant')) stood(p, shape.id, null, solidOf(w, shape.id))
}
