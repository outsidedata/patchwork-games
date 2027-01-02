// The seat's keys and its camera; sprite2d draws the hero and item2d what it holds.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const flat = modeOf(plugins.wire.scene.world!) === 'side'
  const key = (...names: string[]) => (act: string) => Object.fromEntries(names.map(n => [n, ['key', act]]))
  plugins.player.bind({
    press: {
      ...key(' ', 'Pad0')('jump'), ...key('e', 'Pad2')('use'), ...key('j', 'Mouse0', 'Pad5')('light'), ...key('k', 'Pad7')('heavy'), ...key('l', 'Pad1')('special'),
      ...key('t', 'Pad15')('taunt'), h: ['reel'], x: ['fall'], g: ['draw'], Pad11: ['draw'], q: ['next', 1], Pad3: ['next', 1], z: ['next', -1], Tab: ['go'], Pad8: ['go'],
    },
    hold: [{ keys: ['Shift', 'Pad10'], send: on => ['run', on] }, { keys: ['f', 'Mouse2', 'Pad4'], send: on => ['guard', on] }],
    stick: [{
      keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']],
      send: (x, y) => ['move', ...(flat ? [x, y] : plugins.render2d.along([x, y]))] as [string, number, number],
    }],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const { pos } = row.data, { side } = def(plugins.wire, 'camera')
  plugins.render2d.look(plugins.render2d.mode === 'side' ? [pos[0], Math.min(pos[1] - side.up, side.low)] : [pos[0], pos[1], pos[2]])
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
