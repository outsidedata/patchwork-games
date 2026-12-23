// The row one seat possesses, and the caster it plays: an X Bot (`as: "xbot"`) moved by kinematics3d, played and drawn by
// motion3d with the Pro Magic Pack's clips (`assets/xbot.motion3d.json`), and casting the spells of `assets/spells.json` by
// spell3d. Every seat is sent every `player` row. Its own fields, beside those plugins': `stick` [x, z], the keys' way, right
// and forward; `fast`, the run key held; `look` `{ yaw, pitch, dist, side }`, chasecamera3d's orbit about it, `lift` metres
// over its feet; `waiting`, the spell pressed and not yet cast, `{ name, age }`, or null; `worn`, the spells on it
// (`plugins/yard`); and `stood`, once it stands on its slot's start.
//
// `before` stands it once on the ground at its slot's `start`, facing the start's `yaw`, its look along it, and takes its wand
// out. While it moves or casts it faces the way the camera looks, so it strafes and a spell leaves the way it is aimed;
// standing, it turns only once the look is further round than its rig's `aim.across`. A spell pressed while the body will not
// play it waits: for as long as another is being cast, and then for the definition's `hold` seconds.
//
// The acts are the page's keys: `stick(x, y)` (y down, as a stick reads), `fast(v)` (1 held, 0 let go), `cast(name)`, one of
// the definition's `keys.spells`, `jump` and `roll`, held in motion3d's input buffer, `look(dyaw, dpitch)` and `zoom(by)`, the
// wheel's pixels. A seat's message arrives from outside the program, so each refuses arguments of the wrong kind and writes
// nothing. `given` is spell3d's, called on whoever a spell for them reaches, and refuses a seat.
import type { Kind } from '#engine/engine.ts'
import { nearest, relative } from '#plugins/kinematics3d/kinematics3d.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { playKind, rigOf } from '#plugins/motion3d/motion3d.play.ts'
import { drive, press, queue } from '#plugins/motion3d/motion3d.sim.ts'
import * as spell3d from '#plugins/spell3d/spell3d.sim.ts'
import { wear, wearing } from './plugins/yard/yard.sim.ts'

const wrap = (a: number) => a - 2 * Math.PI * Math.ceil((a - Math.PI) / (2 * Math.PI))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const way = (v: unknown) => typeof v === 'number' && Math.abs(v) <= 1

export const player: Kind = {
  before(me, _dt, w) {
    const d = me.data
    if (d.stood) return
    const { pos: [x, z], yaw } = w.find('start', s => s.data.slot === d.seat).data
    d.pos = nearest(w, { triangles: {} }, [x, 0, z], me)
    d.yaw = yaw
    d.look = { ...d.look, yaw }
    d.stood = true
    press(me, w, 'draw', [0, 0])
  },
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) return
    if (d.waiting) {
      if (spell3d.cast(me, w, d.waiting.name)) d.waiting = null
      else if (d.spell.name === null) {
        const age = d.waiting.age + dt
        d.waiting = age > def(w, me.kind).hold ? null : { ...d.waiting, age }
      }
    }
    d.want = relative(d.stick, d.look.yaw)
    const { across } = rigOf(w, playKind(me)).aim!, off = wrap(d.look.yaw - d.yaw)
    const turning = d.spell.name !== null || d.stick[0] !== 0 || d.stick[1] !== 0
    d.face = turning ? d.look.yaw : Math.abs(off) > across ? wrap(d.look.yaw - Math.sign(off) * across) : d.yaw
    drive(me, w, dt, d.stick)
    spell3d.run(me, w, dt)
    wearing(me, dt)
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) {
      if (way(x) && way(y)) me.data.stick = [x, 0 - (y as number)]
    },
    fast(me, _w, _seat, v: unknown) {
      if (v === 0 || v === 1) me.data.fast = v === 1
    },
    cast(me, w, _seat, name: unknown) {
      if (me.data.stood && typeof name === 'string' && Object.hasOwn(def(w, me.kind).keys.spells, name)) me.data.waiting = { name, age: 0 }
    },
    jump(me, w) {
      if (me.data.stood) queue(me, w, 'jump')
    },
    roll(me, w) {
      if (me.data.stood) queue(me, w, 'use')
    },
    given(me, w, seat, struck: any) {
      if (seat < 0) wear(me, w, struck.spell)
    },
    look(me, w, _seat, dyaw: unknown, dpitch: unknown) {
      if (!finite(dyaw, dpitch)) return
      const c = def(w, me.kind).camera, l = me.data.look
      me.data.look = { ...l, yaw: wrap(l.yaw + (dyaw as number)), pitch: clamp(l.pitch + (dpitch as number), c.minPitch, c.maxPitch) }
    },
    zoom(me, w, _seat, by: unknown) {
      if (!finite(by)) return
      const c = def(w, me.kind).camera, l = me.data.look
      me.data.look = { ...l, dist: clamp(l.dist * math.exp((by as number) * c.zoom), c.minDist, c.maxDist) }
    },
  },
}
