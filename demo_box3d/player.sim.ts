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
import { boundsOf, castRayClosest, castShape, massOf } from '#plugins/box3d/box3d.sim.ts'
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

// The gravity gun. Everything of it that changes is `gun` on the row:
//   mode   'idle'; 'pull', dragging body `id` in; 'hold', body `id` caught.
//   id     that body's row, -1 for none.
//   held   whether the pull button is down.
//   turn   the caught body's facing against the way the seat faces, a quaternion.
//   out    how far in front of the eye the caught body's middle floats, in metres.
//   stuck  the seconds the caught body has been kept from its place.
//   aim    what is under the reticle while idle: 'none', 'take' (it can be pulled) or 'heavy'.
//   flash  the last thing it did, `{ what, age, at }`: 'catch', 'drop', 'blast', 'launch', 'heavy' or
//          'dry', the seconds since, and the point it did it at, or null.
type Q = [number, number, number, number]
const mul = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
]
const back = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]]
const facing = (yaw: number): Q => [0, math.sin(yaw / 2), 0, math.cos(yaw / 2)]

const rowOf = (w: W, id: number): Row | undefined => { try { return w.get(id) } catch { return undefined } }

// The body the gun is pointed at within `reach` metres: the one the reticle is on, or else the first
// within `gun.wide` metres of the line that nothing the reticle is on stands in front of.
function aimed(me: Row, w: W, reach: number) {
  const g = def(w, me.kind).gun
  const pos = me.data.pos, f = forwardOf(me.data)
  const line: [number, number, number] = [f[0] * reach, f[1] * reach, f[2] * reach]
  const hit = castRayClosest(w, [pos[0], pos[1], pos[2]], line)
  const near = hit && rowOf(w, hit.id)
  if (hit && near && g.kinds.includes(near.kind)) return { row: near, point: hit.point }
  for (const h of castShape(w, [pos[0], pos[1], pos[2]], [0, 0, 0], g.wide, line)) {
    if (hit && h.fraction > hit.fraction) break
    const row = rowOf(w, h.id)
    if (row && g.kinds.includes(row.kind)) return { row, point: h.point }
  }
  return undefined
}

function flash(me: Row, what: string, at: number[] | null = null) { me.data.gun.flash = { what, age: 0, at } }

// The body the gun drags or has caught, while it is still there.
const taken = (me: Row, w: W) => me.data.gun.id < 0 ? undefined : rowOf(w, me.data.gun.id)

// Lets go of whatever the gun drags or has caught: it falls again, at the speed it has.
function letGo(me: Row, w: W) {
  const row = taken(me, w)
  if (row) row.data.gravityScale = 1
  me.data.gun.mode = 'idle'
  me.data.gun.id = -1
}

// Catches a body: it floats from now on, its facing kept against the seat's, its middle `hold.gap`
// metres and half its own size out from the eye.
function snatch(me: Row, w: W, row: Row) {
  const s = me.data.gun, g = def(w, me.kind).gun
  const b = boundsOf(w, row)
  s.mode = 'hold'
  s.id = row.id
  s.turn = mul(back(facing(me.data.look.yaw)), row.data.rot)
  s.out = g.hold.gap + Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2
  s.stuck = 0
  row.data.gravityScale = 0
  flash(me, 'catch', [...row.data.pos])
}

// One step of the gun, after the seat moved by `moved` metres.
function work(me: Row, w: W, dt: number, moved: number[]) {
  const s = me.data.gun, g = def(w, me.kind).gun
  if (s.flash) s.flash.age += dt
  if (s.mode !== 'idle' && !taken(me, w)) { s.mode = 'idle'; s.id = -1 }
  if (s.mode === 'hold') { s.aim = 'none'; carry(me, w, dt, moved); return }
  const at = aimed(me, w, g.pull.reach)
  s.aim = !at ? 'none' : massOf(w, at.row).mass > g.lift ? 'heavy' : 'take'
  if (s.mode === 'idle' && s.held && at && s.aim === 'take') { s.mode = 'pull'; s.id = at.row.id }
  if (s.mode === 'pull') drag(me, w, dt)
}

