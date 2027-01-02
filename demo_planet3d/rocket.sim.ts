// The rocket: a rocket3d rocket the seat's `player` holds, over terrain3d's land, its weight falling away as it climbs off the planet
// (planet3d's `weightAt`). `stand(lat, lon, up, heading)` stands it on the ground there, full and unlit; `go` lights it. The rest of its acts are
// its stick.
import type { Act, Kind } from '#engine/engine.ts'
import { placeAt, weightAt } from '#plugins/planet3d/planet3d.sim.ts'
import { launch, ready, step, type Flying, type Rockets } from '#plugins/rocket3d/rocket3d.sim.ts'
import { heightAt } from '#plugins/terrain3d/terrain3d.sim.ts'

const input = (field: string): Act => (me, _w, _seat, v: unknown) => {
  if (typeof v === 'number' && Math.abs(v) <= 1) me.data[field] = v
}

export const rocket: Kind = {
  tick(me, dt, w) {
    const R = w.world.rocket3d as Rockets, p = me.data as Flying
    step(p, { ...R, gravity: R.gravity * weightAt(w, p.pos[1]) }, dt, (x, z) => heightAt(w, x, z))
  },
  acts: {
    pitch: input('pitch'), yaw: input('yaw'), roll: input('roll'), throttle: input('throttling'),
    go(me) {
      launch(me.data as Flying)
    },
    stand(me, w, _seat, lat: number, lon: number, _up: number, heading: number) {
      ready(me.data as Flying, w.world.rocket3d as Rockets, me.data.type, placeAt(w, lat, lon), heading, (x, z) => heightAt(w, x, z))
    },
  },
  open: [],
}
