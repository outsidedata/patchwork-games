// The row one seat possesses, and the body it runs about the tavern as: a walker (`plugins/walker`, its
// numbers `world.walker.kinds.player`) on the fortress's shapes, shapes3d's ground at its own feet
// (`plugins/shapes3d`), so it stands on the floor it is on and walks under the one over it, and round the
// trees and boulders lod3d stands on the fields in a scene that has them (`world.lod3d`, main's; `plugins/lod3d`'s
// `solids`, its rows that give `solid`); drawn by anim
// (`world.anim.kinds.player`), which plays its rig's idle, walk, run and jump by how it moves.
// `addons/player` spawns it and writes its slot into `seat`; every seat is sent it. Its numbers are the
// player's definition in `assets/demo_world3d.json`. Its own fields, beside walker's and anim's:
//   look    `{ yaw, pitch, dist }`, chasecamera3d's orbit about it, `lift` metres over its feet: the
//           camera looks along yaw and down by pitch, from dist metres back.
//   stick   [x, z], the keys' way, right and forward.
//   slow    whether the walk key is held.
//   stood   whether `before` has stood it on its start.
// `before` stands it once: in a scene with a world3d place, on world3d's `playerStart`, the place of the nav graph the
// place's overrides file marked `world3d_playerStart`; else on its slot's `start`, on the place whose data says
// `start` in the nav3d graph the start's `graph` names (`root`), else at the start's `pos`. It faces the start's
// `yaw`, and the camera is behind it. Each step it walks the definition's `run` metres a second (`walk` while `slow`) the way the
// stick points from the camera's yaw, jumps on the jump key, and is animated.
//
// It is closeup3d's seat (`plugins/closeup3d`): each step closeup3d's `step` runs on it, then the lock pick's `step`, and while it is `busy`, from
// using a person until the camera has eased back, it stands still and its camera does not turn or zoom. `use` uses
// the person in reach first (closeup3d's `use`), and the door it is offered only when there is none. The tavern's talk
// acts `choose` and `back` (`plugins/tavern/tavern.closeup3d.ts`) are its own, and the vault's keypad's `key`, `clear`, `enter` and `back`
// (`plugins/keypad/keypad.closeup3d.ts`): `back` runs the tavern's, the keypad's, then the lock pick's,
// whose `pick` is its own too (`plugins/lockpick/lockpick.closeup3d.ts`), each doing nothing outside its own use. `use` uses world3d's thing only in a scene with a world3d place. Its `purse` is `{ coins, items }`, which the tavern's `buy` spends.
// The acts are the page's keys: `stick(x, y)` (y down, as a stick reads), `look(dyaw, dpitch)` within
// the camera's `minPitch` and `maxPitch`, `zoom(d)` the wheel, the camera's distance times e to the
// d·`zoom`, within `minDist` and `maxDist`, `slow(held)`, 1 held and 0 let go, `jump`, `use`, which uses the thing of
// the place it is offered as it stands and faces (world3d's `interact`: a door opens or shuts), and `torch`, which puts the
// torch away or takes it out: the row's `rig`, anim's stance, flipped between the definition's `carry.out` (the
// stance the torch is held in) and `carry.away`, so a scene starts it out or away by its prefab's `rig`, and the
// body, its torch and the torch's fire and light follow it (`player.client.ts`). A seat's message
// arrives from outside the program, so each act refuses arguments of the wrong kind and writes nothing.
import type { Kind, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { ground } from '#plugins/shapes3d/shapes3d.walker.ts'
import { solids as trees } from '#plugins/lod3d/lod3d.walker.ts'
import { numbers, relative, walk } from '#plugins/walker/walker.sim.ts'
import { animate } from '#plugins/anim/anim.sim.ts'
import { graph } from '#plugins/nav3d/nav3d.sim.ts'
import { interact, playerStart } from '#plugins/world3d/world3d.sim.ts'
import * as closeup3d from '#plugins/closeup3d/closeup3d.sim.ts'
import { acts as talk } from './plugins/tavern/tavern.closeup3d.ts'
import { acts as pad } from './plugins/keypad/keypad.closeup3d.ts'
import { acts as lock, step as picking } from './plugins/lockpick/lockpick.closeup3d.ts'

const wrap = (a: number) => math.atan2(math.sin(a), math.cos(a))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const way = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1

// The graph's start: its place whose data says `start`, as the scene's metadata marks it (pro-ng's town_nav carries
// a place's `data` onto it).
export const root = (w: W, name: string) => {
  const p = graph(w, name).places.find(p => p.data?.start === true)
  if (!p) throw new Error(`the graph ${name} has no place whose data says start`)
  return p
}

export const player: Kind = {
  before(me, _dt, w) {
    const d = me.data
    if (d.stood) return
    const start = w.find('start', s => s.data.slot === d.seat).data
    // a scene with a world3d place stands it on world3d's `playerStart`
    d.pos = w.world.world3d?.place !== undefined ? playerStart(w).at : start.graph ? [...root(w, start.graph).point.at] : [...start.pos]
    d.yaw = start.yaw
    d.look = { ...d.look, yaw: start.yaw }
    d.stood = true
  },
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) return
    const k = def(w, me.kind)
    const [x, z] = relative(d.stick, d.look.yaw)
    const pace = closeup3d.busy(me) ? 0 : d.slow ? k.walk : k.run
    d.want = [x * pace, z * pace]
    d.face = null
    const on = ground(w, d.pos[1], numbers(me, w))
    walk(me, w, dt, w.world.lod3d ? { ...on, solids: (x, z, r) => [...on.solids(x, z, r), ...trees(w, x, z, r)] } : on)
    animate(me, w, dt)
    closeup3d.step(me, w, dt)
    picking(me, w, dt)
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) {
      if (way(x) && way(y)) me.data.stick = [x, 0 - (y as number)]
    },
    look(me, w, _seat, dyaw: unknown, dpitch: unknown) {
      if (!finite(dyaw, dpitch) || closeup3d.busy(me)) return
      const c = def(w, me.kind).camera
      const l = me.data.look
      me.data.look = { ...l, yaw: wrap(l.yaw + (dyaw as number)), pitch: clamp(l.pitch + (dpitch as number), c.minPitch, c.maxPitch) }
    },
    zoom(me, w, _seat, by: unknown) {
      if (!finite(by) || closeup3d.busy(me)) return
      const c = def(w, me.kind).camera
      const l = me.data.look
      me.data.look = { ...l, dist: clamp(l.dist * math.exp((by as number) * c.zoom), c.minDist, c.maxDist) }
    },
    slow(me, _w, _seat, v: unknown) {
      if (v === 0 || v === 1) me.data.slow = v === 1
    },
    jump(me) {
      me.data.jump = true
    },
    torch(me, w) {
      const c = def(w, me.kind).carry
      me.data.rig = me.data.rig === c.out ? c.away : c.out
    },
    use(me, w) {
      if (!closeup3d.use(me, w) && w.world.world3d) interact(w, me)
    },
    ...talk,
    key: pad.key,
    clear: pad.clear,
    enter: pad.enter,
    pick: lock.pick,
    back(me, w) {
      talk.back(me, w)
      pad.back(me, w)
      lock.back(me, w)
    },
  },
}
