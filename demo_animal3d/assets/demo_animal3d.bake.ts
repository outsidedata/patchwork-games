// demo_animal3d's bake, `yarn bake demo_animal3d` (core's `scripts/bake.ts`): every built file the scene's catalogue
// names, written where the catalogue reads it. None of them is committed (the games repo's `.gitignore`).
//   checker.png           the floor's checkerboard, drawn by `checker.mjs`
//   items/<animal>.glb, items/<animal>.item.json
//                         every animal of `demo_animal3d.items.json`, a rigged animal of the library's pro-ng kit
//                         (`animals/rigged/<animal>`), by the bake's `items` tool, each listed in the scene's catalogue
//                         and `world.item3d.items`, an earlier bake's taken out first
//   main.looks.json, looks/
//                         the scene's one looks file and its pictures, by the `looks` tool, of every material the
//                         animals are drawn in, its pictures' stack in the scene's catalogue
//   <animal>.rig.json     each animal's rig (`rigs`): its one clip, its row's clip in the scene (its kit default verb),
//                         measured, its `still` role; the animal the movement scene plays (its `player` kind's item)
//                         also every clip of its item named by a gait verb of `demo_animal3d.gaits.json`, each a loop
//                         gear anim picks by speed,
//                         but for a take that carries the body nowhere, which is left out
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import * as THREE from 'three'
import { measured, type Measure } from '#plugins/animal3d/animal3d.bake.ts'
import { unpack } from '#plugins/supershader3d/supershader3d.glb.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')
const URL = '/games/demo_animal3d/assets/'
const SCENE = path.join(here, '..', 'main.scene.json')

// Every animal's rig: the one clip it plays, its row's clip in the scene, looping as the item says, its still role,
// and anim's table of it measured off its glb by animal3d's measure, on the bones `demo_animal3d.measure.json` names for it.
// The bones animal3d's measure needs for an animal `demo_animal3d.measure.json` has none for, read off its glb at rest:
// `front` its head, `back` its pelvis or hips, `feet` the lowest bone in each corner round the hips (left or right,
// ahead or behind) within the lowest 15% of its height, `planted` 2% of its height. Written into the file, where it
// stays as it is from then on and can be changed by hand.
const NOT_A_FOOT = /^(bones|rootnode_0|rl_boneroot|n_all|locator|reference|root|rootmotion)$|tail|jaw|tongue|ear|wing|fin|belly|xtra|flipper|twist|nub|end$/i
async function bonesOf(animal: string): Promise<Measure> {
  const u = await unpack(new Uint8Array(fs.readFileSync(path.join(here, 'items', `${animal}.glb`))))
  const bones = u.skin?.bones
  if (!bones) throw new Error(`demo_animal3d's bake: the item ${animal} has no skin`)
  const world: THREE.Matrix4[] = []
  for (const b of bones) {
    const local = new THREE.Matrix4().compose(new THREE.Vector3(...b.translation), new THREE.Quaternion(...b.rotation), new THREE.Vector3(...b.scale))
    world.push(b.parent < 0 ? local : world[b.parent].clone().multiply(local))
  }
  const at = world.map(w => new THREE.Vector3().setFromMatrixPosition(w))
  const names = bones.map(b => b.name.replace(/^\S+ /, ''))
  const body = names.map((_, i) => i).filter(i => !NOT_A_FOOT.test(names[i]))
  const low = Math.min(...body.map(i => at[i].y)), tall = Math.max(...body.map(i => at[i].y)) - low
  const named = (re: RegExp) => names.findIndex(n => re.test(n) && !/twist|end|nub|null|target|ik|pole|roll|nose|neck/i.test(n))
  const front = named(/head/i), back = named(/pelvis|hips?$/i)
  if (front < 0 || back < 0) throw new Error(`demo_animal3d's bake: ${animal} has no bone named head, pelvis or hips; name its front and back in demo_animal3d.measure.json. Its bones: ${names.join(', ')}`)
  const ahead = new THREE.Vector3(at[front].x - at[back].x, 0, at[front].z - at[back].z).normalize()
  const left = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), ahead)
  const corner: Record<string, number> = {}
  for (const i of body.filter(i => at[i].y < low + 0.15 * tall)) {
    const d = at[i].clone().sub(at[back])
    if (Math.abs(d.dot(left)) < 0.02 * tall) continue
    const k = (d.dot(left) > 0 ? 'L' : 'R') + (d.dot(ahead) > 0.15 * tall ? 'F' : 'B')
    if (corner[k] === undefined || at[i].y < at[corner[k]].y - 1e-4) corner[k] = i
  }
  return { front: names[front], back: names[back], feet: Object.keys(corner).sort().map(k => names[corner[k]]), planted: +(0.02 * tall).toFixed(3), rows: 240 }
}

