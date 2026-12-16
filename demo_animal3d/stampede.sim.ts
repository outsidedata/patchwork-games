// The kinds of "Stampede" and the stampede.scene.json file next to this one: the library's stronghold solver
// `animals/stampede` baked into the place `stampede.art` (`assets/demo_animal3d.bake.ts`, `assets/stampede/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/stampede.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two lions to the west and a herd of giants to the east, an elephant, two rhinos and a buffalo, their ranges on the same ground. The lions run at the giants and bite; the giants horn, butt and stomp back, the buffalo paws the ground first and the elephant trumpets; a lion struck staggers, and the lions give up and go home.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './stampede.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, lion_stylized: animal, lion_stylized_2: animal, elephant_stylized: animal, rhinoceros: animal, rhino_stylized: animal, buffalo_stylized: animal }

export const scene = file as Scene
