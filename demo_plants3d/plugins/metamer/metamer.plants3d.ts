// The metamer plugin's form for plants3d, `metamers`: a plant built of metamers, as botany describes a plant. A
// metamer is a node, the internode under it, the leaf (or leaves) at the node on its petiole, and the bud in the
// leaf's axil. An axis (a stem) is a column of them, put out one after another at its tip; its leaves turn round it
// node by node by its phyllotaxis. A bud may open into an axis of the next order, or carry a spike; an axis that has
// put out all its nodes may end by forking into axes of the next order; a cut takes off the nodes past it and wakes the
// buds just under it.
//
// A scene that names `metamer` in `world.plants3d.mods.forms` has it, and `metamer` in `world.shipped.plugins`.
//
// An entry of the form `metamers` gives, beside `pictures`, `phases` and `grows` (`plants3d.sim.ts`):
//   pipe   metres: a stem's radius at a point is `pipe` times the square root of the leaves it carries above that
//          point, every leaf of its own and of every axis growing from it (the pipe model), so an old stem thickens as
//          the plant grows over it, and a stem tapers to its tip
//   axes   the plant's axes by order, the first its main stem. An axis (`Axis`):
//     nodes        [lo, hi]: how many nodes it puts out
//     internode    [lo, hi]: each internode's length full grown, metres
//     span         the share of the plant's `grown` over which it puts out its nodes, from when it begins
//     elongate     how many nodes put out after a node for its internode to reach full length
//     least        its least radius, metres: its tip's
//     lean         [lo, hi]: radians the main stem leans off straight up (the first axis only)
//     bend         radians its way bends down over its whole length
//     wobble       radians each internode's way turns at random
//     bark         its colour, `#rrggbb`
//     cling        true: it runs on the surface the plant grows on, the row's `face` the way out of it (a climber)
//     phyllotaxis  radians each node's leaves turn round the stem from the node's below: 2.4 a spiral, π alternate
//     leaves       how many leaves at each node, spread evenly round it: 0, 1, or 2 opposite
//     leaf         the leaf at each node (`Leaf`):
//       set        the picture set its blade carries
//       in         the phases it is carried in; left out, every phase
//       petiole    [lo, hi]: its petiole's length, metres; `stalk`, its radius; `colour`, its colour
//       insert     [lo, hi]: radians the petiole leaves the stem's way at
//       size       [lo, hi]: the blade's height full grown, metres; its width is its picture's shape
//       small      the share of its size a leaf has when its node is put out
//       unfold     how many nodes put out after its own for the leaf to be full size and spread
//       flat       0 to 1: how far the spread blade turns from its petiole's way toward level
//       droop      how far the blade's tip hangs toward the ground full grown, 0 none
//       shade      [lo, hi]: the blade's picture's colour times it
//       stages     the leaf as its node is placed up the axis (heteroblasty), each `{ from, set, size }`: from the node
//                  whose share of the axis's nodes is `from`, its blade carries `set` at `size` [lo, hi]; left out, the
//                  leaf's own `set` and `size` everywhere
//       rolled     a new leaf before it opens, `{ set, size, until }`: until it is `until` of the way unfolded its card
//                  carries `set` at `size` [lo, hi], standing along its petiole as the petiole lengthens; then the
//                  blade opens over the rest of its unfolding
//     seedleaves   the first node's leaves while the plant is a seedling, a `Leaf` with `in` (two, opposite)
//     buds         what the buds in its leaves' axils become, each (`Bud`):
//       from       [lo, hi]: the nodes whose buds these are, as shares of the axis's nodes from its base
//       chance     0 to 1: how many of those buds open
//       in         the phases they are open in; left out, every phase
//       axis       the order of the axis a bud opens into, `lean` [lo, hi] radians off the stem; begun `delay` of
//                  `grown` after its node was put out
//       spike      or a spike at the node, across the stem from its leaf: `stalk` [lo, hi] metres of peduncle,
//                  `colour`, and `looks`, by phase, `{ set, size [lo, hi], hang }`, the set its card carries in that
//                  phase, its height, and how far it hangs from the peduncle's way toward the ground, 0 to 1
//     ends         when it has put out its last node it forks: `into` the order of the axes, `count` [lo, hi] of
//                  them, each `lean` [lo, hi] radians off its way, spread round it
//     cut          what a cut does: `wake` [lo, hi] of the buds just under the cut open into axes of order `into`,
//                  `lean` [lo, hi] radians off the stem; left out, it stays cut
//
// The row is plants3d's: `seed`, `phase`, `grown`, `cuts`, and `face` for a plant with an axis that clings. An axis's
// id is its place: `[0]` the main stem; `[..., i]` the axis from node i's bud; `[..., 1000 + j]` the j-th fork at its
// end; `[..., 2000 + k]` the k-th bud woken by its cut. A cut `{ stem, at, grown }` on an axis keeps the nodes up to
// `at` of its full nodes. Every roll is the plant's own, from its seed and the place it is rolled for.
import { seeded } from '#engine/engine.ts'
import * as math from '#plugins/math/math.sim.ts'
import type { Ask, Cut, Form, Laid, Stem, Vec } from '#plugins/plants3d/plants3d.stems.ts'
import { add, clamp, cross, dot, rotate, roll, scale, square, unit } from '#plugins/plants3d/plants3d.stems.ts'

