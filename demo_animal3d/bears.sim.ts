// The kinds of "Bears at the food" and the bears.scene.json file next to this one: the library's stronghold solver
// `animals/bears` baked into the place `bears.art` (`assets/demo_animal3d.bake.ts`, `assets/bears/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/bears.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Six animals whose ranges meet at one feeding place. The bear roars standing at any other it sees there and paws the ones that stay; the brown bear threatens the smaller ones and gives way to the bear; the black bear clacks and snorts at the boars and backs off from the bears; the boar screams and runs; the wild boar barks; the honey badger gives way to them all.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './bears.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, bear: animal, brown_bear: animal, black_bear: animal, boar: animal, wild_boar: animal, honey_badger: animal }

export const scene = file as Scene
