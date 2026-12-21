// The kinds of the room and the room.scene.json file next to this one: rpg3d (`plugins/rpg3d`) on one flat floor, every
// system of it within a short walk of the start, so each can be played, and tested (`room.<system>.test.ts`), without
// playing the others first. Who stands where is `assets/room/place.json` and `assets/room/landmarks.json`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { volley3d } from '#plugins/volley3d/volley3d.sim.ts'
import { hero as player } from '#plugins/rpg3d/rpg3d.hero.ts'
import { rpg3d } from '#plugins/rpg3d/rpg3d.sim.ts'
import { factsdb } from '#plugins/rpg3d/rpg3d.facts.ts'
import { start } from './start.sim.ts'
import { old_woman } from './old_woman.sim.ts'
import { smith } from './smith.sim.ts'
import { priest } from './priest.sim.ts'
import { zombie } from './zombie.sim.ts'
import { barrow_king } from './barrow_king.sim.ts'
import file from './room.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, particle3d, volley3d, player, start, rpg3d, factsdb, old_woman, smith, priest, zombie, barrow_king }

export const scene = file as Scene
