// The kinds of "the ford" and the ford.scene.json file next to this one: the library's stronghold solver
// `animals/ford` baked into the place `ford.art` (`assets/demo_animal3d.bake.ts`, `assets/ford/`), spawned and played
// by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/ford.json`: world3d's `den` and
// `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Shallow water across the middle. Wildebeest, a horse, a donkey and a camel go back and forth between the west bank
// and the east, wading the ford; a crocodile lies in it on their way, and a flamingo wades its shallows. The crocodile
// bites at a wildebeest going by; it stumbles off, and bitten again on a later crossing it lies down dead. The horse,
// the camel and the flamingo shy from the crocodile, and the donkey brays at it; the camel runs at the bray too.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './ford.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, crocodile_stylized: animal, wildebeest: animal, horse: animal, donkey: animal, camel: animal, flamingo_stylized: animal }

export const scene = file as Scene
