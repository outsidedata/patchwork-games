// One seat's controls, its camera and what is written over the game. flight2d draws the plane, and its camera follows it.
//
// The controls are the scene's actions (`world.player.actions`, which names every key of each). Written over the game, by the `hud` of the definitions: the speed, the height over the ground and the throttle, what is left of the
// plane, the place and the hour, the course's or the battle's own line, and an arrow at the edge of the view toward the next hoop or each foe that is out of it.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Controls } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let ours = false, plane = '', cover = 0

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const { player } = plugins, { planes, covers, hours } = def(plugins.wire, row.kind), names = Object.keys(planes)
  player.control({
    press: {
      loop: ['stunt', 'loop'], barrel: ['stunt', 'roll'], immelmann: ['stunt', 'immelmann'], split: ['stunt', 'split'],
      lamps: ['lamps'], reset: ['reset'], next: ['go'], hour: ['hour', hours],
      plane: () => player.take(names[(names.indexOf(plane) + 1) % names.length]),
      clouds: () => player.clouds(covers.find((c: number) => c > cover + 0.01) ?? covers[0]),
    },
    hold: { trigger: v => ['trigger', v] },
    axis: { roll: v => ['roll', v], pitch: v => ['pitch', v], lever: v => ['lever', v] },
    analog: ['roll', 'pitch', 'lever'],
  } satisfies Controls)
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours) return
  const { ui, flight2d, wire, render2d } = plugins, d = row.data, hud = def(wire, 'hud'), rows = wire.rows as Row[], of = (kind: string) => rows.find(r => r.kind === kind)?.data
  plane = d.plane
  cover = of('clouds2d')!.cover
  flight2d.follow(row.id)
  if (d.health == null) return
  const { Text, Graphics } = ui.PIXI as typeof PIXI
  const write = (panel: string, name: string, style: string, x: number, y: number, text: string, right = false) => {
    const t = ui.show(panel, name, () => new Text({ text: '', style: ui.style(style) }))
    t.anchor.set(right ? 1 : 0, 0)
    t.position.set(x, y)
    t.text = text
  }
  const up = Math.max(0, d.pos[2] - d.under)
  const doing = d.crashed ? 'wrecked' : d.down ? 'going down' : d.doing ? hud.stunts[d.doing.name] : d.stalled ? 'stalled' : d.on ? 'on the ground' : ''
  write('speed', 'plane', 'small', 0, 0, `${def(wire, row.kind).planes[d.plane]}   ${doing}`)
  write('speed', 'speed', 'big', 0, 22, `${Math.round(d.speed * 3.6)} km/h`)
  write('speed', 'height', 'big', 250, 22, `${Math.round(up)} m`)
  const g = ui.show('speed', 'bars', () => new Graphics()).clear()
  for (const [i, v, colour] of [[0, d.throttle, hud.bars.throttle], [1, d.health / hud.health[d.plane], hud.bars.health]] as [number, number, string][]) g.rect(i * 250, 84, 200, 9).fill(hud.bars.empty).rect(i * 250, 84, 200 * v, 9).fill(colour)
  hud.keys.forEach((line: string, i: number) => write('keys', `keys ${i}`, 'small', 700, i * 24, line, true))

  const hour = (of('sky2d')!.t / wire.scene.world!.sky2d.day) * 24, clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`
  write('place', 'place', 'small', 520, 0, `${hud.places[wire.scene.world!.here]}   ${clock}`, true)
  const course = of('course'), battle = of('battle'), secs = (t: number | null) => (t === null ? '--' : t.toFixed(1))
  if (course) write('place', 'line', 'small', 520, 24, `hoop ${course.next + 1} of ${rows.filter(r => r.kind === 'hoop').length}   ${secs(course.next ? course.t : course.last)} s   best ${secs(course.best)}`, true)
  if (battle) write('place', 'line', 'small', 520, 24, `down ${battle.downed}   best ${Math.max(battle.best, battle.downed)}   wave ${battle.wave + 1}`, true)

  // the way to what is out of the view
  const marks = ui.show('marks', 'marks', () => new Graphics()).clear(), { width, height } = wire.scene.prefabs.engine, { edge, size } = hud.marks
  const wanted = [...rows.filter(r => r.kind === 'hoop' && r.data.n === course?.next).map(r => ({ r, colour: hud.marks.hoop })), ...rows.filter(r => r.kind === 'pilot' && r.data.team === 'red' && !r.data.down && !r.data.crashed).map(r => ({ r, colour: hud.marks.foe })), ...rows.filter(r => r.kind === 'balloon').map(r => ({ r, colour: hud.marks.balloon }))]
  for (const { r, colour } of wanted) {
    const p = render2d.project(r.data.pos), x = p.x - width / 2, y = p.y - height / 2, k = Math.min((width / 2 - edge) / Math.abs(x || 1), (height / 2 - edge) / Math.abs(y || 1))
    if (k >= 1) continue
    const a = Math.atan2(y, x), cx = width / 2 + x * k, cy = height / 2 + y * k, tip = (b: number, l: number) => [cx + Math.cos(a + b) * l, cy + Math.sin(a + b) * l]
    marks.poly([...tip(0, size), ...tip(2.5, size), ...tip(-2.5, size)]).fill({ color: colour, alpha: 0.85 })
  }
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
