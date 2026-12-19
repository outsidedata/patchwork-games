// The row one seat possesses, and the eye that seat flies over the arena: a point the camera sits on
// (chasecamera3d, `dist` metres behind it), turned by the mouse and flown by the keys. `addons/player`
// spawns it and writes the slot it gave the connection into `seat`, and every seat is sent it. Every
// number is the player's definition in `assets/demo_box3d.json`, and the blast's in its own.
//
// The row: `seat`, and `stood`, whether it stands yet. Its own:
//   pos       [x, y, z], the eye, in metres.
//   look      `{ yaw, pitch, dist }`: chasecamera3d's orbit; the eye looks along yaw and down by pitch.
//   lift      0: the camera's pivot is the eye itself.
//   stick     [x, z], the keys' way, right and forward; `up` and `down`, the climb keys held; `fast`,
//             the boost key held.
//   pace      the fly speed's multiplier, which the wheel moves, from `pace.min` to `pace.max`.
//
// `before` stands it once on the scene's `start` actor for its slot, at the start's `pos`, looking
// along its `yaw` and down by its `pitch`. Each step after, it flies `speed`·pace metres a second
// along the way it looks, forward and back, and across it, level, right and left, and `climb`·pace
// straight up or down; all of it `boost` times faster while `fast` is held. It never comes nearer
// than `clear` metres to the arena's floor, y = 0, nor goes higher than `ceiling`.
//
// The acts are the page's keys: `stick(x, y)` (y down, as a stick reads), `up`, `down` and `fast` (1
// held, 0 let go), `pace(d)` the wheel, `look(dyaw, dpitch)`, and two that act on the world:
//   fire    a `shot` from the eye: spawned `fire.muzzle` metres out along the way the eye looks, moving
//           that way at `fire.speed` m/s.
//   blast   an explosion where the eye looks: the first thing a ray from the eye meets within the
//           blast's `reach` metres (box3d's `castRayClosest`), or the point `reach` out when it meets
//           nothing. The scene's `box3d` row is asked to `explode` there with the blast's `radius`,
//           `falloff` and `impulse` (per area), and a `blast` row is spawned there to be seen.
// A seat's message arrives from outside the program, so each act refuses arguments of the wrong kind
// and writes nothing.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { castRayClosest, massOf } from '#plugins/box3d/box3d.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

const wrap = (a: number) => a - 2 * Math.PI * Math.ceil((a - Math.PI) / (2 * Math.PI))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const held = (v: unknown) => v === 0 || v === 1
const way = (v: unknown) => typeof v === 'number' && Math.abs(v) <= 1

// The way the eye looks, a unit vector: along yaw, down by pitch.
function forwardOf(d: any): [number, number, number] {
  const { yaw, pitch } = d.look
  const cp = math.cos(pitch)
  return [math.sin(yaw) * cp, -math.sin(pitch), math.cos(yaw) * cp]
}

// On foot, where the definition has `walk`: the stick moves the eye level along the way it faces at
// `walk.speed` (`boost` times faster while `fast` is held), at `walk.eye` metres over the floor, kept
// inside `walk.bounds` [minX, minZ, maxX, maxZ].
function walk(me: Row, w: W, dt: number) {
  const d = me.data
  const k = def(w, me.kind)
  const g = k.walk
  const run = g.speed * (d.fast ? k.boost : 1)
  const [sx, sz] = d.stick
  const fx = math.sin(d.look.yaw), fz = math.cos(d.look.yaw)
  const x = d.pos[0] + (fx * sz - fz * sx) * run * dt
  const z = d.pos[2] + (fz * sz + fx * sx) * run * dt
  d.pos = [clamp(x, g.bounds[0], g.bounds[2]), g.eye, clamp(z, g.bounds[1], g.bounds[3])]
}

