// The points the scene's place marks, as its solver set them: every place of the place's nav file (world3d's
// `entry(world, 'nav')`, the place's ways written by pro-ng's town_nav from the solver's run), each by its whole name
// (`plant 4`, `product 12`, `checkout`), its point in the game's space [x, y, z], y up, and its data as the solver
// wrote it. Its word is its name's first word, which the definitions' `acts` say what E does at.
//   points(w)                 every point of the place, read once a scene
//   point(w, name)            the point of that whole name; one the place has not got throws, naming it
//   nearest(w, at, words, reach)   the nearest point of one of `words` within `reach` metres of `at` over the
//                             ground, or undefined
import type { W } from '#engine/engine.ts'
import { json } from '#plugins/loader/loader.sim.ts'
import { entry } from '#plugins/world3d/world3d.sim.ts'

export type Point = { name: string; word: string; at: number[]; data: Record<string, any> }
type NavPlace = { point: { at: number[] }; data?: Record<string, any> }

const read = new WeakMap<object, Point[]>()

// A place's whole name: the last of its nav3d tags, as town_nav writes them.
const nameOf = (p: NavPlace): string | undefined => {
  const tags: string[] | undefined = p.data?.nav3d?.tags
  return tags?.[tags.length - 1]
}

export function points(w: W): Point[] {
  const nav: { places: NavPlace[] } = json(w, entry(w.world, 'nav'))
  let got = read.get(nav)
  if (got) return got
  got = []
  for (const p of nav.places) {
    const name = nameOf(p)
    if (name === undefined) continue
    got.push({ name, word: name.split(' ')[0], at: [...p.point.at], data: p.data ?? {} })
  }
  read.set(nav, got)
  return got
}

export function point(w: W, name: string): Point {
  const p = points(w).find(q => q.name === name)
  if (!p) throw new Error(`${entry(w.world, 'nav')} has no point ${name}`)
  return p
}

export function nearest(w: W, at: number[], words: string[], reach: number): Point | undefined {
  let best: Point | undefined, far = reach
  for (const p of points(w)) {
    if (!words.includes(p.word)) continue
    const d = Math.hypot(p.at[0] - at[0], p.at[2] - at[2])
    if (d <= far) { best = p; far = d }
  }
  return best
}