type Range = [number, number]
type Leaf = {
  set: string; in?: string[]; petiole: Range; stalk: number; colour: string; insert: Range; size: Range; small: number
  unfold: number; flat: number; droop: number; shade: Range
  stages?: { from: number; set: string; size: Range }[]; rolled?: { set: string; size: Range; until: number }
}
type Bud = {
  from: Range; chance: number; in?: string[]; axis?: number; lean?: Range; delay?: number
  spike?: { stalk: Range; colour: string; looks: Record<string, { set: string; size: Range; hang: number }> }
}
type Axis = {
  nodes: Range; internode: Range; span: number; elongate: number; least: number; lean?: Range; bend: number; wobble: number
  bark: string; cling?: boolean; phyllotaxis: number; leaves: number; leaf?: Leaf; seedleaves?: Leaf; buds?: Bud[]
  ends?: { into: number; count: Range; lean: Range }; cut?: { wake: Range; into: number; lean: Range }
}
type Entry = { pipe: number; axes: Axis[] }

const UP: Vec = [0, 1, 0]
const DOWN: Vec = [0, -1, 0]
const hash = (...n: number[]) => n.reduce((h, v) => Math.imul(h ^ (v | 0), 0x01000193) >>> 0, 0x811c9dc5)
const nameHash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5)
const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])
const had = (x: { in?: string[] }, phase: string) => !x.in || x.in.includes(phase)
// `v` made to lie along the surface whose way out is `face`
const along = (v: Vec, face: Vec): Vec => {
  const a = add(v, face, -dot(v, face))
  return math.hypot(...a) > 1e-6 ? unit(a) : square(face)
}

