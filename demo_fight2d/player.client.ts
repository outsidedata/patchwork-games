// The seat's keys and its camera; sprite2d draws the hero, item2d what it holds, fight2d the health and the shots.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const flat = modeOf(plugins.wire.scene.world!) === 'side'
  const key = (act: string, ...names: string[]) => Object.fromEntries(names.map(n => [n, ['key', act]])) as Record<string, [string, string]>
  plugins.player.bind({
    press: { ...key('jump', ' ', 'Pad0'), ...key('roll', 'e', 'Pad2'), ...key('light', 'j', 'Mouse0', 'Pad5'), ...key('heavy', 'k', 'Pad7'), ...key('special', 'l', 'Pad1'), q: ['next'], Pad3: ['next'], Tab: ['go'], Pad8: ['go'] },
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
  plugins.render2d.look(plugins.render2d.mode === 'side' ? [pos[0], Math.min(pos[1] - side.up, side.low)] : pos)
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
