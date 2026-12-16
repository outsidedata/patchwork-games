// The kinds of "The shore" and the shore.scene.json file next to this one: the library's stronghold solver
// `animals/shore` baked into the place `shore.art` (`assets/demo_animal3d.bake.ts`, `assets/shore/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/shore.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A pond in the middle with a shark and bluegills in it and an alligator on its bank; a mink to the west, a duck and two crabs on the east shore. The mink runs into the water after a bluegill, bites it, and eats it once it is dead; the shark chases the bluegills too. The duck lays an egg on the shore and flies off from the alligator, which takes the egg and carries it home. The crab sidles at the hermit crab, which pulls into its shell.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { egg } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './shore.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, ocean3d, egg, shark_stylized: animal, bluegill: animal, american_mink: animal, alligator: animal, duck: animal, crab_stylized: animal, hermit_crab_stylized: animal }

export const scene = file as Scene
