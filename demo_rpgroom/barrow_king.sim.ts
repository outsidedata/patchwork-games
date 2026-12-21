// The Barrow King: rpg3d's `mob` (`plugins/rpg3d/rpg3d.sim.ts`), an npc3d NPC that hunts on gas3d, with his
// definition's SmartAI script stepped after it each step (`plugins/rpg3d/rpg3d.smartai.ts`): his phases, his timed
// casts, his summons and his lines. rpg3d's place file places him once the barrow is entered.
import type { Kind } from '#engine/engine.ts'
import { npc } from '#plugins/npc3d/npc3d.sim.ts'
import { mob } from '#plugins/rpg3d/rpg3d.sim.ts'
import { step } from '#plugins/rpg3d/rpg3d.smartai.ts'

const fights = mob(npc)

export const barrow_king: Kind = {
  tick(me, dt, w) {
    fights.tick!(me, dt, w)
    step(w, me, dt)
  },
  acts: fights.acts,
}
