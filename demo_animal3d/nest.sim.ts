// The kinds of "The nest raid" and the nest.scene.json file next to this one: the library's stronghold solver
// `animals/nest` baked into the place `nest.art` (`assets/demo_animal3d.bake.ts`, `assets/nest/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/nest.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// An eagle to the west and a raven on its nest to the east. The raven lays an egg; the eagle that sees it flies over, takes it, carries it home and stands over it; the raven flies at the eagle and squabbles with it, and the eagle staggers.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { egg } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './nest.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, egg, eagle_stylized: animal, raven: animal }

export const scene = file as Scene
