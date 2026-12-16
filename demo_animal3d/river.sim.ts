// The kinds of "the river" and the river.scene.json file next to this one: the library's stronghold solver
// `animals/river` baked into the place `river.art` (`assets/demo_animal3d.bake.ts`, `assets/river/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/river.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A wide pool, trout at its west edge and a tuna at its east. A bear comes down the west bank and a brown bear down
// the east one; each wades in after a fish it sees and swipes at it, and the fish dart off. A bald eagle flies over the
// water, stoops on a fish and flies back to its round; a trout struck twice turns over dead. The beaver on the east
// bank slaps at a bear that comes near it.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './river.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, bear: animal, brown_bear: animal, trout: animal, tuna: animal, bald_eagle: animal, beaver: animal }

export const scene = file as Scene
