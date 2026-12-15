// The kinds of "Flushed from the reeds" and the reeds.scene.json file next to this one: the library's stronghold solver
// `animals/reeds` baked into the place `reeds.art` (`assets/demo_animal3d.bake.ts`, `assets/reeds/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/reeds.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A fox to the west; a beaver and four kinds of bird to the east. The fox runs at a bird it sees and the bird takes off, flies clear and comes down; the pheasant calls first; the beaver runs at the fox and slaps at it, and the fox barks at the beaver.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './reeds.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, fox: animal, beaver: animal, duck: animal, goose: animal, guineafowl: animal, pheasant: animal }

export const scene = file as Scene
