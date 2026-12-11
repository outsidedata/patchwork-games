// The keypad's mod for closeup3d (`plugins/closeup3d/closeup3d.sim.ts`, Words), named in
// `world.closeup3d.mods.behaviors`. A safe opened by its code, put in on a keypad in closeup3d's box
// (`keypad.plugin.ts` draws it).
//   keypad  `<kind>`: the offer's rows are every row of that kind. Used, the seat's row carries
//           `keypad: { entered }`, the keys put in so far; the use over, it is null.
// The kind's definition gives `code`, the keys that open it.
// The acts, spread into the seat's: `key(d)`, d a whole number 0 to 9, put in: once as many keys are in as the code has,
// the code is checked: right, the thing's row is `open`; wrong, the keys are cleared. `back`: the use is over.
import type { Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { leave, type Behavior } from '#plugins/closeup3d/closeup3d.sim.ts'

export type Keypad = { entered: string }

export const behaviors = (): Record<string, Behavior> => ({
  keypad: {
    rows: (kind: string, w: W) => w.all(kind),
    open(_row, _w, _n, by) {
      by.data.keypad = { entered: '' }
    },
    close(_row, _w, _n, by) {
      by.data.keypad = null
    },
  },
})

export const acts = {
  key(me: Row, w: W, _seat: unknown, d: unknown) {
    const pad = me.data.keypad as Keypad | null
    if (!pad || !Number.isInteger(d) || (d as number) < 0 || (d as number) > 9) return
    const thing = w.get(me.data.closeup3d.open.thing)
    const code = String(def(w, thing.kind).code)
    const entered = pad.entered + d
    if (entered.length < code.length) { me.data.keypad = { entered }; return }
    if (entered === code) { thing.data.open = true; me.data.keypad = { entered } }
    else me.data.keypad = { entered: '' }
  },
  back(me: Row, w: W) {
    if (me.data.keypad) leave(me, w)
  },
}
