// The seat's keys and its camera; sprite2d draws the animals, and npc2d the marks over those that mind it.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  plugins.player.bind({
    press: {
      f: ['slot', 'bite'], Mouse0: ['slot', 'bite'], Pad5: ['slot', 'bite'], r: ['slot', 'lie'], Pad2: ['slot', 'lie'], ' ': ['slot', 'fly'], Pad0: ['slot', 'fly'],
      ']': ['animal', 1], Pad15: ['animal', 1], '[': ['animal', -1], Pad14: ['animal', -1],
    },
    hold: [
      { keys: ['Shift', 'Pad10'], send: on => ['slot', on ? 'run' : 'walk'] },
      { keys: ['e', 'Pad7'], send: on => ['rise', on ? 1 : 0] }, { keys: ['q', 'Pad6'], send: on => ['rise', on ? -1 : 0] },
    ],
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