// The gravity gun's ray: the first body of a kind the definition's `gun.kinds` names within `reach`
// metres along the way the eye looks, with the row and the point it meets, or nothing.
function aimed(me: Row, w: W, reach: number) {
  const d = me.data
  const g = def(w, me.kind).gun
  const f = forwardOf(d)
  const hit = castRayClosest(w, [d.pos[0], d.pos[1], d.pos[2]], [f[0] * reach, f[1] * reach, f[2] * reach])
  if (!hit) return undefined
  const row = rowOf(w, hit.id)
  if (!row || !g.kinds.includes(row.kind)) return undefined
  return { row, point: hit.point, f }
}
const rowOf = (w: W, id: number): Row | undefined => { try { return w.get(id) } catch { return undefined } }

// The body the gun holds, while it is still a body.
function holding(me: Row, w: W): Row | undefined {
  const id = me.data.holding
  if (id === undefined || id < 0) return undefined
  const row = rowOf(w, id)
  return row && def(w, me.kind).gun.kinds.includes(row.kind) ? row : undefined
}

// Lets go of the held body: it falls again, keeping the speed it has, plus `vel` when given.
function release(me: Row, w: W, vel?: number[]) {
  const row = holding(me, w)
  me.data.holding = -1
  if (!row) return
  row.data.gravityScale = 1
  if (vel) row.data.vel = vel
}

// What the gun shows, `gun.flash` seconds long: 'grab', 'drop', 'punt', 'launch', 'refused', 'dry'.
function flash(me: Row, what: string) { me.data.flash = { what, age: 0 } }

// Each step the gun holds a body: it is pulled to the hold point, `hold.dist` metres out along the
// way the eye looks, at a speed `hold.pull` times the distance a second, no faster than
// `hold.most`; its spin is let down by `hold.calm` of itself each step; it does not fall. A body
// that is held further than `hold.drop` metres from the point (jammed behind a wall) is let go.
function carry(me: Row, w: W, dt: number) {
  const d = me.data
  const g = def(w, me.kind).gun
  if (d.flash) d.flash.age += dt
  const row = holding(me, w)
  if (!row) { d.holding = -1; d.aim = !!aimed(me, w, g.reach); return }
  d.aim = false
  const f = forwardOf(d), h = g.hold
  const to = [d.pos[0] + f[0] * h.dist - row.data.pos[0], d.pos[1] + f[1] * h.dist - row.data.pos[1], d.pos[2] + f[2] * h.dist - row.data.pos[2]]
  const far = Math.hypot(to[0], to[1], to[2])
  if (far > h.drop) { release(me, w); flash(me, 'drop'); return }
  const speed = Math.min(far * h.pull, h.most)
  const k = far > 1e-6 ? speed / far : 0
  row.data.vel = [to[0] * k, to[1] * k, to[2] * k]
  row.data.spin = row.data.spin.map((s: number) => s * (1 - h.calm))
  row.data.gravityScale = 0
}

function fly(me: Row, w: W, dt: number) {
  const d = me.data
  const k = def(w, me.kind)
  const forward = forwardOf(d)
  const right = [-math.cos(d.look.yaw), 0, math.sin(d.look.yaw)]
  const boost = d.fast ? k.boost : 1
  const run = k.speed * d.pace * boost, rise = k.climb * d.pace * boost * ((d.up ? 1 : 0) - (d.down ? 1 : 0))
  const [sx, sz] = d.stick
  const x = d.pos[0] + (forward[0] * sz + right[0] * sx) * run * dt
  const z = d.pos[2] + (forward[2] * sz + right[2] * sx) * run * dt
  const y = d.pos[1] + (forward[1] * sz * run + rise) * dt
  d.pos = [x, clamp(y, k.clear, k.ceiling), z]
}

