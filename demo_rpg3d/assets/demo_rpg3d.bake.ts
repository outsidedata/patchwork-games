// demo_rpg3d's bake, `yarn bake demo_rpg3d` (core's `scripts/bake.ts`): every file the gym's catalogue names
// but the definitions, written beside this file. The place's files and its pictures are made by the library's
// stronghold build (`stronghold/build.mjs`: the solver's run, compiled into a pro-ng scene, then pro-ng's steps: the
// textures, the cut, the pack and the ways), run on core's Blender, and copied in. The place is world3d's
// (`plugins/world3d/world3d.sim.ts`): the bake writes the scene's `world.world3d.place` and an entry of its catalogue
// for each of world3d's parts, `<place>.<part>`, every one `preload`ed, in place of the entries of an earlier bake.
//   castle_walker.glb, castle_woman.glb, smith.glb, priest.glb, old_woman.glb, old_woman_limp.glb
//                 the place's people, drawn by crowd3d, the cast each by the body of their name, each with every clip of `player.rig.json` (idle, walk, run,
//                 jump, the torch stance's tcidle, tcwalk, tcrun, tcjump, and every clip the crowd files' verbs play)
//                 baked onto it by anim's export
//                 (`bakeRig`, `plugins/anim/anim.bake.ts`). crowd3d plays idle, walk and run; anim plays by the table
//                 the export measures on castle_walker, the rig's first body, written back into the rig in
//                 the rig's own layout (`bakeRig`).
//   xbot.glb, xbot.rig.baked.json, xbot.motion3d.baked.json
//                 the gym's hero, as demo_motion3d bakes it: Mixamo's X Bot with every clip of `xbot.rig.json`,
//                 the rig's measures, and each clip's offsets from `xbot.motion3d.json` (`motion3d.offsets.ts`)
//   zombie.glb, zombie_man.glb, barrow_king.glb
//                 the gym's mobs' bodies, the files `zombie.rig.json`'s `bodies` name, each with every
//                 clip of `zombie.rig.json` (the Scary
//                 Zombie pack's idle, walk, run, death and attack, the Not So Scary pack's hit reaction) baked onto it by
//                 anim's export, its table written back into the rig
// The rig's clips are read from ~/troupe-collection, its bodies from the paths its `bodies` give.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'
import { bakePlaces, type Place } from '#plugins/world3d/world3d.bake.ts'
import { create_overrides } from '#plugins/rpg3d/rpg3d.overrides.ts'

// the gym: the library's stronghold solver rpg3d on the gym's land, its people given their class and record by the
// overrides the gym's rpg3d file makes (`plugins/rpg3d/rpg3d.overrides.ts`)
const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')
export const PLACES: Place[] = [
  { stronghold: 'rpg3d', folder: 'gym', scene: 'gym.scene.json', field: 'gym/gym.field.json', at: [0, 0], overrides: 'gym/gym.overrides.json' },
]
export default async (tools: Tools) => {
  fs.writeFileSync(path.join(here, 'gym/gym.overrides.json'), JSON.stringify(create_overrides(JSON.parse(fs.readFileSync(path.join(here, 'gym/gym.rpg3d.json'), 'utf8'))), null, 2) + '\n')
  await bakePlaces(tools, { assets: here, url: '/games/demo_rpg3d/assets/', verbs: path.join(here, 'gym/gym.verbs.json'), rig: path.join(here, 'player.rig.json') }, PLACES, process.argv[3])
  await bakeRig(tools, { rig: path.join(here, 'player.rig.json'), into: here, merge: true })

  // the gym's hero, copied from demo_motion3d's bake: Mixamo's X Bot with every clip of `xbot.rig.json` baked onto
  // it, the rig's measures, and each clip's offsets from `xbot.motion3d.json`
  const xrig = path.join(here, 'xbot.rig.json')
  await bakeRig(tools, { rig: xrig, into: here, merge: false, baked: path.join(here, 'xbot.rig.baked.json') })
  execFileSync(process.execPath, ['--experimental-strip-types', path.join(root, 'plugins', 'motion3d', 'motion3d.offsets.ts'), xrig, path.join(here, 'xbot.motion3d.json')], { stdio: 'inherit' })

  // the gym's mobs: the zombie, the zombie man and the barrow king with every clip of `zombie.rig.json` baked onto each by anim's export, and the table, measured on the first, written back into
  // the rig
  await bakeRig(tools, { rig: path.join(here, 'zombie.rig.json'), into: here, merge: true })
}
