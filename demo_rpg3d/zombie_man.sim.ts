// A zombie man: a mob of the gym, rpg3d's `mob` over npc3d's `npc`, placed by the place's rpg3d file, its
// numbers its definition (`assets/gym/gym.json`), its body on `assets/zombie.rig.json`.
import { npc } from '#plugins/npc3d/npc3d.sim.ts'
import { mob } from '#plugins/rpg3d/rpg3d.sim.ts'

export const zombie_man = mob(npc)
