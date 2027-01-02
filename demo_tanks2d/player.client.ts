// One seat's controls and what is written over the game. tanks2d draws the tank, its sight and its camera.
//
// The controls are the scene's actions (`world.player.actions`, which names every key of each). The gun is laid on the ground under the mouse, or on a tank or a dump whose picture is within the definition's `pick` pixels of
// it; on a gamepad, on a place the right stick points to, `reach` metres off. Where that is is worked out every frame, since the view moves under the mouse.
//
// Written over the game, by the `hud` of the definitions: the tank, what is left of it, what is broken, the round in its gun and how far that is loaded; the place, the hour and how the battle or the raid goes; and an arrow at
// the edge of the view toward each foe and each dump that is out of it.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Controls } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { heightAt } from '#plugins/terrain2d/terrain2d.sim.ts'
import { sheets } from '#plugins/tanks2d/tanks2d.sheets.ts'

let ours = false, tank = '', mouse: number[] | null = null, stick = [0, 0], sent = [Infinity, Infinity]

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const { player } = plugins, { tanks, hours } = def(plugins.wire, row.kind)
  player.control({
    press: {
      load: ['load'], lamps: ['lamps'], reset: ['reset'], next: ['go'], hour: ['hour', hours], sherman: ['take', 'sherman'], t34: ['take', 't34'], abrams: ['take', 'abrams'],
      tank: () => player.take(tanks[(tanks.indexOf(tank) + 1) % tanks.length]),
    },
    hold: { fire: v => ['fire', v], coax: v => ['coax', v], brake: v => ['brake', v] },
    axis: { throttle: v => ['throttle', v], steer: v => ['steer', v] },
    stick: { look: (x, y) => { stick = [x, y]; return undefined } },
    analog: ['throttle', 'steer', 'look'],
    hover: at => { if (at) { mouse = at; stick = [0, 0] } return undefined },
  } satisfies Controls)
}

// The place the gun is laid on now, [x, y], or undefined when nothing has pointed anywhere yet.
function aimed(row: Row, plugins: Plugins): number[] | undefined {
  const { render2d, wire } = plugins, { pick, reach } = def(wire, row.kind), d = row.data, zoom = render2d.camera().zoom
  if (stick[0] || stick[1]) {
    const [x, y] = render2d.along(stick), far = reach * Math.min(1, Math.hypot(stick[0], stick[1]))
    return [d.pos[0] + x * far, d.pos[1] + y * far]
  }
  if (!mouse) return undefined
  let best = pick * zoom, on: number[] | undefined
  for (const r of wire.rows as Row[]) if ((r.kind === 'foe' && r.data.health != null && !r.data.wrecked) || r.kind === 'dump') {
    const p = render2d.project([r.data.pos[0], r.data.pos[1], r.data.pos[2] + 1.2]), away = Math.hypot(p.x - mouse[0], p.y - mouse[1])
    if (away < best) { best = away; on = [r.data.pos[0], r.data.pos[1]] }
  }
  if (on) return on
  // the ground under it, found again from how high the ground is there
  const w = { world: wire.scene.world, all: () => [], find: () => undefined } as never
  let h = d.pos[2], at: number[] = []
  for (let i = 0; i < 4; i++) { at = render2d.unproject(mouse[0], mouse[1], h); h = heightAt(w, at[0], at[1]) ?? h }
  return [at[0], at[1]]
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours) return
  const { ui, tanks2d, wire, render2d, player } = plugins, d = row.data, hud = def(wire, 'hud'), rows = wire.rows as Row[], of = (kind: string) => rows.find(r => r.kind === kind)?.data
  tank = d.tank
  tanks2d.follow(row.id)
  if (d.health == null) return
  const at = aimed(row, plugins)
  if (at && Math.hypot(at[0] - sent[0], at[1] - sent[1]) > 0.1) { sent = at; player.aim(at[0], at[1]) }

  const { Text, Graphics } = ui.PIXI as typeof PIXI, is = sheets(wire.scene.world!).tanks[d.tank]
  const write = (panel: string, name: string, style: string, x: number, y: number, text: string, anchor = 0) => {
    const t = ui.show(panel, name, () => new Text({ text: '', style: ui.style(style) }))
    t.anchor.set(anchor, 0)
    t.position.set(x, y)
    t.text = text
  }
  const round = is.guns[0].rounds[d.loads[0]], out = Object.entries(d.out as Record<string, number>).filter(([, s]) => s > 0).map(([p, s]) => `${hud.out[p]} ${Math.ceil(s)}`)
  write('tank', 'out', 'small', 0, 0, out.join('   '))
  write('tank', 'tank', 'small', 0, 26, `${hud.names[d.tank]}   ${Math.round(Math.abs(d.speed) * 3.6)} km/h`)
  write('tank', 'round', 'small', 0, 76, hud.rounds[round.slice(0, 2)])
  const g = ui.show('tank', 'bars', () => new Graphics()).clear()
  for (const [y, v, colour] of [[54, d.health / is.health, hud.bars.health], [104, 1 - d.cools[0] / is.guns[0].every, hud.bars.load]] as [number, number, string][]) g.rect(0, y, 300, 10).fill(hud.bars.empty).rect(0, y, 300 * Math.max(0, v), 10).fill(colour)
  hud.keys.forEach((line: string, i: number) => write('keys', `keys ${i}`, 'small', 760, i * 24, line, 1))

  const hour = (of('sky2d')!.t / wire.scene.world!.sky2d.day) * 24, clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`, battle = of('battle'), raid = of('raid')
  write('place', 'place', 'small', 620, 0, `${hud.places[wire.scene.world!.here]}   ${clock}`, 1)
  if (battle) write('place', 'line', 'small', 620, 24, `wave ${battle.wave + 1}   knocked out ${battle.downed}   best ${battle.best}`, 1)
  if (raid) write('place', 'line', 'small', 620, 24, `tanks ${raid.foes}   dumps ${raid.dumps}   ${raid.t.toFixed(0)} s   best ${raid.best == null ? '--' : raid.best.toFixed(0)}`, 1)
  const says = d.wrecked ? hud.says.wrecked : raid?.state === 'won' ? hud.says.won : battle && battle.wait < 3 && !rows.some(r => r.kind === 'foe' && !r.data.wrecked) ? `${hud.says.wave} ${battle.wave + 2}` : ''
  if (says) write('card', 'says', 'big', 450, 0, says, 0.5)

  // the way to what is out of the view
  const marks = ui.show('marks', 'marks', () => new Graphics()).clear(), { width, height } = wire.scene.prefabs.engine, { edge, size } = hud.marks
  for (const r of rows) {
    const colour = r.kind === 'foe' && !r.data.wrecked ? hud.marks.foe : r.kind === 'dump' ? hud.marks.dump : undefined
    if (!colour) continue
    const p = render2d.project(r.data.pos), x = p.x - width / 2, y = p.y - height / 2, k = Math.min((width / 2 - edge) / Math.abs(x || 1), (height / 2 - edge) / Math.abs(y || 1))
    if (k >= 1) continue
    const a = Math.atan2(y, x), cx = width / 2 + x * k, cy = height / 2 + y * k, tip = (b: number, l: number) => [cx + Math.cos(a + b) * l, cy + Math.sin(a + b) * l]
    marks.poly([...tip(0, size), ...tip(2.5, size), ...tip(-2.5, size)]).fill({ color: colour, alpha: 0.85 })
  }
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
