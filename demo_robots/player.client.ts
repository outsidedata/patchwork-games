// The seat's keys and camera. W A S D, the arrows or the left stick drive the robot; Shift runs; the mouse, once a click has taken it, and the
// right stick look; N and B go on to the next robot and back; E takes and sets down; K kneels; C collapses. mech3d draws the robots.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds, Input } from '#plugins/player/player.plugin.ts'

export function setup(row: Row, plugins: Plugins) {
  plugins.player.bind({
    stick: [
      { keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']], analog: true, send: (x: number, y: number) => ['stick', x, -y] },
      { keys: ['PadRightStickLeft', 'PadRightStickRight', 'PadRightStickUp', 'PadRightStickDown'], analog: true, send: (x: number, y: number) => ['orbit', x, y] },
    ],
    hold: [{ keys: ['Shift', 'Pad7'], send: (v: number) => ['run', v] }],
    press: { n: ['next', 1], b: ['next', -1], Pad5: ['next', 1], Pad4: ['next', -1], e: ['take'], Pad2: ['take'], k: ['kneel'], Pad3: ['kneel'], c: ['collapse'], Pad1: ['collapse'] },
    pointer: (dx: number, dy: number): Input => ['look', dx * 0.003, dy * 0.003],
  } satisfies Binds)
  plugins.chasecamera3d.follow(row.id)
}

export function tick() {}

export function remove(plugins: Plugins) { plugins.player.unbind() }
