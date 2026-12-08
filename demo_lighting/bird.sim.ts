// A bird of a place: one the place's solvers placed, spawned by world3d at the first den of its first chain from the
// place's animals file, with its item as its `body` (`plugins/world3d/world3d.sim.ts`, Animals): the crow. npc3d's NPC, as
// the wateringhole's toucan is, on animal3d's `bird` body: it flies between its dens on flyer3d, lands, and walks about
// them on walker, each at the pace of the clip it goes on (`plugins/animal3d`). Drawn by anim, banked and pitched by
// flyer3d. Its numbers are its definition (`assets/demo_lighting.json`).
import { npc } from '#plugins/npc3d/npc3d.sim.ts'

export const bird = npc
