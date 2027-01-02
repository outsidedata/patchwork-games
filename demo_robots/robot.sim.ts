// The rule of every robot. Its row is moved by walker, whatever it goes on, and its limbs by mech3d (`plugins/mech3d`), its machine in
// `world.mech3d.kinds`.
//
// Its definition in `assets/robots.json`, by its kind, is `{ goes, pace: [slow, fast], size, hands, tools, round }`: `goes` `walk`, `roll`,
// `hover`, `slither` or `stand`; `hands` its limbs on `grip` and `tools` those on `reach` with no hand, `[{ limb, at, by }]`, a place in its own
// frame and how far round it the tip goes; `round` the radius of the ring it goes round by itself.
//
// Its row:
//   home               where it was put: the middle of its ring.
//   driven             whether a seat drives it (`player.sim.ts`). Driven, it goes the way `stick` points, as the seat looks; by itself it
//                      goes round its ring and looks about.
//   stick, run         the way it is told to go, right and ahead, and whether it runs.
//   heading, pitch     where it looks, which a limb on `aim` points to.
//   kneeling, kneel, collapsed   what mech3d's `kneel` and `collapse` read.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { step, stateOf, machineOf } from '#plugins/mech3d/mech3d.sim.ts'
import { length, sub } from '#plugins/mech3d/mech3d.body.ts'
import { grip, holdOf, letGo, setDown, thingsOf } from '#plugins/mech3d/words/grip.ts'
import { inReach, reachTo, rootOf } from '#plugins/mech3d/words/reach.ts'
import { ground } from '#plugins/shapes3d/shapes3d.walker.ts'
import { numbers, relative, walk } from '#plugins/walker/walker.sim.ts'

const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))

// The way it goes by itself, [x, z], on round its ring.
function onward(me: Row, round: number): number[] {
  const { pos, home } = me.data, at = math.atan2(pos[0] - home[0], pos[2] - home[2]) + 0.6
  const to = [home[0] + round * math.sin(at) - pos[0], home[2] + round * math.cos(at) - pos[2]], far = math.hypot(to[0], to[1])
  return [to[0] / far, to[1] / far]
}

function go(me: Row, w: W, dt: number) {
  const d = me.data, k = def(w, me.kind), still = d.kneeling || d.kneel > 0 || d.collapsed
  const way = still ? [0, 0] : d.driven ? relative(d.stick, d.heading) : onward(me, k.round), pace = d.driven && d.run ? k.pace[1] : k.pace[0]
  if (k.goes === 'walk' || k.goes === 'hover') d.want = way.map((v: number) => v * pace)
  else {
    // on wheels, tracks or its belly it goes only the way it faces, and turns toward the way it is told
    const ahead = [math.sin(d.yaw), math.cos(d.yaw)], along = (v: number[]) => v[0] * ahead[0] + v[1] * ahead[1]
    d.want = ahead.map(v => v * Math.max(0, along(way)) * pace)
    d.face = way[0] || way[1] ? math.atan2(way[0], way[1]) : d.yaw
    if (d.grounded && !d.sliding) { const on = along([d.vel[0], d.vel[2]]); d.vel = [ahead[0] * on, d.vel[1], ahead[1] * on] }
  }
  walk(me, w, dt, ground(w, d.pos[1], numbers(me, w)))
}

export const robot: Kind = {
  before(me) { if (!me.data.home) me.data.home = [...me.data.pos] },
  tick(me, dt, w) {
    const d = me.data, k = def(w, me.kind)
    d.t += dt
    if (k.goes !== 'stand') go(me, w, dt)
    if (!d.driven) { d.heading = d.yaw + 0.7 * math.sin(d.t * 0.5 + me.id); d.pitch = 0.2 * math.sin(d.t * 0.37 + me.id * 2) }
    d.kneel = Math.min(1, Math.max(0, d.kneel + (d.kneeling ? dt : -dt) / 0.9))
    // from its second step on, its limbs' states made by mech3d in the first
    if (d.limbs[k.tools[0]?.limb]) for (const { limb, at, by } of k.tools) {
      const a = d.t * 0.9 + me.id
      reachTo(me, limb, [at[0] + by * math.cos(a), at[1] + by * 0.8 * math.sin(a), at[2] + by * 0.5 * math.sin(a * 0.7)], null, true)
    }
    step(me, w, dt)
  },
  acts: {
    drive(me, _w, _seat, on: unknown) { Object.assign(me.data, { driven: on === true, stick: [0, 0], run: false }) },
    steer(me, _w, _seat, x: unknown, y: unknown, run: unknown, heading: unknown, pitch: unknown) {
      if (finite(x, y, heading, pitch)) Object.assign(me.data, { stick: [x, y], run: run === true, heading, pitch })
    },
    kneel(me) { me.data.kneeling = !me.data.kneeling },
    collapse(me) { me.data.collapsed = !me.data.collapsed },
    // takes the nearest thing in reach with the hand nearest it, or sets down what it has
    take(me, w) {
      const { hands } = def(w, me.kind), machine = machineOf(w, me.kind), has = hands.find((h: string) => stateOf(me, h).doing === 'held')
      if (has) {
        const it = w.get(stateOf(me, has).thing)!, [x, y, z] = it.data.pos, on = ground(w, y, { step: 0, height: 0 }).height(x, z)
        if (y - on < 1.5) setDown(me, has, [x, on, z])
        else letGo(me, has)
        return
      }
      let near: { hand: string; it: Row; far: number } | undefined
      for (const hand of hands as string[]) {
        const { arm } = machine.limbs.find(l => l.name === hand)!.numbers, from = rootOf(me, machine.body, machine.limbs.find(l => l.name === arm)!)
        for (const it of thingsOf(w)) {
          const at = holdOf(w, it), far = length(sub(at, from))
          if (inReach(me, machine, arm, at) && far < (near?.far ?? Infinity)) near = { hand, it, far }
        }
      }
      if (near) grip(me, near.hand, near.it)
    },
  },
}
