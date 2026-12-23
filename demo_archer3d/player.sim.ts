// The row one seat possesses, and the archer it plays: an X Bot (`as: "xbot"`) moved by kinematics3d, played and drawn
// by motion3d with the Pro Longbow Pack's clips (`assets/xbot.motion3d.json`), and shooting the bow its `bow` names by
// archer3d (`assets/archery.json`). Every seat is sent every `player` row. Its own fields, beside those plugins':
// `stick` [x, z], the keys' way, right and forward; `fast`, the run key held; `look` `{ yaw, pitch, dist, side }`,
// chasecamera3d's orbit about it, `lift` metres over its feet; `aim`, the way the camera looks, which motion3d points the bow along while it is drawn; and
// `stood`, once it stands on its slot's start.
//
// `before` stands it once on the ground at its slot's `start`, facing the start's `yaw`, its look along it, and takes its
// bow out. While it moves or draws it faces the way the camera looks, so it strafes and the pack's
// clip for the way it goes is the one played; standing, it turns only once the look is further round than its rig's
// `aim.across`. Then its body is moved and played (motion3d's `drive`), and its bow run a step (archer3d's `run`).
//
// The acts are the page's keys: `stick(x, y)` (y down, as a stick reads), `fast(v)` and `draw(v)` (1 held, 0 let go), `dodge`, held in motion3d's input buffer, `stow` (the bow away, or out),
// `look(dyaw, dpitch)` and `zoom(by)`, the wheel's pixels. A seat's message arrives from outside the program, so each
// refuses arguments of the wrong kind and writes nothing.
import type { Kind, Row, W } from '#engine/engine.ts'
import * as archer3d from '#plugins/archer3d/archer3d.sim.ts'
import { nearest, relative } from '#plugins/kinematics3d/kinematics3d.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { playKind, rigOf } from '#plugins/motion3d/motion3d.play.ts'
import { drive, queue } from '#plugins/motion3d/motion3d.sim.ts'

const wrap = (a: number) => a - 2 * Math.PI * Math.ceil((a - Math.PI) / (2 * Math.PI))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const way = (v: unknown) => typeof v === 'number' && Math.abs(v) <= 1
const held = (v: unknown) => v === 0 || v === 1

function turned(me: Row, w: W, dyaw: number, dpitch: number) {
  const c = def(w, me.kind).camera, l = me.data.look
  me.data.look = { ...l, yaw: wrap(l.yaw + dyaw), pitch: clamp(l.pitch + dpitch, c.minPitch, c.maxPitch) }
}

export const player: Kind = {
  before(me, _dt, w) {
    const d = me.data
    if (d.stood) return
    const { pos: [x, z], yaw } = w.find('start', s => s.data.slot === d.seat).data
    d.pos = nearest(w, { triangles: {} }, [x, 0, z], me)
    d.yaw = yaw
    d.look = { ...d.look, yaw }
    d.stood = true
    archer3d.stow(me, w)
  },
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) return
    d.want = relative(d.stick, d.look.yaw)
    const limits = rigOf(w, playKind(me)).aim!
    const across = wrap(d.look.yaw - d.yaw)
    const drawing = d.bow.state === 'draw' || d.bow.state === 'drawn'
    const moving = d.stick[0] !== 0 || d.stick[1] !== 0
    d.face = drawing || moving ? d.look.yaw : Math.abs(across) > limits.across ? wrap(d.look.yaw - Math.sign(across) * limits.across) : d.yaw
    const up = clamp(0 - d.look.pitch, 0 - limits.down, limits.up)
    d.aim = [math.sin(d.look.yaw) * math.cos(up), math.sin(up), math.cos(d.look.yaw) * math.cos(up)]
    drive(me, w, dt, d.stick)
    archer3d.run(me, w, dt)
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) {
      if (way(x) && way(y)) me.data.stick = [x, 0 - (y as number)]
    },
    fast(me, _w, _seat, v: unknown) {
      if (held(v)) me.data.fast = v === 1
    },
    draw(me, _w, _seat, v: unknown) {
      if (held(v)) archer3d.pull(me, v === 1)
    },
    dodge(me, w) {
      if (me.data.stood) queue(me, w, 'dodge')
    },
    stow(me, w) {
      if (me.data.stood) archer3d.stow(me, w)
    },
    look(me, w, _seat, dyaw: unknown, dpitch: unknown) {
      if (finite(dyaw, dpitch)) turned(me, w, dyaw as number, dpitch as number)
    },
    zoom(me, w, _seat, by: unknown) {
      if (!finite(by)) return
      const c = def(w, me.kind).camera, l = me.data.look
      me.data.look = { ...l, dist: clamp(l.dist * math.exp((by as number) * c.zoom), c.minDist, c.maxDist) }
    },
  },
}
