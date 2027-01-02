// The seat's keys and its camera; sprite2d draws the hero and everyone else, npc2d the marks over their heads.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const key = (act: string, ...names: string[]) => Object.fromEntries(names.map(n => [n, ['key', act]])) as Record<string, [string, string]>
  plugins.player.bind({
    press: { ...key('jump', ' ', 'Pad0'), ...key('roll', 'e', 'Pad2'), ...key('light', 'j', 'Mouse0', 'Pad5'), ...key('heavy', 'k', 'Pad7'), ...key('special', 'l', 'Pad1'), q: ['draw'], Pad3: ['draw'], b: ['ring'], Pad12: ['ring'] },
    hold: [{ keys: ['Shift', 'Pad10'], send: on => ['run', on] }, { keys: ['f', 'Mouse2', 'Pad4'], send: on => ['guard', on] }],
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
