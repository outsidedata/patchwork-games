// instinct, the server half: the two things of demo_animal3d's scenarios that are rows and not animals' choices.
//
// `egg` is the kind of what a bird lays (`lay`, `instinct.npc3d.ts`): a row that lies where it is put. Its prefab is
// `pos` [x, y, z] and `held`, the id of the row carrying it, 0 for none; `carry` moves it. Its definition names the
// body `laid` (`instinct.npc3d.ts`), so an animal whose `sight.kinds` lists `egg` sees it where it lies. It has no
// rule of its own and nothing draws it.
//
// `tracked(kind)` is a kind that leaves a trail: `kind`'s own hooks and acts, and after its tick its row's `trail`,
// places [x, y, z], oldest first, gains where it stands once that is `every` metres from the last place on it, the
// oldest let go past `keep` places. `every` and `keep` are its definition's `trail`, `{ every, keep }`. A scene's
// `<scene>.sim.ts` wraps the kinds that are tracked: `raccoon: tracked(animal)`. `track` (`instinct.npc3d.ts`) follows it.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

export const egg: Kind = {}

export const tracked = (kind: Kind): Kind => ({
  ...kind,
  tick(me, dt, w) {
    kind.tick?.(me, dt, w)
    const { every, keep } = (def(w, me.kind) as { trail: { every: number; keep: number } }).trail
    const at = me.data.pos as number[]
    const trail = me.data.trail as number[][]
    const last = trail[trail.length - 1]
    if (last && math.hypot(at[0] - last[0], at[2] - last[2]) < every) return
    me.data.trail = [...trail, [at[0], at[1], at[2]]].slice(-keep)
  },
})
