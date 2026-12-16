// The kinds of "the tundra" and the tundra.scene.json file next to this one: the library's stronghold solver
// `animals/tundra` baked into the place `tundra.art` (`assets/demo_animal3d.bake.ts`, `assets/tundra/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/tundra.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A wolf to the west and reindeer to the east; a polar bear and her cub, a mammoth and a raven to the north. The wolf
// runs a reindeer down and bites it; it staggers, and bitten again it falls dead. The wolf eats, then goes home, and
// the raven flies to the body once the wolf is off it. The cub drops and plays by its mother, who swipes at the wolf;
// the mammoth calls at it.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './tundra.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, wolf: animal, reindeer: animal, polar_bear_stylized: animal, polar_bear_cub_stylized: animal, mammoth: animal, raven: animal }

export const scene = file as Scene