export async function rigs(clipsOf: Record<string, Record<string, { animation?: string; loop?: boolean }>>) {
  const read = (file: string) => JSON.parse(fs.readFileSync(path.join(here, file), 'utf8'))
  const rows: Record<string, { clip: string }> = JSON.parse(fs.readFileSync(SCENE, 'utf8')).prefabs
  const measures: Record<string, Measure> = read('demo_animal3d.measure.json')
  const gaits: string[] = read('demo_animal3d.gaits.json')
  const played: string = JSON.parse(fs.readFileSync(path.join(here, '..', 'movement.scene.json'), 'utf8')).world.anim.kinds.player.item
  for (const animal of Object.keys(clipsOf)) if (!measures[animal]) {
    measures[animal] = await bonesOf(animal)
    console.log(`${animal}: bones picked into demo_animal3d.measure.json`, JSON.stringify(measures[animal]))
  }
  fs.writeFileSync(path.join(here, 'demo_animal3d.measure.json'), JSON.stringify(Object.fromEntries(Object.entries(measures).sort()), null, 1) + '\n')
  for (const [animal, clips] of Object.entries(clipsOf)) {
    const idle = rows[animal].clip, m = measures[animal]
    const gears = animal === played ? gaits.filter(g => clips[g] && g !== idle) : []
    const all = await measured(animal, path.join(here, 'items', `${animal}.glb`), Object.fromEntries([idle, ...gears].map(c => [c, clips[c]])), m)
    // a gait whose take carries the body nowhere (no tracks, or walked on the spot) is no gear: anim refuses it
    const table = Object.fromEntries(Object.entries(all).filter(([c, t]) => !gears.includes(c) || (t.dur > 0 && Math.hypot(t.forward, t.left) > 0)))
    for (const c of Object.keys(all)) if (!table[c]) console.log(`${animal}: its ${c} carries it nowhere, left out`)
    const rig = {
      clips: Object.fromEntries(Object.keys(table).map(c => [c, { loop: clips[c].loop ?? false, ...(gears.includes(c) ? { gear: 0 } : {}), stance: 'land' }])),
      roles: { still: 'idle' },
      stances: { land: { idle } },
      table,
    }
    fs.writeFileSync(path.join(here, `${animal}.rig.json`), JSON.stringify(rig) + '\n')
    console.log(`${animal}: ${Object.keys(table).length} clips measured`)
  }
}

export default async ({ items, looks }: Tools) => {
  execFileSync(process.execPath, [path.join(here, 'checker.mjs')], { stdio: 'inherit' })

  const built = await items({ sheet: path.join(here, 'demo_animal3d.items.json'), out: path.join(here, 'items') })
  fs.rmSync(path.join(here, 'looks'), { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(here, 'main.looks.json'), pictures: path.join(here, 'looks') })
  console.log('wrote', path.relative(root, path.join(here, 'main.looks.json')), `${made.materials.length} materials`)

  await rigs(Object.fromEntries(Object.entries(built.items).map(([item, side]) => [item, side.clips.things[0].clips])))

  const scene = JSON.parse(fs.readFileSync(SCENE, 'utf8'))
  const assets: Record<string, { url: string }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(`${URL}items/`) || a.url.startsWith(`${URL}looks/`)) delete assets[asset]
  scene.world.item3d = { ...scene.world.item3d, items: {} }
  for (const item of Object.keys(built.items)) {
    assets[`${item}-glb`] = { type: 'binary', url: `${URL}items/${item}.glb`, preload: true } as never
    assets[`${item}-item`] = { type: 'json', url: `${URL}items/${item}.item.json`, preload: true } as never
    scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
  }
  if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${URL}looks/${made.stack.file}`, preload: true } as never
  fs.writeFileSync(SCENE, JSON.stringify(scene, null, 2) + '\n')
  console.log('wrote', path.relative(root, SCENE), `${Object.keys(built.items).length} items`)
}
