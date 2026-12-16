// The kinds of "The ledge" and the ledge.scene.json file next to this one: the library's stronghold solver
// `animals/ledge` baked into the place `ledge.art` (`assets/demo_animal3d.bake.ts`, `assets/ledge/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/ledge.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A ledge with goats on it to the east, an eagle on its eyrie to the west and a stag and a hind to the north. The eagle flies at a goat and strikes it; the goat staggers and is struck again until it falls, and the eagle lands on it and tears at it, then flies home. The mountain goat bounds off from the eagle; the hind keeps after the stag.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './ledge.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, eagle_stylized: animal, goat: animal, mountain_goat: animal, red_deer_male: animal, female_deer: animal }

export const scene = file as Scene
