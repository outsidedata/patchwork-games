// The greenhouse: one actor of the scene, the house the plants grow in and how fast they grow. Its look
// (`greenhouse.client.ts`) draws the house, its beds and its light. Every number is its definition in
// `assets/demo_plants3d.json`.
//
// The row: `hurried`, whether a seat holds the grow key, and `pace`, how many seconds of a plant's growing pass in
// one second: `hurry` while it is held, else `grow`, set in `before`, so every plant's `tick` reads it this step.
//
// Acts, which only the `player` row's keys reach (it lists no `open`): `hurry(on)`, held or let go; `replant`,
// every plant cut back to planted.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export const greenhouse: Kind = {
  before(me, _dt, w) {
    const k = def(w, me.kind)
    me.data.pace = me.data.hurried ? k.hurry : k.grow
  },
  acts: {
    hurry(me, _w, _seat, on: boolean) {
      me.data.hurried = on
    },
    replant(_me, w, seat) {
      for (const p of w.all('plant')) w.call(p, 'replant', seat)
    },
  },
}