// Drags the body toward the eye, from `pull.slow` m/s at the end of the pull's reach to `pull.fast`
// beside the gun, its way turned toward the gun by `pull.grip` of the difference a second. It is
// caught `catch` metres off, and lost when the seat turns more than `pull.lose` radians away from it.
function drag(me: Row, w: W, dt: number) {
  const g = def(w, me.kind).gun, d = me.data, row = taken(me, w)!
  const to = [0, 1, 2].map(i => d.pos[i] - row.data.pos[i])
  const far = math.hypot(to[0], to[1], to[2])
  if (far <= g.catch) { snatch(me, w, row); return }
  const f = forwardOf(d)
  const off = math.acos(clamp(-(f[0] * to[0] + f[1] * to[1] + f[2] * to[2]) / far, -1, 1))
  if (off > g.pull.lose || far > g.pull.reach + g.catch) { letGo(me, w); return }
  const speed = g.pull.slow + (g.pull.fast - g.pull.slow) * clamp(1 - far / g.pull.reach, 0, 1)
  const k = Math.min(1, g.pull.grip * dt)
  row.data.gravityScale = 0
  row.data.vel = [0, 1, 2].map(i => row.data.vel[i] + (to[i] / far * speed - row.data.vel[i]) * k)
}

// Carries the caught body: moved to its place in front of the eye at `hold.rate` times the distance a
// second, no faster than `hold.most`, with the seat's own walk added, and turned back to the facing it
// was caught with, by its velocities, so it still hits what is in its way. Kept more than `hold.slack`
// metres from its place for `hold.jam` seconds, it is let go.
function carry(me: Row, w: W, dt: number, moved: number[]) {
  const d = me.data, s = d.gun, h = def(w, me.kind).gun.hold, row = taken(me, w)!
  const f = forwardOf(d)
  const to = [0, 1, 2].map(i => d.pos[i] + f[i] * s.out - row.data.pos[i])
  to[1] = Math.max(h.low + s.out - def(w, me.kind).gun.hold.gap, d.pos[1] + f[1] * s.out) - row.data.pos[1]
  const far = math.hypot(to[0], to[1], to[2])
  s.stuck = far > h.slack ? s.stuck + dt : 0
  if (s.stuck > h.jam) { flash(me, 'drop'); letGo(me, w); return }
  const k = far > 0 ? Math.min(far * h.rate, h.most) / far : 0
  row.data.vel = to.map((v, i) => v * k + moved[i] / dt)
  let q = mul(mul(facing(d.look.yaw), s.turn), back(row.data.rot))
  if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]]
  const half = math.hypot(q[0], q[1], q[2])
  const spin = half > 1e-6 ? 2 * math.atan2(half, q[3]) * h.rate / half : 0
  row.data.spin = [q[0] * spin, q[1] * spin, q[2] * spin]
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
    const was = me.data.pos
    if (k.walk) walk(me, w, dt)
    else fly(me, w, dt)
    if (k.gun) work(me, w, dt, me.data.pos.map((v: number, i: number) => v - was[i]))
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
    // The gravity gun's right button, 1 down and 0 up. Down drops the caught body, or else begins to
    // pull: `work` drags in the body aimed at for as long as it is down. Up ends a drag, and leaves a
    // caught body caught.
    pull(me, w, _seat, v: unknown) {
      const s = me.data.gun
      if (!held(v) || !me.data.stood || !def(w, me.kind).gun) return
      if (!v) {
        s.held = false
        if (s.mode === 'pull') letGo(me, w)
        return
      }
      if (s.mode === 'hold') { flash(me, 'drop'); letGo(me, w); return }
      s.held = true
      const at = aimed(me, w, def(w, me.kind).gun.pull.reach)
      if (!at) flash(me, 'dry')
      else if (massOf(w, at.row).mass > def(w, me.kind).gun.lift) flash(me, 'heavy', at.point)
    },
    // The gravity gun's left button: launches the caught body at `launch` m/s the way the eye looks, or
    // blasts the body aimed at within `blast.reach` metres with what gives it `blast.speed` m/s, and
    // never more than `blast.most` newton seconds, so a heavy one only shifts. Either ends a pull.
    launch(me, w) {
      const g = def(w, me.kind).gun, s = me.data.gun
      if (!me.data.stood || !g) return
      const f = forwardOf(me.data)
      s.held = false
      if (s.mode === 'hold') {
        const row = taken(me, w)
        letGo(me, w)
        if (row) {
          row.data.vel = f.map(v => v * g.launch)
          flash(me, 'launch', [...row.data.pos])
        }
        return
      }
      letGo(me, w)
      const at = aimed(me, w, g.blast.reach)
      if (!at) { flash(me, 'dry'); return }
      const i = Math.min(massOf(w, at.row).mass * g.blast.speed, g.blast.most)
      at.row.data.pushes = [...(at.row.data.pushes ?? []), { impulse: f.map(v => v * i), point: at.point }]
      flash(me, 'blast', at.point)
    },
    // Takes the seat to the scene the definition's `go` names.
    go(me, w, seat) {
      const to = def(w, me.kind).go
      if (typeof to !== 'string') return
      if (def(w, me.kind).gun) letGo(me, w)
      w.call(w.find('scenemanager'), 'go', seat, to)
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