export const player: Kind = {
  before(me, _dt, w) {
    const d = me.data
    if (d.stood) return
    const start = w.find('start', s => s.data.slot === d.seat).data
    d.pos = [...start.pos]
    d.look = { ...d.look, yaw: start.yaw, pitch: start.pitch }
    d.stood = true
  },
  tick(me, dt, w) {
    if (!me.data.stood) return
    const k = def(w, me.kind)
    if (k.walk) walk(me, w, dt)
    else fly(me, w, dt)
    if (k.gun) carry(me, w, dt)
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) {
      if (way(x) && way(y)) me.data.stick = [x, 0 - (y as number)]
    },
    up(me, _w, _seat, v: unknown) { if (held(v)) me.data.up = !!v },
    down(me, _w, _seat, v: unknown) { if (held(v)) me.data.down = !!v },
    fast(me, _w, _seat, v: unknown) { if (held(v)) me.data.fast = !!v },
    pace(me, w, _seat, by: unknown) {
      if (!finite(by)) return
      const p = def(w, me.kind).pace
      me.data.pace = clamp(me.data.pace * math.exp(-(by as number) * p.step), p.min, p.max)
    },
    look(me, w, _seat, dyaw: unknown, dpitch: unknown) {
      if (!finite(dyaw, dpitch)) return
      const c = def(w, me.kind).camera
      const l = me.data.look
      me.data.look = { ...l, yaw: wrap(l.yaw + (dyaw as number)), pitch: clamp(l.pitch + (dpitch as number), c.minPitch, c.maxPitch) }
    },
    fire(me, w) {
      const d = me.data
      if (!d.stood) return
      const { speed, muzzle } = def(w, me.kind).fire
      const f = forwardOf(d)
      w.spawn('shot', {
        pos: [d.pos[0] + f[0] * muzzle, d.pos[1] + f[1] * muzzle, d.pos[2] + f[2] * muzzle],
        vel: [f[0] * speed, f[1] * speed, f[2] * speed],
      })
    },
    // The gravity gun's grab: lets go of what it holds, or takes hold of the body it is aimed at
    // within `gun.reach` metres, unless that body weighs more than `gun.lift` kilograms.
    grab(me, w) {
      const g = def(w, me.kind).gun
      if (!me.data.stood || !g) return
      if (holding(me, w)) { release(me, w); flash(me, 'drop'); return }
      const at = aimed(me, w, g.reach)
      if (!at) { flash(me, 'dry'); return }
      if (massOf(w, at.row).mass > g.lift) { flash(me, 'refused'); return }
      me.data.holding = at.row.id
      flash(me, 'grab')
    },
    // The gravity gun's punt: throws what it holds at `gun.launch` m/s along the way the eye looks,
    // or shoves the body it is aimed at within `punt.reach` metres with `punt.impulse` along it, at
    // the point the aim meets it.
    punt(me, w) {
      const g = def(w, me.kind).gun
      if (!me.data.stood || !g) return
      const f = forwardOf(me.data)
      if (holding(me, w)) {
        release(me, w, [f[0] * g.launch, f[1] * g.launch, f[2] * g.launch])
        flash(me, 'launch')
        return
      }
      const at = aimed(me, w, g.punt.reach)
      if (!at) { flash(me, 'dry'); return }
      const i = g.punt.impulse
      at.row.data.pushes = [...(at.row.data.pushes ?? []), { impulse: [f[0] * i, f[1] * i, f[2] * i], point: at.point }]
      flash(me, 'punt')
    },
    // Takes the seat to the scene the definition's `go` names.
    go(me, w, seat) {
      const to = def(w, me.kind).go
      if (typeof to === 'string') w.call(w.find('scenemanager'), 'go', seat, to)
    },
    blast(me, w, seat) {
      const d = me.data
      if (!d.stood) return
      const b = def(w, 'blast')
      const f = forwardOf(d)
      const hit = castRayClosest(w, [d.pos[0], d.pos[1], d.pos[2]], [f[0] * b.reach, f[1] * b.reach, f[2] * b.reach])
      const at = hit ? hit.point : [d.pos[0] + f[0] * b.reach, d.pos[1] + f[1] * b.reach, d.pos[2] + f[2] * b.reach]
      w.call(w.find('box3d'), 'explode', seat, at[0], at[1], at[2], b.radius, b.falloff, b.impulse)
      w.spawn('blast', { pos: [at[0], at[1], at[2]] })
    },
  },
}
