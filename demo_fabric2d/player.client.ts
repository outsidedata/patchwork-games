// The seat's keys and its camera; sprite2d draws the hero, terrain2d the land and fabric2d the cloth.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const flat = modeOf(plugins.wire.scene.world!) === 'side'
  plugins.player.bind({
    press: { ' ': ['key', 'jump'], Pad0: ['key', 'jump'], e: ['key', 'roll'], Pad2: ['key', 'roll'], Tab: ['go'], Pad8: ['go'] },
    hold: [{ keys: ['Shift', 'Pad10'], send: on => ['run', on] }],
    stick: [{
      keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']],
      send: (x, y) => ['move', ...(flat ? [x, y] : plugins.render2d.along([x, y]))] as [string, number, number],
    }],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const { pos } = row.data
  plugins.render2d.look(plugins.render2d.mode === 'side' ? [pos[0], pos[1] - def(plugins.wire, 'camera').up] : pos)
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
