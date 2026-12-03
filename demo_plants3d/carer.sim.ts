// The row one seat possesses in the care scene: one plant, brought in from the conservatory, worked on. The eye circles
// the plant as the bench scenes' does (`player.sim.ts`'s `look` and `zoom`, its definition's `pitch`, `near`, `far`
// and `zoom`). Its definition is `player` in `assets/demo_plants3d.json`; its `jobs` are what the hand can do, each:
//   { name, job, needs, uses? }          plants3d's job at the part clicked (cut, pinch, pluck, tie)
//   { name, give, value, needs, uses? }  the condition `give` given the plant at `value` from its age on (water, feed)
// `needs` is the thing the bag must hold for the job to be held; `uses`, the thing one of which each use takes from it.
// Its fields: `money`, `bag`, `back` as the keeper carries them; `job`, the jobs' index the hand holds, -1 for none;
// `plantRow`, `potRow`, the plant's and its pot's rows here; `from`, the plant's row's id in the conservatory, and
// `potFrom`, its pot's there.
// Its acts:
//   arrive(things)        the trip's things: the plant and its pot stood here as they stood there, the eye on the plant
//   hold(index)           the hand holds that job; refused when the bag holds none of what it needs
//   use(row, id)          a click on the module `id` of the plant `row` (−1 with none): the held job done there, or the
//                         condition given; one the plant cannot take there, refused
//   done                  home to the conservatory with the plant as it is now, its money, bag and where it stood
// A seat's message arrives from outside the program, so each act refuses arguments of the wrong kind.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { give, refusal, tend } from '#plugins/plants3d/plants3d.sim.ts'
import { player } from './player.sim.ts'
import type { Things } from './keeper.sim.ts'

const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
type Job = { name: string; job?: string; give?: string; value?: number; needs: string; uses?: string }

// Whether the bag holds what a job needs, and one of what it uses.
export const allowed = (bag: Record<string, number>, j: Job): boolean => (bag[j.needs] ?? 0) > 0 && (!j.uses || (bag[j.uses] ?? 0) > 0)

const plantOf = (me: Row, w: W): Row | undefined => (me.data.plantRow >= 0 ? w.get(me.data.plantRow) : undefined)

export const carer: Kind = {
  before(me, _dt, w) {
    if (me.data.stood) return
    const p = plantOf(me, w)
    if (!p) return
    const k = def(w, me.kind)
    me.data.pos = [p.data.pos[0], p.data.pos[1] + k.look.lift, p.data.pos[2]]
    me.data.look = { yaw: me.data.look.yaw, pitch: k.look.pitch, dist: k.look.dist }
    me.data.stood = true
  },
  acts: {
    look: player.acts!.look,
    zoom: player.acts!.zoom,
    arrive(me, w, _seat, things: Things) {
      if (!things || typeof things !== 'object' || !finite(things.money) || !things.plant) return
      me.data.money = things.money
      me.data.bag = { ...things.bag }
      me.data.back = things.back ?? null
      me.data.from = things.plant.id
      me.data.potFrom = things.plant.data.pot
      for (const r of [...w.all('plant'), ...w.all('pot')]) w.end(r)
      const pot = things.pot ? w.spawn('pot', { ...things.pot }) : undefined
      const plant = w.spawn('plant', { ...structuredClone(things.plant.data), pot: pot ? pot.id : -1 })
      me.data.plantRow = plant.id
      me.data.potRow = pot ? pot.id : -1
      me.data.stood = false
    },
    hold(me, w, _seat, index: unknown) {
      if (!finite(index)) return
      const j: Job | undefined = def(w, me.kind).jobs[index as number]
      if (!j || !allowed(me.data.bag, j)) return
      me.data.job = index
    },
    use(me, w, _seat, row: unknown, id: unknown) {
      if (!finite(row, id)) return
      const j: Job | undefined = def(w, me.kind).jobs[me.data.job]
      const p = plantOf(me, w)
      if (!j || !p || p.id !== row || !allowed(me.data.bag, j)) return
      if (j.give !== undefined) give(p, j.give, j.value!)
      else {
        if (refusal(w, p, j.job!, id as number)) return
        tend(p, w, j.job!, id as number)
      }
      if (j.uses) me.data.bag = { ...me.data.bag, [j.uses]: me.data.bag[j.uses] - 1 }
      if (!allowed(me.data.bag, j)) me.data.job = -1
    },
    done(me, w, seat) {
      const p = plantOf(me, w)
      if (!p) return
      w.call(w.find('scenemanager'), 'go', seat, 'conservatory', { money: me.data.money, bag: { ...me.data.bag }, back: me.data.back, plant: { id: me.data.from, data: { ...structuredClone(p.data), pot: me.data.potFrom } } } as any)
    },
  },
}
