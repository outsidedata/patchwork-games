// The kinds of "The farmyard raid" and the farmyard.scene.json file next to this one: the library's stronghold solver
// `animals/farmyard` baked into the place `farmyard.art` (`assets/demo_animal3d.bake.ts`, `assets/farmyard/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/farmyard.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A fox comes out of its den into a farmyard. The rooster stands alert at it and the hens run; the dog barks and goes for it, the pig goes at it, and the fox runs from them; the cow trots off and the calf keeps to her, the piglet keeps to the pig; the cat goes after the rat, and the small cat walks off from the dog.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { egg } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './farmyard.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, egg, fox_1: animal, rooster: animal, chicken: animal, chicken_stylized: animal, doberman_stylized: animal, cow: animal, calf: animal, pig: animal, piglet: animal, cat: animal, cat_stylized: animal, rat: animal }

export const scene = file as Scene
