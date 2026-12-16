// The kinds of "the savanna" and the savanna.scene.json file next to this one: the library's stronghold solver
// `animals/savanna` baked into the place `savanna.art` (`assets/demo_animal3d.bake.ts`, `assets/savanna/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/savanna.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two lionesses to the west; gazelles, a pronghorn and an ostrich to the east; an elephant to the north. One lioness
// roars at the grazers and both run at them; the gazelles bolt at the roar, the pronghorn sprints off, the ostrich
// kicks at a lioness that gets close. Caught and bitten, a gazelle starts up, and bitten again drops dead; the
// lionesses eat and go home. The elephant runs at the lionesses whenever it sees them.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './savanna.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, lioness: animal, lioness_stylized_2: animal, gazelle_stylized: animal, pronghorn: animal, ostrich_stylized: animal, elephant: animal }

export const scene = file as Scene
