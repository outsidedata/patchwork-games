// demo_drive3d's bake, `yarn bake demo_drive3d` (core's `scripts/bake.ts`): the library's low-poly cars that the scenes' car sheets name in
// `look` (`world.drive3d.cars.<car>.look`), each one of `pro-ng/kit/lowpoly/automobiles/cars`. To drive another, name it there and bake.
//   cars/<car>/body.glb, wheel-front.glb, wheel-rear.glb   the car's body with its rig and its steering wheel, and a right wheel of each
//                       axle (drive3d turns it round for the left), with the looks file of each beside it, `.looks.json`
//   cars.json           the table drive3d reads (`world.drive3d.models`, `plugins/drive3d/drive3d.model.ts`): where each car's wheels stand,
//                       how far they steer and its springs give, and its lamps, all as the library gives them
//   kit.looks.json      the looks file every scene draws with: each material of every car, each lamp with its lit twin
// and the catalogue's entries for them, in `demo_drive3d.scene.json`, which every scene takes.
//
// The library prints what a car is made of (`lowpoly_car.py entry`), and its `procedural.py` cuts each piece in Blender and its `pack.mjs`
// packs it. The packed glb carries a table of every material in the library, which nothing reads in a game, so it is taken out.
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import type { Material, Tools } from '#scripts/bake.ts'
import type { Composed } from '#scripts/pack-looks.ts'
import type { Model } from '#plugins/drive3d/drive3d.model.ts'

type Building = { kind: string; name: string; [key: string]: unknown }
type Entry = {
  vehicle: {
    axles: { at: number; track: number; steered: boolean; wheel: { radius: number }; spring: { sag: number; travel: number } }[]
    steering: { angle: number }
    look: { model: { at: number[] }; lock: number; rig: string; lamps: Partial<Model['lamps']> }
  }
  scenes: Record<string, { buildings: Building[] }>
}

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')
const SCENE = path.join(here, '..', 'demo_drive3d.scene.json')
const ENDS = ['front', 'rear']
const MOST = 1 << 27 // bytes a tool may print

const run = (command: string, args: string[]) => new Promise<string>((done, fail) =>
  execFile(command, args, { maxBuffer: MOST }, (e, stdout, stderr) => (e ? fail(new Error(`${stdout}${stderr}`)) : done(stdout))))
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'))
const round = (v: number) => Math.round(v * 1e4) / 1e4

// Every car the scenes' sheets name.
function named() {
  const { scenes } = read(SCENE).prefabs.scenemanager as { scenes: Record<string, { file: string }> }
  const looks = Object.values(scenes).flatMap(s => Object.values(read(path.join(here, '..', s.file)).world.drive3d.cars as Record<string, { look: string }>).map(c => c.look))
  return [...new Set(looks)].filter(l => l !== 'wire').sort()
}

export default async ({ blender, scratch, library, looks }: Tools) => {
  const prong = path.join(library, 'pro-ng')
  const { readGlb, writeGlb } = await import(pathToFileURL(path.join(prong, 'pack.mjs')).href)
  const wrote = (file: string) => console.log('wrote', path.relative(root, file))
  const materials: Record<string, Material> = {}, table: Record<string, Model> = {}, assets: Record<string, unknown> = {}

  // Buildings cut and packed in a scratch folder, which is handed back, their materials added to the scenes'.
  const cut = async (buildings: Building[], key: string) => {
    const out = scratch(key)
    fs.mkdirSync(out, { recursive: true })
    const scene = path.join(out, `${key}.json`)
    fs.writeFileSync(scene, JSON.stringify({ buildings }))
    await blender(['--factory-startup', '--python-exit-code', '1', '--python', path.join(prong, 'procedural.py'), '--', 'file', scene, out])
    await run(process.execPath, [path.join(prong, 'pack.mjs'), path.join(out, `${key}.glb`)])
    const own: Composed = read(path.join(out, `${key}.looks.json`))
    own.materials.forEach((m, id) => {
      const start = `L${id}_`, settings = Object.fromEntries(Object.entries(own.uniforms).filter(([u]) => u.startsWith(start)).map(([u, s]) => [u.slice(start.length), s.value]))
      const material = { look: m.look, settings } as Material
      if (materials[m.name] && JSON.stringify(materials[m.name]) !== JSON.stringify(material)) throw new Error(`${key} draws ${m.name} another way than a car before it`)
      materials[m.name] = material
    })
    return out
  }

  fs.rmSync(path.join(here, 'cars'), { recursive: true, force: true })
  for (const car of named()) {
    const { vehicle: v, scenes }: Entry = JSON.parse(await run('python3', [path.join(prong, 'lowpoly_car.py'), 'entry', car]))
    const folder = path.join(here, 'cars', car)
    fs.mkdirSync(folder, { recursive: true })
    const piece = async (name: string, buildings: Building[]) => {
      const key = `${car}-${name}`, out = await cut(buildings, key), file = path.join(folder, name)
      const { gltf, bin } = readGlb(fs.readFileSync(path.join(out, `${key}.glb`)))
      delete gltf.nodes.find((n: { name: string }) => n.name === 'pro-ng').extras.kit.materials
      fs.writeFileSync(`${file}.glb`, writeGlb(gltf, bin))
      fs.copyFileSync(path.join(out, `${key}.looks.json`), `${file}.looks.json`)
      const url = `/${path.relative(root, file)}`
      assets[key] = { type: 'binary', url: `${url}.glb`, preload: false }
      assets[`${key}-looks`] = { type: 'json', url: `${url}.looks.json`, preload: true }
      wrote(`${file}.glb`)
      return { asset: key, looks: `${key}-looks` }
    }
    // A car's pieces are cut at once. The set holds the car with its lamps lit: cut for its materials alone.
    const [body, ...wheels] = await Promise.all([
      piece('body', scenes.body.buildings),
      ...v.axles.map((_, i) => piece(`wheel-${ENDS[i]}`, scenes[`wheel-${ENDS[i]}-right`].buildings)),
      cut(scenes.set.buildings, `${car}-set`),
    ]) as Model['body'][]
    const axles: Model['axles'] = v.axles.map((a, i) => ({
      at: round(a.at - v.look.model.at[0]), track: a.track, radius: a.wheel.radius, sag: a.spring.sag, travel: a.spring.travel, steered: a.steered, wheel: wheels[i],
    }))
    // A racer has no reverse lamps.
    const { tail = {}, reverse = {} } = v.look.lamps
    table[car] = { body, rig: v.look.rig, lock: v.steering.angle, turns: v.look.lock, axles, lamps: { tail, reverse } }
  }

  // In order of name, since pieces cut at once come in any order.
  const sorted = <T>(it: Record<string, T>) => Object.fromEntries(Object.entries(it).sort(([a], [b]) => (a < b ? -1 : 1)))
  const write = (file: string, what: unknown) => { fs.writeFileSync(file, `${JSON.stringify(what, null, 2)}\n`); wrote(file) }
  write(path.join(here, 'cars.json'), table)
  await looks({ materials: sorted(materials), out: path.join(here, 'kit.looks.json'), pictures: path.join(here, 'looks') })
  wrote(path.join(here, 'kit.looks.json'))

  const scene = read(SCENE), at = '/games/demo_drive3d/assets'
  scene.world.loader = { assets: {
    demo_drive3d: { type: 'json', url: `${at}/demo_drive3d.json`, preload: true },
    cars: { type: 'json', url: `${at}/cars.json`, preload: true },
    'kit-looks': { type: 'json', url: `${at}/kit.looks.json`, preload: true },
    ...sorted(assets),
  } }
  write(SCENE, scene)
}
