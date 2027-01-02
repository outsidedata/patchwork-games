// The seat's keys and its camera; sprite2d draws the hero, drive2d the car and follows it, terrain2d the land and grass2d the grass.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  // a car is steered by its own left and right, and so is a hero seen from the side
  const own = row.data.car || modeOf(plugins.wire.scene.world!) === 'side'
  plugins.player.bind({
    press: { ' ': ['key', 'jump'], Pad0: ['key', 'jump'], e: ['key', 'roll'], Pad2: ['key', 'roll'], Tab: ['go'], Pad8: ['go'] },
    hold: [{ keys: ['Shift', 'Pad10'], send: on => ['run', on] }],
    stick: [{
      keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']],
      send: (x, y) => ['move', ...(own ? [x, y] : plugins.render2d.along([x, y]))] as [string, number, number],
    }],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const { render2d, drive2d, wire } = plugins, { pos } = row.data
  if (row.data.car) drive2d.follow(row.id)
  else render2d.look(render2d.mode === 'side' ? [pos[0], pos[1] - def(wire, 'camera').up] : pos)
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
