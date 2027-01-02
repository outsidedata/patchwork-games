// The kinds of desert and the desert.scene.json file next to this one: dunes with no end, seen isometrically, and what is out in them (`camps`): ramps, crates, barrels, logs, and people who run from
// the jeep and fly when it hits them (`dude`). physics2d moves and draws every one of its bodies (`world.physics2d.kinds`), so they have no rule of their own.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { camps } from './camps.sim.ts'
import { farmer } from './farmer.sim.ts'
import { player } from './player.sim.ts'
import { smith } from './smith.sim.ts'
import { start } from './start.sim.ts'
import { zombie } from './zombie.sim.ts'
import file from './desert.scene.json' with { type: 'json' }

export const sim: Sim = {
  scenemanager, loader, particle2d, player, start, camps, farmer, smith, zombie,
  crate: {}, barrel: {}, bigball: {}, log: {}, cactus: {}, ramp: {},
}

export const scene = file as unknown as Scene
