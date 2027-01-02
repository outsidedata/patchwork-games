// The row one seat possesses: the pilot, who holds the scene's craft (`world.craft`: the `rocket`, the `plane` or the `eye`) with core's
// hold functions, and the look round it. Its `pos` is the craft's each step, and chasecamera3d follows it by `lift` and `look`
// `{ yaw, pitch, dist }`. `jumps` counts the times the craft was put somewhere, which the page's camera jumps on.
//
// The first step it takes the craft and stands it on its slot's `start`. The look turns toward the way the craft goes by the craft's
// definition's `follow` of the way a second (`assets/demo_planet3d.json`), and its eye is kept over the ground.
//
// The acts are the page's keys: the craft's own (`pitch`, `yaw`, `roll`, `throttle`, `go`), passed on to it; `again`, the craft stood on its
// start; `look(dyaw, dpitch)` and `zoom(by)`; `visit(lat, lon)`, the craft stood there instead; and `tilt(pitch)`, closed, which the eye turns the look
// with as it climbs.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { holding, relay, take } from '#plugins/player/player.sim.ts'
import { heightAt } from '#plugins/terrain3d/terrain3d.sim.ts'

const OVER = 2 // metres the eye is kept over the ground
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))
const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const startOf = (me: Row, w: W) => w.find('start', s => s.data.slot === me.data.seat).data

function stand(me: Row, w: W, lat: number, lon: number) {
  const craft = holding(w, me)!, { up, heading } = startOf(me, w)
  w.call(craft, 'stand', -1, lat, lon, up, heading)
  me.data.pos = [...craft.data.pos]
  me.data.jumps++
}

const STICK = ['pitch', 'yaw', 'roll', 'throttle', 'go']
export const player: Kind = {
  before(me, _dt, w) {
    if (me.data.held) return
    take(me, w, w.find(w.world.craft))
    const s = startOf(me, w)
    stand(me, w, s.lat, s.lon)
    me.data.look = { ...me.data.look, yaw: wrap(me.data.look.yaw + Math.PI - s.heading) }
  },
  tick(me, dt, w) {
    const craft = holding(w, me)
    if (!craft) return
    const k = def(w, craft.kind), d = me.data, look = { ...d.look }, [vx, , vz] = (craft.data.vel ?? [0, 0, 0]) as number[]
    d.pos = [...craft.data.pos]
    d.lift = k.lift ?? 0
    if (k.follow && math.hypot(vx, vz) > 1) look.yaw = wrap(look.yaw + wrap(math.atan2(vx, vz) - look.yaw) * Math.min(1, k.follow * dt))
    if (look.dist > 1) {
      const c = look.dist * math.cos(look.pitch), ground = heightAt(w, d.pos[0] - c * math.sin(look.yaw), d.pos[2] - c * math.cos(look.yaw))
      look.pitch = Math.max(look.pitch, math.asin(clamp((ground + OVER - d.pos[1] - d.lift) / look.dist, -1, 1)))
    }
    d.look = look
  },
  acts: {
    ...relay({ rocket: STICK, plane: STICK, eye: STICK }),
    again(me, w) {
      const s = startOf(me, w)
      stand(me, w, s.lat, s.lon)
    },
    visit(me, w, _seat, lat: unknown, lon: unknown) {
      if (finite(lat, lon)) stand(me, w, lat as number, lon as number)
    },
    look(me, w, _seat, dyaw: unknown, dpitch: unknown) {
      if (!finite(dyaw, dpitch)) return
      const k = def(w, me.kind), l = me.data.look
      me.data.look = { ...l, yaw: wrap(l.yaw + (dyaw as number)), pitch: clamp(l.pitch + (dpitch as number), k.minPitch, k.maxPitch) }
    },
    zoom(me, w, _seat, by: unknown) {
      const craft = holding(w, me), l = me.data.look
      if (!finite(by) || !craft || l.dist < 1) return
      const k = def(w, me.kind)
      me.data.look = { ...l, dist: clamp(l.dist * math.exp((by as number) * k.zoom), def(w, craft.kind).minDist, k.maxDist) }
    },
    tilt(me, _w, _seat, pitch: number) {
      me.data.look = { ...me.data.look, pitch }
    },
  },
  open: ['pitch', 'yaw', 'roll', 'throttle', 'go', 'again', 'visit', 'look', 'zoom'],
}
