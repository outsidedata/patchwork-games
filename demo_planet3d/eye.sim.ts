// The eye: a place in the air the seat looks from, for going anywhere on the planet and off it. Its definition (`assets/demo_planet3d.json`):
//   speed, share   m/s it goes, and the share of its height over the ground it goes besides, a second
//   turn           rad/s it turns the look
//   least, most    how near the ground and how far off it may be, m
//   climb          seconds in which it climbs to 2.7 times its height
//   level          m over the ground up to which the look stays level as it climbs by itself; from there it tilts down, to straight down where the
//                  whole planet is in view
// `pitch` goes ahead and back, `yaw` turns, `roll` slides, `throttle` climbs and sinks. `go` climbs by itself to space, or back down from it,
// and pressed again on the way it stops. `stand(lat, lon, up)` puts it there.
import type { Act, Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { ballOf, placeAt } from '#plugins/planet3d/planet3d.sim.ts'
import { holderOf } from '#plugins/player/player.sim.ts'
import { heightAt } from '#plugins/terrain3d/terrain3d.sim.ts'

const input = (field: string): Act => (me, _w, _seat, v: unknown) => {
  if (typeof v === 'number' && Math.abs(v) <= 1) me.data[field] = v
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export const eye: Kind = {
  tick(me, dt, w) {
    const d = me.data, k = def(w, me.kind), pilot = holderOf(w, me)
    if (!pilot) return
    const [x, y, z] = d.pos as number[], ground = heightAt(w, x, z), up = Math.max(k.least, y - ground)
    const yaw = pilot.data.look.yaw, far = (k.speed + up * k.share) * dt, ahead = -d.pitch * far, aside = d.roll * far
    const nx = x + ahead * math.sin(yaw) - aside * math.cos(yaw), nz = z + ahead * math.cos(yaw) + aside * math.sin(yaw)
    const climbs = clamp(d.climbing + d.throttling, -1, 1), high = clamp(up * math.exp((climbs * dt) / k.climb), k.least, k.most)
    // from high up the ground going by under it does not lift it
    const keep = Math.min(1, high / 200), over = heightAt(w, nx, nz)
    d.pos = [nx, Math.max(over + k.least, (ground * keep + over * (1 - keep)) + high), nz]
    if (d.yaw) w.call(pilot, 'look', -1, -d.yaw * k.turn * dt, 0)
    if (!d.climbing) return
    const t = clamp(math.log(high / k.level) / math.log((ballOf(w).radius * 0.7) / k.level), 0, 1)
    w.call(pilot, 'tilt', -1, 1.5 * t * t * (3 - 2 * t))
    if (high >= k.most || high <= k.least) d.climbing = 0
  },
  acts: {
    pitch: input('pitch'), yaw: input('yaw'), roll: input('roll'), throttle: input('throttling'),
    go(me, w) {
      const [x, y, z] = me.data.pos, k = def(w, me.kind)
      me.data.climbing = me.data.climbing ? 0 : y - heightAt(w, x, z) > math.pow(k.least * k.most, 0.5) ? -1 : 1
    },
    stand(me, w, _seat, lat: number, lon: number, up: number) {
      const [x, z] = placeAt(w, lat, lon)
      me.data.pos = [x, heightAt(w, x, z) + up, z]
      me.data.climbing = 0
    },
  },
  open: [],
}
