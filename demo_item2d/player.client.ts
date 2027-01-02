// The seat's keys and its camera; sprite2d draws the worker, item2d what it holds and everything lying loose.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  plugins.player.bind({
    press: { f: ['hand'], Pad2: ['hand'], r: ['turn'], Pad3: ['turn'] },
    hold: [{ keys: ['Shift', 'Pad10'], send: on => ['run', on] }],
    stick: [{
      keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']],
      send: (x, y) => ['move', ...plugins.render2d.along([x, y])] as [string, number, number],
    }],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (row.data.mine) plugins.render2d.look(row.data.pos)
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