function lay(name: string, entry: Entry, plant: Record<string, any>, _ways: unknown, ask: Ask) {
  const stems: Stem[] = []
  const cards: Laid[] = []
  const grown = Math.max(0, plant.grown)
  const phase: string = plant.phase
  const cuts: Cut[] = plant.cuts ?? []
  const seed = hash(plant.seed, nameHash(name))
  const face: Vec | undefined = Array.isArray(plant.face) ? unit(plant.face as Vec) : undefined
  const root: Vec = [plant.pos[0], ask.ground(plant.pos[0], plant.pos[2]), plant.pos[2]]

  // An axis of order `order`, its id `id`, from `base` along `start`, begun at `born`. Lays its stem, its leaves,
  // spikes and the axes growing from it, and hands back how many leaves it carries in all, for the pipe model.
  function axis(order: number, id: number[], base: Vec, start: Vec, born: number): number {
    const a = entry.axes[order]
    if (!a) throw new Error(`metamer: ${name}'s axis ${id.join('.')} is of order ${order}, which its entry's axes have not got`)
    if (a.cling && !face) throw new Error(`metamer: ${name} clings, and its row has no face, the way out of the surface it grows on`)
    const die = seeded(hash(seed, ...id, 1))
    const full = Math.round(roll(die, a.nodes))
    const lengths = Array.from({ length: full }, () => roll(die, a.internode))
    const turn0 = die() * 2 * Math.PI
    const age = ((grown - born) / a.span) * full // nodes put out, on past `full` as the axis ages
    if (age <= 0) return 0
    const cut = cuts.find(c => same(c.stem, id))
    const kept = cut ? Math.floor(cut.at * full) : full
    const n = Math.min(Math.ceil(Math.min(age, full)), kept)
    let way = a.cling ? along(start, face!) : start
    let at = base
    const points: Vec[] = [at]
    const carried: number[] = [] // the leaves carried at each node, its own and its axes'
    let length = 0
    for (let i = 0; i < n; i++) {
      const own = seeded(hash(seed, ...id, i, 3))
      const grow = clamp((age - i) / a.elongate, 0, 1)
      way = rotate(way, rotate(square(way), way, own() * 2 * Math.PI), own() * a.wobble)
      const sag = cross(way, DOWN)
      if (math.hypot(...sag) > 1e-6) way = rotate(way, unit(sag), a.bend / full)
      if (a.cling) way = along(way, face!)
      at = add(at, way, lengths[i] * grow)
      length += lengths[i] * grow
      points.push(at)
      const unfold = (l: Leaf) => clamp((age - i) / l.unfold, 0, 1)
      let here = 0
      const round = turn0 + i * a.phyllotaxis
      const share = full > 1 ? i / (full - 1) : 1
      if (a.leaf && had(a.leaf, phase)) for (let k = 0; k < a.leaves; k++) here += leaf(a.leaf, at, way, round + (k * 2 * Math.PI) / a.leaves, unfold(a.leaf), share, own)
      if (i === 0 && order === 0 && a.seedleaves && had(a.seedleaves, phase)) for (const k of [0.5, 1.5]) here += leaf(a.seedleaves, at, way, round + k * Math.PI, 1, share, own)
      for (const [b, bud] of (a.buds ?? []).entries()) {
        const bd = seeded(hash(seed, ...id, i, 7, b))
        if (share < bud.from[0] || share > bud.from[1] || bd() >= bud.chance || !had(bud, phase)) continue
        if (bud.spike) spike(bud.spike, at, way, round + Math.PI, bd)
        if (bud.axis !== undefined) {
          const lean = roll(bd, bud.lean!)
          here += axis(bud.axis, [...id, i], at, rotate(way, unit(rotate(square(way), way, round)), lean), born + ((i + 1) / full) * a.span + (bud.delay ?? 0))
        }
      }
      carried.push(here)
    }
    // the forks at its end, once it has put out its last node
    if (a.ends && !cut && age >= full) {
      const fd = seeded(hash(seed, ...id, 11))
      const count = Math.round(roll(fd, a.ends.count))
      const spin = fd() * 2 * Math.PI
      for (let j = 0; j < count; j++) {
        const lean = roll(fd, a.ends.lean)
        const out = rotate(square(way), way, spin + (j * 2 * Math.PI) / count)
        carried[carried.length - 1] += axis(a.ends.into, [...id, 1000 + j], at, rotate(way, unit(cross(way, out)), lean), born + a.span)
      }
    }
    // the buds a cut wakes, just under it
    if (cut && a.cut && grown >= cut.grown && n > 0) {
      const wd = seeded(hash(seed, ...id, 13))
      const wake = Math.min(n, Math.round(roll(wd, a.cut.wake)))
      for (let k = 0; k < wake; k++) {
        const node = n - 1 - k
        const out = rotate(square(way), way, turn0 + node * a.phyllotaxis)
        carried[node] += axis(a.cut.into, [...id, 2000 + k], points[node + 1], rotate(way, unit(cross(way, out)), roll(wd, a.cut.lean)), cut.grown)
      }
    }
    // the pipe model: each point as thick as the leaves above it ask
    const above = carried.map((_, j) => carried.slice(j).reduce((s, v) => s + v, 0))
    const radius = points.map((_, j) => Math.max(a.least, entry.pipe * Math.sqrt(above[Math.min(j, above.length - 1)] ?? 0)))
    stems.push({ id, level: order, points, radius, bark: a.bark, length, full: lengths.reduce((s, v) => s + v, 0) })
    return carried.reduce((s, v) => s + v, 0)
  }

  // A leaf at `node` on a stem going `stem`, at `round` radians round it, `u` of the way unfolded, its node `share` of
  // the way up its axis: its petiole as a stalk, its blade as a card at the petiole's end, or its rolled leaf before it
  // opens. Hands back the leaf's weight for the pipe model, `u`.
  function leaf(l: Leaf, node: Vec, stem: Vec, round: number, u: number, share: number, own: () => number): number {
    const out = rotate(square(stem), stem, round)
    const stage = l.stages ? [...l.stages].reverse().find(s => share >= s.from) ?? l.stages[0] : { set: l.set, size: l.size }
    const insert = roll(own, l.insert), reach = roll(own, l.petiole), size = roll(own, stage.size), pick = own(), shade = roll(own, l.shade)
    const furled = l.rolled ? roll(own, l.rolled.size) : 0
    if (l.rolled && u < l.rolled.until) {
      // still rolled: the spike stands along its petiole, the petiole lengthening under it
      const petiole = unit(rotate(stem, unit(cross(stem, out)), insert * u))
      const end = add(node, petiole, reach * (u / l.rolled.until))
      if (reach > 0) stems.push({ id: [], level: -1, points: [node, end], radius: [l.stalk, l.stalk * 0.7], bark: l.colour, length: reach * (u / l.rolled.until), full: reach })
      const height = furled * (0.4 + (0.6 * u) / l.rolled.until)
      const which = Math.floor(pick * ask.pictures(l.rolled.set))
      cards.push({ at: end, up: petiole, side: square(petiole), width: height * ask.aspect(l.rolled.set, which), height, set: l.rolled.set, which, shade })
      return u
    }
    if (l.rolled) u = (u - l.rolled.until) / (1 - l.rolled.until)
    let petiole = unit(rotate(stem, unit(cross(stem, out)), insert * Math.max(u, l.rolled ? 1 : 0)))
    let up: Vec
    let side: Vec
    if (face && entry.axes.some(a => a.cling)) {
      // a climber's leaf: its petiole off the surface, its blade lying on it, facing out
      petiole = unit(add(along(petiole, face), face, 0.5))
      up = along(petiole, face)
      side = cross(up, face)
    } else {
      const level = math.hypot(...add(petiole, UP, -dot(petiole, UP))) > 1e-6 ? unit(add(petiole, UP, -dot(petiole, UP))) : out
      up = unit(add(add(scale(petiole, 1 - l.flat * u), level, l.flat * u), DOWN, l.droop * u))
      const s = cross(up, UP)
      side = math.hypot(...s) > 1e-6 ? unit(s) : square(up)
    }
    const stretched = l.rolled ? 1 : u
    const end = add(node, petiole, reach * stretched)
    if (reach > 0) stems.push({ id: [], level: -1, points: [node, end], radius: [l.stalk, l.stalk * 0.7], bark: l.colour, length: reach * stretched, full: reach })
    const height = size * (l.small + (1 - l.small) * u)
    const which = Math.floor(pick * ask.pictures(stage.set))
    cards.push({ at: end, up, side, width: height * ask.aspect(stage.set, which), height, set: stage.set, which, shade })
    return u
  }

  // A spike at `node` on a stem going `stem`, at `round` radians round it: its peduncle, then its card as the phase has it.
  function spike(s: NonNullable<Bud['spike']>, node: Vec, stem: Vec, round: number, own: () => number) {
    const look = s.looks[phase]
    const out = rotate(square(stem), stem, round)
    const reach = roll(own, s.stalk), size = look ? roll(own, look.size) : 0, pick = own()
    const way = unit(add(stem, out, 1))
    const end = add(node, way, reach)
    stems.push({ id: [], level: -1, points: [node, end], radius: [0.0025, 0.002], bark: s.colour, length: reach, full: reach })
    if (!look) return
    const up = unit(add(scale(way, 1 - look.hang), DOWN, look.hang))
    const side = math.hypot(...cross(up, UP)) > 1e-6 ? unit(cross(up, UP)) : square(up)
    const which = Math.floor(pick * ask.pictures(look.set))
    const card: Laid = { at: end, up, side, width: size * ask.aspect(look.set, which), height: size, set: look.set, which, shade: 1 }
    cards.push(card, { ...card, side: unit(cross(up, side)) })
  }

  const a0 = entry.axes[0]
  const d0 = seeded(hash(seed, 0))
  const start = a0.cling ? UP : rotate(UP, rotate([1, 0, 0], UP, d0() * 2 * Math.PI), roll(d0, a0.lean ?? [0, 0]))
  axis(0, [0], root, start, 0)
  return { stems, cards }
}

export const forms = (): Record<string, Form> => ({ metamers: { lay } })
