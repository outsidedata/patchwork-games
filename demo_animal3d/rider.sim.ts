// The seat's alligator in the movement scene: its `player` row, a walker body on terrain3d's ground
// (`world.walker.kinds.player`, `world.walker.mods`), drawn by anim on the alligator's rig and item
// (`world.anim.kinds.player`), which plays idle standing and the gait verbs (walk, trot, sprint) as gears by speed.
// Its numbers are the player's definition in `assets/rider.json`. Its fields, beside walker's and anim's:
//   look    `{ yaw, pitch, dist }`, chasecamera3d's orbit about it, `lift` metres over its feet.
//   stick   [x, z], the keys' way, right and forward, turned by the camera's yaw.
//   fast    whether the fast key is held.
//   stood   whether `before` has stood it on its start.
// Each step it goes the way the stick points at the pace of the definition's `gaits.go` clip (`gaits.fast` while
// `fast`), the metres that clip carries it over its length (animal3d's `paceOf`), so its feet keep to the ground,
// is laid along the land by the definition's `tilt` (animal3d's `lie`) and is animated.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { groundOf, relative, walk } from '#plugins/walker/walker.sim.ts'
import { animate } from '#plugins/anim/anim.sim.ts'
import { lie } from '#plugins/animal3d/animal3d.sim.ts'
import { paceOf } from '#plugins/animal3d/animal3d.npc3d.ts'

const wrap = (a: number) => math.atan2(math.sin(a), math.cos(a))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const way = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1

export const rider: Kind = {
  before(me, _dt, w) {
    const d = me.data
    if (d.stood) return
    const start = w.find('start', s => s.data.slot === d.seat).data
    d.pos = [...start.pos]
    d.yaw = start.yaw
    d.look = { ...d.look, yaw: start.yaw }
    d.stood = true
  },
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) return
    const k = def(w, me.kind)
    const [x, z] = relative(d.stick, d.look.yaw)
    const pace = paceOf(me, w, d.fast ? k.gaits.fast : k.gaits.go)
    d.want = [x * pace, z * pace]
    d.face = null
    walk(me, w, dt, groundOf(w))
    lie(me, w, dt, k.tilt)
    animate(me, w, dt)
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) {
      if (way(x) && way(y)) me.data.stick = [x, 0 - (y as number)]
    },
    look(me, w, _seat, dyaw: unknown, dpitch: unknown) {
      if (!finite(dyaw, dpitch)) return
      const c = def(w, me.kind).camera
      const l = me.data.look
      me.data.look = { ...l, yaw: wrap(l.yaw + (dyaw as number)), pitch: clamp(l.pitch + (dpitch as number), c.minPitch, c.maxPitch) }
    },
    zoom(me, w, _seat, by: unknown) {
      if (!finite(by)) return
      const c = def(w, me.kind).camera
      const l = me.data.look
      me.data.look = { ...l, dist: clamp(l.dist * math.exp((by as number) * c.zoom), c.minDist, c.maxDist) }
    },
    fast(me, _w, _seat, v: unknown) {
      if (v === 0 || v === 1) me.data.fast = v === 1
    },
  },
}
