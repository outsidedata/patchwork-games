// The kinds of the arena and the arena.scene.json file next to this one: the room, and in it the brawler, a class who
// fights bare-handed, his hits fight3d's (`plugins/fight3d/fight3d.rpg3d.ts`), and enemies who take them: a practice zombie
// that stands to be hit, the graves' zombies and the Barrow King. What differs from the room's files is in `assets/arena/`;
// the rest is the room's own.
import type { Scene, Sim } from '#engine/engine.ts'
import { sim as room } from './room.sim.ts'
import { dummy } from './dummy.sim.ts'
import file from './arena.scene.json' with { type: 'json' }

export const sim: Sim = { ...room, dummy }

export const scene = file as unknown as Scene
