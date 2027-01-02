// The seat's controls, its camera and what is written over the game. physics2d draws the jeep, shapes2d the hopper, pbd2d the grains, and the spout is drawn here.
//
// The controls are the scene's actions (`world.player.actions`, which names every key of each). The camera (`camera` of the player's definition) slides ahead of the jeep along
// the way it goes and pulls back as it goes faster; over the hopper it stands still.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Controls } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Spring = { x: number; v: number }
let ours = false
let view: { n: number; lead: Spring[]; zoom: Spring } | undefined
let spout: PIXI.Graphics | undefined

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  view = spout = undefined
  if (!ours) return
  plugins.player.control({
    press: { reset: ['reset'], next: ['go', 'next'], camera: ['go', 'camera'], dirt: ['take', 0], mud: ['take', 1], snow: ['take', 2], sand: ['take', 3] },
    hold: { brake: v => ['brake', v], pour: v => ['pour', v] },
    axis: { throttle: v => ['throttle', v], steer: v => ['steer', v] },
    analog: ['throttle', 'steer'],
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
  const { render2d, pbd2d, ui, wire } = plugins, d = row.data, { places, keys } = def(wire, 'hud'), here = wire.scene.world!.here, { camera, materials } = def(wire, 'player')
  if (d.car) {
    const { ahead, most, zoom: [slow, fast], speeds: [from, to], follows, zooms } = camera
    const vel = (d.vel ?? [0, 0]) as number[], speed = Math.hypot(vel[0], vel[1]), far = Math.min(ahead, most / Math.max(speed, 1e-6)), zoom = slow + (fast - slow) * Math.max(0, Math.min(1, (speed - from) / (to - from)))
    if (!view || wire.n < view.n) view = { n: wire.n, lead: [{ x: 0, v: 0 }, { x: 0, v: 0 }], zoom: { x: zoom, v: 0 } }
    const dt = (wire.n - view.n) * wire.scene.prefabs.engine.dt
    if (dt > 0) { view.lead.forEach((s, i) => spring(s, vel[i] * far, follows, dt)); spring(view.zoom, zoom, zooms, dt) }
    view.n = wire.n
    render2d.look([d.pos[0] + view.lead[0].x, d.pos[1] + view.lead[1].x, d.pos[2]])
    render2d.zoom(view.zoom.x)
  } else {
    if (!spout) { spout = new render2d.PIXI.Graphics().poly([-20, -26, 20, -26, 12, 10, -12, 10]).fill('#8fa3b8').rect(-20, -30, 40, 5).fill('#c9d4df') as PIXI.Graphics; render2d.layer('over').addChild(spout) }
    spout.position.set(...(render2d.place(d.pos) as [number, number]))
  }
  const { Text } = ui.PIXI as typeof PIXI
  const write = (panel: string, name: string, style: string, x: number, y: number, text: string, right = false) => {
    const t = ui.show(panel, name, () => new Text({ text: '', style: ui.style(style) }))
    t.anchor.set(right ? 1 : 0, 0)
    t.position.set(x, y)
    t.text = text
  }
  write('load', 'what', 'big', 0, 22, materials[d.material])
  write('load', 'many', 'small', 0, 0, `${pbd2d.count()} grains`)
  keys[d.car ? 'yard' : 'hopper'].forEach((line: string, i: number) => write('keys', `keys ${i}`, 'small', 620, i * 24, line, true))
  write('place', 'place', 'small', 520, 0, places[here], true)
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
