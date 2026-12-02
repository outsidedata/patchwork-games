// A swarm: a row bugs3d leads and the page's GPU carries out member by member (`plugins/bugs3d`), its species in
// `assets/bugs.json`'s `swarms`. Each step its row flies, lands or rests as bugs3d's `lead` has it, and its members
// follow it.
import type { Kind } from '#engine/engine.ts'
import { lead } from '#plugins/bugs3d/bugs3d.sim.ts'

export const swarm: Kind = {
  tick(me, dt, w) {
    lead(me, w, dt)
  },
}
