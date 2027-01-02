// One seat's controls and camera, and what is written over the game. drive2d draws the car, or in the town world2d does, and drive2d's camera follows it.
//
// The controls are the scene's actions (`world.player.actions`, which names every key of each). A trigger or a stick pushed part of the way asks for that
// much. Written over the game, by the `hud` of the definitions: the speed and what is under the car, the boost an arcade car has, the car and the place.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Controls } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

const CARS = ['road', 'drift', 'rally', 'arcade']
let ours = false
let car = ''

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const { player } = plugins
  player.control({
    press: { reset: ['reset'], lights: ['lights'], next: ['go'], ...Object.fromEntries(CARS.map(c => [c, ['drive', c]])), change: () => player.drive(CARS[(CARS.indexOf(car) + 1) % CARS.length]) },
    hold: { throttle: v => ['throttle', v], brake: v => ['brake', v], handbrake: v => ['handbrake', v], boost: v => ['boost', v] },
    axis: { steer: v => ['steer', v] },
    analog: ['throttle', 'brake', 'steer'],
  } satisfies Controls)
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours) return
  const { ui, drive2d, wire } = plugins, d = row.data, { bar, keys, places } = def(wire, 'hud')
  car = d.car
  drive2d.follow(row.id)
  const { Text, Graphics } = ui.PIXI as typeof PIXI
  const write = (panel: string, name: string, style: string, x: number, y: number, text: string, right = false) => {
    const t = ui.show(panel, name, () => new Text({ text: '', style: ui.style(style) }))
    t.anchor.set(right ? 1 : 0, 0)
    t.position.set(x, y)
    t.text = text
  }
  write('speed', 'speed', 'big', 0, 22, `${Math.round(Math.abs(d.speed ?? 0) * 3.6)} km/h`)
  write('speed', 'car', 'small', 0, 0, `${def(wire, row.kind).cars[d.car]}   ${d.flying ? 'in the air' : d.surface ?? ''}`)
  if (d.car === 'arcade') {
    const g = ui.show('speed', 'boost', () => new Graphics()), [x, y] = bar.at, [w, h] = bar.size
    g.clear().rect(x, y, w, h).fill(bar.empty).rect(x, y, w * (d.charge ?? 0), h).fill(bar.colour)
  }
  keys.forEach((line: string, i: number) => write('keys', `keys ${i}`, 'small', 520, 12 + i * 24, line, true))
  write('place', 'place', 'small', 520, 0, places[wire.scene.world!.here], true)
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
