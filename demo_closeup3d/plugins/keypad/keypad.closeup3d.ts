// The keypad's mod for closeup3d (`plugins/closeup3d/closeup3d.sim.ts`, Words), named in
// `world.closeup3d.mods.behaviors`. A safe opened by its code, put in on a keypad in closeup3d's box
// (`keypad.plugin.ts` draws it).
//   keypad  `<kind>`: the offer's rows are every row of that kind. Used, the seat's row carries
//           `keypad: { entered, said }`, the keys put in so far and whether the last try was refused (`'wrong'`, else
//           null); the use over, it is null.
// The kind's definition gives `code`, the keys that open it.
// The acts, spread into the seat's, each doing nothing while the seat has no `keypad`:
//   key(d)   d a whole number 0 to 9, put in, and the refusal let go; once as many keys are in as the code has, the
//            code is checked (`check`). Nothing on a safe already `open`.
//   clear    the keys put in, and the refusal, cleared.
//   enter    the keys put in so far checked, however many: a code too short is refused. Nothing with none put in, or
//            on a safe already `open`.
//   back     the use is over.
// `check`: right, the thing's row is `open` and the keys stay; wrong, the keys are cleared and `said` is `'wrong'`,
// which stays until the next key or `clear`, so the refusal is shown until the player tries again.
import type { Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { leave, type Behavior } from '#plugins/closeup3d/closeup3d.sim.ts'

export type Keypad = { entered: string; said: 'wrong' | null }

export const behaviors = (): Record<string, Behavior> => ({
  keypad: {
    rows: (kind: string, w: W) => w.all(kind),
    open(_row, _w, _n, by) {
      by.data.keypad = { entered: '', said: null }
    },
    close(_row, _w, _n, by) {
      by.data.keypad = null
    },
  },
})

// The safe being used, and its code.
const safeOf = (me: Row, w: W) => {
  const thing = w.get(me.data.closeup3d.open.thing)
  return { thing, code: String(def(w, thing.kind).code) }
}

const check = (me: Row, thing: Row, code: string, entered: string) => {
  if (entered === code) { thing.data.open = true; me.data.keypad = { entered, said: null } }
  else me.data.keypad = { entered: '', said: 'wrong' }
}

export const acts = {
  key(me: Row, w: W, _seat: unknown, d: unknown) {
    const pad = me.data.keypad as Keypad | null
    if (!pad || !Number.isInteger(d) || (d as number) < 0 || (d as number) > 9) return
    const { thing, code } = safeOf(me, w)
    if (thing.data.open) return
    const entered = pad.entered + d
    if (entered.length < code.length) { me.data.keypad = { entered, said: null }; return }
    check(me, thing, code, entered)
  },
  clear(me: Row) {
    if (me.data.keypad) me.data.keypad = { entered: '', said: null }
  },
  enter(me: Row, w: W) {
    const pad = me.data.keypad as Keypad | null
    if (!pad || !pad.entered) return
    const { thing, code } = safeOf(me, w)
    if (!thing.data.open) check(me, thing, code, pad.entered)
  },
  back(me: Row, w: W) {
    if (me.data.keypad) leave(me, w)
  },
}
