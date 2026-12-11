// demo_closeup3d's bake, `yarn bake demo_closeup3d` (core's `scripts/bake.ts`): stronghold's winterfell tavern, built by
// world3d's `bakePlaces` (`plugins/world3d/world3d.bake.ts`) into `tavern/` and listed in `tavern.scene.json`'s
// catalogue, as demo_world3d bakes it (`games/demo_world3d/assets/demo_world3d.bake.ts`, which says what each file is),
// and the bodies' clips by anim's `bakeRig`.
import path from 'node:path'
import fs from 'node:fs'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'
import { bakePlaces, type Place } from '#plugins/world3d/world3d.bake.ts'

const here = import.meta.dirname
const rig = path.join(here, 'player.rig.json')
export const PLACES: Place[] = [
  { stronghold: 'winterfell/tavern', folder: 'tavern', scene: 'tavern.scene.json', field: 'tavern/tavern.field.json', overrides: 'tavern/tavern.overrides.json' },
]
export const GAME = { assets: here, url: '/games/demo_closeup3d/assets/', verbs: path.join(here, 'demo_closeup3d.verbs.json'), rig }

export default async (tools: Tools) => {
  await bakePlaces(tools, GAME, PLACES, process.argv[3])
  await bakeRig(tools, { rig, into: here, merge: true })
  await bakeVault(tools)
}

// The vault's safe and its looks: every item of `demo_closeup3d.items.json` built by the `items` tool into `items/`, then
// the vault's one looks file, `vault.looks.json`, of the items' materials, its pictures in `looks/` and their stack
// listed in `vault.scene.json`'s catalogue, the entries of an earlier bake taken out first.
async function bakeVault({ items, looks }: Tools) {
  const built = await items({ sheet: path.join(here, 'demo_closeup3d.items.json'), out: path.join(here, 'items') })
  fs.rmSync(path.join(here, 'looks'), { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(here, 'vault.looks.json'), pictures: path.join(here, 'looks') })
  const url = '/games/demo_closeup3d/assets/looks/'
  const sceneFile = path.join(here, '..', 'vault.scene.json')
  const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'))
  const assets: Record<string, { url: string }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(url)) delete assets[asset]
  if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${url}${made.stack.file}`, preload: true } as { url: string }
  fs.writeFileSync(sceneFile, JSON.stringify(scene, null, 2) + '\n')
}
