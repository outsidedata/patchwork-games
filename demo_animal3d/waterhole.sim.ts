// The kinds of "Ambush at the waterhole" and the waterhole.scene.json file next to this one: the library's stronghold solver
// `animals/waterhole` baked into the place `waterhole.art` (`assets/demo_animal3d.bake.ts`, `assets/waterhole/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/waterhole.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A pond in the middle. A crocodile lies on its shore and an alligator swims in it; a lion to the west; to the east the animals that come to the shore. A drinker that sees one of the three barks or stands alert, kicks or butts at one beside it, and runs; struck, it staggers, and struck to nothing it falls.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './waterhole.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, ocean3d, crocodile_stylized: animal, alligator: animal, lion_stylized: animal, kangaroo: animal, gazelle_stylized: animal, ostrich_stylized: animal, warthog: animal, flamingo_stylized: animal }

export const scene = file as Scene
