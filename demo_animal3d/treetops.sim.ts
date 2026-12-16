// The kinds of "Treetops" and the treetops.scene.json file next to this one: the library's stronghold solver
// `animals/treetops` baked into the place `treetops.art` (`assets/demo_animal3d.bake.ts`, `assets/treetops/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/treetops.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Woods with a pheasant and a guineafowl in a clearing to the east, a raccoon to the north, and a jaguar, a leopard and a parrot to the west. The pheasant lays an egg and crows at the raccoon, which takes the egg and carries it to its den, leaving a trail; the jaguar comes on the trail and follows it nose down to the raccoon, and the raccoon bolts. The leopard runs at the guineafowl, which crouches in the grass until it is gone; the parrot preens at the leopard.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { egg, tracked } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './treetops.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, egg, jaguar_stylized: animal, leopard_stylized: animal, parrot_2_stylized: animal, raccoon_2: tracked(animal), pheasant: animal, guineafowl: animal }

export const scene = file as Scene
