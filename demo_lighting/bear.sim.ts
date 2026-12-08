// A bear of a place: one the place's solvers placed, spawned by world3d at the first den of its first chain from the
// place's animals file, with its item as its `body` (`plugins/world3d/world3d.sim.ts`, Animals). animal3d's animal
// (`plugins/animal3d`): npc3d's NPC on walker's body, drawn by anim as the item `brown_bear`, lying along the land. On
// world3d's `den` it plays an animal loiter verb of the den it is at, and on its `prowl` it goes to another den of its
// chain on an animal transfer verb (`plugins/world3d/world3d.npc3d.ts`). Its numbers are its definition
// (`assets/demo_lighting.json`).
import { animal } from '#plugins/animal3d/animal3d.sim.ts'

export const bear = animal
