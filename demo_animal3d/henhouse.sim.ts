// The kinds of "the henhouse" and the henhouse.scene.json file next to this one: the library's stronghold solver
// `animals/henhouse` baked into the place `henhouse.art` (`assets/demo_animal3d.bake.ts`, `assets/henhouse/`), spawned
// and played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/henhouse.json`:
// world3d's `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// A fox to the west, a bloodhound to the north, and to the east the hens, the rooster and a goose. A hen lays an egg;
// the fox takes it in its mouth, runs it home, puts it down and goes back to its round. The rooster calls at the fox,
// the goose flaps at it, the other hen runs from it and from the rooster's call. The fox leaves a trail, and the
// bloodhound, coming on it, follows it nose down until it sees the fox and points.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { egg, tracked } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './henhouse.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, egg, fox: tracked(animal), chicken: animal, chicken_stylized: animal, rooster: animal, goose: animal, bloodhound: animal }

export const scene = file as Scene
