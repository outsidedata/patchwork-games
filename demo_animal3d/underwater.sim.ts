// The kinds of "Under the water" and the underwater.scene.json file next to this one: the library's stronghold solver
// `animals/underwater` baked into the place `underwater.art` (`assets/demo_animal3d.bake.ts`, `assets/underwater/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/underwater.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A wide pond over the middle. A shark and three kinds of fish swim in it; a mink and a bald eagle keep its west shore. The shark runs at a fish it sees and snaps, and the fish bolts; the mink swims out after a fish and dives at it; the eagle flies at the mink and squabbles with it, and the mink staggers.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './underwater.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, ocean3d, shark_stylized: animal, tuna: animal, trout: animal, bluegill: animal, american_mink: animal, bald_eagle: animal }

export const scene = file as Scene
