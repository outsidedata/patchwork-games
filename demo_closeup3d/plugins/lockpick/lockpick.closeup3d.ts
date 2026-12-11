// The lock pick's mod for closeup3d (`plugins/closeup3d/closeup3d.sim.ts`, Words), named in
// `world.closeup3d.mods.behaviors`. A safe opened by pointing the gamepad's two sticks at two marks on two circles
// (`lockpick.plugin.ts` draws them and sends the sticks).
//   lockpick  `<kind>`: the offer's rows are every row of that kind. Used, the seat's row
//             carries `lockpick: { targets, sticks, held }`: the two marks, each a whole degree from 0 to 359 picked by
//             the truth's die as the use opens, where the left and right sticks point, in degrees, or null while a
//             stick rests inside the definition's `deadzone`, and `held`, the seconds both sticks have been on their
//             marks without a break. The use over, it is null.
// The kind's definition gives `lockpick`: `tolerance`, the degrees a stick may be off its mark, `deadzone`, the
// fraction of the way out under which a stick points nowhere, and `hold`, the seconds both must stay on their marks.
// An angle is 0 up and grows clockwise, on the circles and on the sticks.
// The acts, spread into the seat's, each doing nothing while the seat has no `lockpick`:
//   pick(lx, ly, rx, ry)  the two sticks as the gamepad reads them, each axis -1 to 1, y growing down.
// And `step(me, w, dt)`, which the seat's rule calls each step: while both sticks point within `tolerance` of their
// marks, `held` grows by the step's seconds, and once it reaches `hold` the thing's row is `open`; the moment either
// is off, `held` is 0.
//   back                  the use is over.
import type { Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { leave, type Behavior } from '#plugins/closeup3d/closeup3d.sim.ts'

export type Lockpick = { targets: [number, number]; sticks: [number | null, number | null]; held: number }

const DEG = 180 / Math.PI

// Where a stick points, in degrees from up, clockwise; null inside the dead zone.
export const angleOf = (x: number, y: number, deadzone: number): number | null =>
  math.hypot(x, y) < deadzone ? null : (math.atan2(x, -y) * DEG + 360) % 360

// How far apart two angles are, the short way round.
export const apart = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

export const behaviors = (): Record<string, Behavior> => ({
  lockpick: {
    rows: (kind: string, w: W) => w.all(kind),
    open(_row, w, _n, by) {
      by.data.lockpick = { targets: [Math.floor(w.die() * 360), Math.floor(w.die() * 360)], sticks: [null, null], held: 0 }
    },
    close(_row, _w, _n, by) {
      by.data.lockpick = null
    },
  },
})

const axis = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1

// Whether both sticks point within `tolerance` of their marks.
export const onMarks = (pick: Lockpick, tolerance: number) =>
  pick.sticks.every((s, i) => s !== null && apart(s, pick.targets[i]) <= tolerance)

export function step(me: Row, w: W, dt: number) {
  const pick = me.data.lockpick as Lockpick | null | undefined
  if (!pick || me.data.closeup3d?.open?.phase !== 'open') return
  const thing = w.get(me.data.closeup3d.open.thing)
  if (!thing || thing.data.open) return
  const { tolerance, hold } = def(w, thing.kind).lockpick
  const held = onMarks(pick, tolerance) ? pick.held + dt : 0
  if (held !== pick.held) me.data.lockpick = { ...pick, held }
  if (held >= hold) thing.data.open = true
}

export const acts = {
  pick(me: Row, w: W, _seat: unknown, lx: unknown, ly: unknown, rx: unknown, ry: unknown) {
    const pick = me.data.lockpick as Lockpick | null
    if (!pick || ![lx, ly, rx, ry].every(axis)) return
    const thing = w.get(me.data.closeup3d.open.thing)
    if (!thing || thing.data.open) return
    const { deadzone } = def(w, thing.kind).lockpick
    me.data.lockpick = { ...pick, sticks: [angleOf(lx as number, ly as number, deadzone), angleOf(rx as number, ry as number, deadzone)] }
  },
  back(me: Row, w: W) {
    if (me.data.lockpick) leave(me, w)
  },
}
