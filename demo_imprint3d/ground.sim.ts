// The land under the cars, as box3d holds it: one `ground` actor. Each step it lists on the box3d row's
// `ground` every chunk of the land (`world.box3d.chunk`, each (count − 1)·cell metres a side, made by
// terrain3d's `ground` mod, the firm ground under the snow, sand and mud) within `around` chunks of a chunk a
// car's chassis stands in, so each car drives on the land wherever it goes and box3d holds no more of it than
// that. A chunk takes milliseconds to make, so one new chunk is listed a step, the nearest to a car first, and
// the chunk a car stands in always. Its row carries `around`.
import type { Kind } from '#engine/engine.ts'

export const ground: Kind = {
  before(me, _dt, w) {
    const { count, cell } = w.world.box3d.chunk as { count: number; cell: number }
    const span = (count - 1) * cell, n = me.data.around as number
    // each chunk wanted, and how far its middle is from the nearest car, 0 for one a car stands in
    const want = new Map<string, { at: number[]; far: number }>()
    for (const car of w.all('box3dvehicle')) {
      const chassis = w.all('car').find(c => c.id === car.data.chassis)
      if (!chassis) continue
      const x = chassis.data.pos[0] / span, z = chassis.data.pos[2] / span, ci = Math.floor(x), cj = Math.floor(z)
      for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
        const far = i === ci && j === cj ? 0 : Math.max(Math.abs(i + 0.5 - x), Math.abs(j + 0.5 - z)), had = want.get(`${i} ${j}`)
        if (!had || far < had.far) want.set(`${i} ${j}`, { at: [i, j], far })
      }
    }
    const box = w.find('box3d'), held = new Set((box.data.ground as number[][] ?? []).map(([i, j]) => `${i} ${j}`))
    const next = [...want].filter(([k]) => !held.has(k)).sort((a, b) => a[1].far - b[1].far)[0]?.[0]
    box.data.ground = [...want].filter(([k, c]) => c.far === 0 || held.has(k) || k === next).map(([, c]) => c.at)
  },
}
