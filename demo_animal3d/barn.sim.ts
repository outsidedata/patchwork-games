// The kinds of "The barn" and the barn.scene.json file next to this one: the library's stronghold solver
// `animals/barn` baked into the place `barn.art` (`assets/demo_animal3d.bake.ts`, `assets/barn/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/barn.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A barn in the east with a cow and her calf, a horse, a donkey, a cat and a rat; a leopard in the woods to the west. The calf keeps after the cow. The leopard comes out at the calf and swats at it; the calf runs and staggers, the cow lows at the leopard, the horse rears at it and the donkey gallops off. In the barn the cat stalks the rat, and the rat lies flat until the cat is gone.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './barn.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, leopard: animal, cow: animal, calf: animal, horse_stylized: animal, donkey_1: animal, cat_stylized: animal, rat: animal }

export const scene = file as Scene
