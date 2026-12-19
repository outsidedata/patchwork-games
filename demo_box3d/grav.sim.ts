// The kinds of grav and the grav.scene.json file next to this one: the gravity gun's room. The seat
// walks it on foot with the g95 as a gravity gun (`player.sim.ts`, its `walk` and `gun`), among
// crates, barrels, balls, the shape gallery, a rock, a block tower on a plinth to throw things at, and
// safes too heavy to lift. Every number is `world.box3d` in the scene file or a definition in
// `assets/grav.json`, read before `assets/demo_box3d.json` (the scene's `world.defs`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { box3d } from '#plugins/box3d/box3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { arena } from './arena.sim.ts'
import { box } from './box.sim.ts'
import { sphere } from './sphere.sim.ts'
import { capsule } from './capsule.sim.ts'
import { hull } from './hull.sim.ts'
import { cylinder } from './cylinder.sim.ts'
import { cone } from './cone.sim.ts'
import { rock } from './rock.sim.ts'
import { crate } from './crate.sim.ts'
import { barrel } from './barrel.sim.ts'
import { ball } from './ball.sim.ts'
import { block } from './block.sim.ts'
import { safe } from './safe.sim.ts'
import file from './grav.scene.json' with { type: 'json' }

export const sim: Sim = {
  scenemanager, loader, box3d, player, start, arena,
  box, sphere, capsule, hull, cylinder, cone, rock,
  crate, barrel, ball, block, safe,
}

export const scene = file as Scene
