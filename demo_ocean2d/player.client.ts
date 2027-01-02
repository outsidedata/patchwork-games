// The seat's keys and its camera; ocean2d draws the hero from above and sprite2d from the side. At the wheel the camera looks ahead of the boat, the farther the faster it goes.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

let ahead = [0, 0], seen = -1

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  ahead = [0, 0]
  seen = -1
  const flat = modeOf(plugins.wire.scene.world!) === 'side'
  plugins.player.bind({
    press: { ' ': ['jump'], Pad0: ['jump'], e: ['use'], Pad2: ['use'], n: ['storm'], Pad3: ['storm'], Tab: ['go'], Pad8: ['go'] },
    hold: [{ keys: ['Shift', 'Pad10'], send: on => ['run', on] }],
    stick: [{
      keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']],
      send: (x, y) => ['move', ...(flat ? [x, y] : plugins.render2d.along([x, y])), x, y] as [string, number, number, number, number],
    }],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const { wire, render2d } = plugins, { pos, helm } = row.data, { lead, most, ease, side } = def(wire, 'camera'), { level } = wire.scene.world!.ocean2d
  const boat = helm === null ? undefined : wire.rows.find(r => r.id === helm), vel = boat?.data.vel ?? [0, 0], flat = render2d.mode === 'side'
  const dt = seen < 0 ? 0 : (wire.n - seen) * wire.scene.prefabs.engine.dt, k = 1 - Math.exp(-ease * dt), fast = Math.hypot(vel[0], flat ? 0 : vel[1]), far = fast ? Math.min(most, fast * lead) / fast : 0
  seen = wire.n
  ahead = [ahead[0] + (vel[0] * far - ahead[0]) * k, ahead[1] + (flat ? 0 : (vel[1] * far - ahead[1]) * k)]
  // the camera does not bob with the waves
  render2d.look(flat ? [pos[0] + ahead[0], Math.min(level, pos[1]) - side] : [pos[0] + ahead[0], pos[1] + ahead[1], level])
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
