// The seat's hero: on foot and in the water motion2d moves it, over terrain2d's land, along the jetty and the decks of what floats, and through ocean2d's sea. `use` beside the speedboat
// takes its wheel: then `helm` is the boat's id, the hero sits at it and its keys drive the boat; `use` again leaves it, standing on the deck. `stick` is the way its keys
// point in the world, and `keys` as they are pressed, x to the right and y down. `next` is the scene its `go` goes to.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'

const boatOf = (me: Row, w: W): Row | undefined => w.all('speedboat').find(b => b.id === me.data.helm)
// The seat of a boat in the world, and the height of its deck there.
function seatOf(w: W, { kind, data: { pos, rot: [c, s], tilt, facing } }: Row): number[] {
  const mode = modeOf(w.world), seat = def(w, kind).seat[mode]
  if (mode === 'side') {
    const x = seat[0] * (facing === 0.5 ? -1 : 1), y = seat[1]
    return [pos[0] + x * c - y * s, pos[1] + x * s + y * c]
  }
  const [f, r, h] = seat
  return [pos[0] + f * c - r * s, pos[1] + f * s + r * c, pos[2] + h + tilt[0] * f + tilt[1] * r]
}

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) Object.assign(d, { pos: w.find('start', s => s.data.slot === d.seat).data.pos, stood: true })
    const boat = boatOf(me, w)
    if (!boat) { drive(me, w, dt, d.stick, d.run ? ['fast'] : []); return }
    const [x, y] = d.keys, flat = modeOf(w.world) === 'side'
    w.call(boat, 'drive', d.seat, flat ? x : -y, flat ? 0 : x)
  },
  // once the boat has moved, the one at its wheel is where its seat is
  after(me, dt, w) {
    const d = me.data, boat = boatOf(me, w)
    if (!boat) return
    const { clip, frames, ms } = def(w, boat.kind), [sheet] = Object.keys(w.world.motion2d.kinds.player.sheets), [c, s] = boat.data.rot
    d.sat = ((d.sat ?? 0) + (dt * 1000) / ms) % 1
    Object.assign(d, {
      pos: seatOf(w, boat), vel: d.pos.map(() => 0), on: boat.id, grounded: true, play: null, queued: [], sheet, clip, frame: Math.floor(d.sat * frames),
      facing: modeOf(w.world) === 'side' ? boat.data.facing : ((-math.atan2(s, c) / (2 * Math.PI)) % 1 + 1) % 1,
    })
  },
  acts: {
    move(me, _w, _seat, x: unknown, y: unknown, kx: unknown, ky: unknown) {
      if (![x, y, kx, ky].every(v => typeof v === 'number' && Number.isFinite(v))) return
      const held = (a: number, b: number) => { const l = Math.max(1, math.hypot(a, b)); return [a / l, b / l] }
      me.data.stick = held(x as number, y as number)
      me.data.keys = [Math.max(-1, Math.min(1, kx as number)), Math.max(-1, Math.min(1, ky as number))]
    },
    run(me, _w, _seat, on: unknown) { me.data.run = on === true || on === 1 },
    jump(me, w) { if (me.data.helm === null) queue(me, w, 'jump') },
    use(me, w, seat) {
      const d = me.data, boat = boatOf(me, w)
      if (boat) {
        w.call(boat, 'leave', seat)
        d.helm = null
        return
      }
      const { reach } = def(w, me.kind), near = w.all('speedboat').find(b => b.data.by === null && math.hypot(...seatOf(w, b).slice(0, 2).map((v, i) => v - d.pos[i])) < reach + (d.on === b.id ? 2 : 0))
      if (!near) return
      w.call(near, 'board', seat, me.id)
      d.helm = near.id
    },
    storm(me, w, seat) { const sea = w.find('ocean2d'); w.call(sea, 'raise', seat, sea.data.to > 1 ? 1 : def(w, me.kind).storm) },
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.next) },
  },
}
