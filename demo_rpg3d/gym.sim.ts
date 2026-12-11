// The kinds of the gym and the gym.scene.json file next to this one: the rpg3d gym, where everything the rpg3d plugin
// (`plugins/rpg3d`) does is played. Its place, `rpg3d.art` of world3d's (`world.world3d`), is the library's stronghold
// solver rpg3d laid on the gym's land (`assets/gym/gym.field.json`) by the bake (`assets/demo_rpg3d.bake.ts`): the
// old woman's house, the bakehouse, the smithy and the chapel along one street, the graveyard and the barrow across
// it, every building on a pad of its own. The seat plays demo_motion3d's X Bot, its rule rpg3d's `hero`; the place's
// people and mobs are placed by its rpg3d file (`assets/gym/gym.rpg3d.json`) and spawned by the `rpg3d` row.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { hero as player } from '#plugins/rpg3d/rpg3d.hero.ts'
import { start } from './start.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { visitor } from './visitor.sim.ts'
import { person } from './person.sim.ts'
import { zombie } from './zombie.sim.ts'
import { zombie_man } from './zombie_man.sim.ts'
import { rpg3d } from '#plugins/rpg3d/rpg3d.sim.ts'
import { volley3d } from '#plugins/volley3d/volley3d.sim.ts'
import { factsdb } from '#plugins/rpg3d/rpg3d.facts.ts'
import { old_woman } from './old_woman.sim.ts'
import { smith } from './smith.sim.ts'
import { priest } from './priest.sim.ts'
import { barrow_king } from './barrow_king.sim.ts'
import file from './gym.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, skydome3d, particle3d, volley3d, world3d, player, start, visitor, person, rpg3d, factsdb, zombie, zombie_man, old_woman, smith, priest, barrow_king }

export const scene = file as Scene
