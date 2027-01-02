// The seat's keys and its camera; world2d draws the hero.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  plugins.player.bind({
    press: { e: ['use'], Pad0: ['use'], t: ['torch'], Pad3: ['torch'], n: ['later', 3], Pad8: ['later', 3] },
    hold: [{ keys: ['Shift', 'Pad10'], send: on => ['run', on] }],
    stick: [{
      keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']],
      send: (x, y) => ['move', ...plugins.render2d.along([x, y])] as [string, number, number],
    }],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (row.data.mine) plugins.render2d.look([row.data.pos[0], row.data.pos[1], row.data.pos[2] + 0.9])
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
