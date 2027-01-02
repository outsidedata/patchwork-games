// One seat's controls and camera, and what is written over the game. physics2d draws the car.
//
// The controls are the scene's actions (`world.player.actions`, which names every key of each). A trigger or a stick pushed part of the way asks for that much. A click is an explosion
// where it is. The camera (`camera` of the player's definition, one from above, one from the side, and the desert's own) never turns: it slides ahead of the car along the way it goes and pulls back as it goes
// faster, so a jump is seen before the car is at it. `up`, from the side, is how many metres over the car it looks.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Controls } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Camera = { ahead: number; most: number; zoom: [number, number]; speeds: [number, number]; follows: number; zooms: number; up?: number }
type Spring = { x: number; v: number }
let ours = false
let view: { n: number; lead: Spring[]; zoom: Spring; was: number[] } | undefined

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  view = undefined
  if (!ours) return
  const { player, render2d } = plugins
  player.control({
    press: { blast: ['blast'], reset: ['reset'], next: ['go', 'next'], camera: ['go', 'camera'] },
    hold: { brake: v => ['brake', v] },
    axis: { throttle: v => ['throttle', v], steer: v => ['steer', v] },
    analog: ['throttle', 'steer'],
    click: (x: number, y: number) => { const at = render2d.unproject(x, y) as number[]; return ['blast', at[0], at[1]] },
  } as Controls)
}

// One step of a critically damped spring toward `to` at `hz` (Game Programming Gems 4, 1.10).
function spring(s: Spring, to: number, hz: number, dt: number) {
  const k = 2 * Math.PI * hz * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k), off = s.x - to, t = s.v * dt + k * off
  s.v = (s.v - 2 * Math.PI * hz * t) * e
  s.x = to + (off + t) * e
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours) return
  const { render2d, ui, wire } = plugins, d = row.data, { places, keys } = def(wire, 'hud'), here = wire.scene.world!.here
  const { ahead, most, zoom: [slow, fast], speeds: [from, to], follows, zooms, up = 0 } = (({ camera }) => camera[here] ?? camera[render2d.mode === 'side' ? 'side' : 'above'])(def(wire, 'player')) as Camera
  const vel = (d.vel ?? [0, 0]) as number[], speed = Math.hypot(vel[0], vel[1]), far = Math.min(ahead, most / Math.max(speed, 1e-6)), zoom = slow + (fast - slow) * Math.max(0, Math.min(1, (speed - from) / (to - from)))
  // one put somewhere else is looked at there at once, as one first seen is
  if (!view || wire.n < view.n || Math.hypot(d.pos[0] - view.was[0], d.pos[1] - view.was[1]) > 12) view = { n: wire.n, lead: [{ x: 0, v: 0 }, { x: 0, v: 0 }], zoom: { x: zoom, v: 0 }, was: d.pos }
  const dt = (wire.n - view.n) * wire.scene.prefabs.engine.dt
  if (dt > 0) {
    view.lead.forEach((s, i) => spring(s, vel[i] * far, follows, dt))
    spring(view.zoom, zoom, zooms, dt)
  }
  view.n = wire.n
  view.was = d.pos
  const [lx, ly] = view.lead
  render2d.look(render2d.mode === 'side' ? [d.pos[0] + lx.x, d.pos[1] + ly.x * 0.4 - up] : [d.pos[0] + lx.x, d.pos[1] + ly.x, d.pos[2]])
  render2d.zoom(view.zoom.x)

  const { Text } = ui.PIXI as typeof PIXI
  const write = (panel: string, name: string, style: string, x: number, y: number, text: string, right = false) => {
    const t = ui.show(panel, name, () => new Text({ text: '', style: ui.style(style) }))
    t.anchor.set(right ? 1 : 0, 0)
    t.position.set(x, y)
    t.text = text
  }
  const air = (d.wheels as { grounded: boolean }[] | undefined)?.every(h => !h.grounded)
  write('speed', 'speed', 'big', 0, 22, `${Math.round(Math.abs(d.speed) * 3.6)} km/h`)
  write('speed', 'air', 'small', 0, 0, air ? 'IN THE AIR' : '')
  keys[here].forEach((line: string, i: number) => write('keys', `keys ${i}`, 'small', 620, 12 + i * 24, line, true))
  write('place', 'place', 'small', 520, 0, places[here], true)
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
