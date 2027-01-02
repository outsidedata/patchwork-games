// The plane: a flight3d plane the seat's `player` holds, over terrain3d's land. `stand(lat, lon, up, heading)` puts it in the air there, flying level
// at its definition's `speed` with its lever at `throttle`. It waits there, still, until a control is touched or `go` lets it fly, so it is not
// flown into a hill while the page loads. The rest of its acts are its stick.
import type { Act, Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { flightOf, fromHeading, groundOf, noseOf, step, type Plane } from '#plugins/flight3d/flight3d.sim.ts'
import { placeAt } from '#plugins/planet3d/planet3d.sim.ts'
import { heightAt } from '#plugins/terrain3d/terrain3d.sim.ts'

const input = (field: string): Act => (me, _w, _seat, v: unknown) => {
  if (typeof v !== 'number' || Math.abs(v) > 1) return
  me.data[field] = v
  if (v) me.data.waits = false
}

export const plane: Kind = {
  tick(me, dt, w) {
    if (!me.data.waits) step(me.data as Plane, flightOf(w), dt, groundOf(w))
  },
  acts: {
    pitch: input('pitch'), yaw: input('yaw'), roll: input('roll'), throttle: input('throttling'),
    go(me) {
      me.data.waits = false
    },
    stand(me, w, _seat, lat: number, lon: number, up: number, heading: number) {
      const [x, z] = placeAt(w, lat, lon), { speed, throttle } = def(w, me.kind)
      Object.assign(me.data, {
        pos: [x, heightAt(w, x, z) + up, z], rot: fromHeading(heading), vel: noseOf(heading).map(v => v * speed), spin: [0, 0, 0],
        aileron: 0, elevator: 0, rudder: 0, pitch: 0, roll: 0, yaw: 0, throttling: 0, throttle, crashed: false, broken: [], waits: true,
      })
    },
  },
  open: [],
}
