// The kinds of "the carcass" and the carcass.scene.json file next to this one: the library's stronghold solver
// `animals/carcass` baked into the place `carcass.art` (`assets/demo_animal3d.bake.ts`, `assets/carcass/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/carcass.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A lion to the west and buffalo to the east; a hyena, a honey badger, a buzzard and a crow to the north. The lion
// runs a buffalo down and bites it; it stumbles on, and bitten again lies down dead. The lion eats and goes home. The
// hyena laughs at the lion and eats once it is off the body, the buzzard and the crow come down to peck at it, and
// the honey badger squares up to the hyena.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './carcass.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, lion: animal, buffalo: animal, hyena: animal, buzzard_stylized: animal, crow: animal, honey_badger: animal }

export const scene = file as Scene
