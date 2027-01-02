// demo_robots3d's bake, `yarn bake demo_robots3d`: every low-poly robot of the library (pro-ng's `kit/lowpoly/robots`), and the scene they
// are in. A robot made in the library is in the game at the next bake, with nothing written here. It writes
//   items/<robot>.glb, .item.json     each robot's model and sidecar, by the bake's `items` tool
//   machines/<robot>.machine.json     its machine as mech3d reads it, copied as the library has it. Its joints are named
//                                     `<robot>/<joint>`, so the item is named as the robot is
//   robots.looks.json                 the looks of them all, by the `looks` tool
//   robots.json                       each robot's definition (`robot.sim.ts`), from the library's `yarn lowpoly:robot entry`
//   ../main.scene.json                the whole scene: the catalogue, the floor, and a place for each robot
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import type { Tools } from '#scripts/bake.ts'

// the robot the seat drives as the demo opens
const FIRST = 'tin_robot'
const here = import.meta.dirname, url = '/games/demo_robots3d/assets'
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'))
const write = (file: string, what: unknown) => { fs.writeFileSync(file, JSON.stringify(what, null, 1) + '\n'); console.log('wrote', path.relative(process.cwd(), file)) }
const round = (v: number) => Math.round(v * 1000) / 1000

// A model with the library's whole list of materials taken out of it: an item's sidecar names the ones it has, and the list is a megabyte
// and more in every one of them.
function lighter(file: string) {
  const was = fs.readFileSync(file), long = was.readUInt32LE(12), gltf = JSON.parse(was.toString('utf8', 20, 20 + long))
  const kit = gltf.nodes.find((n: { name: string }) => n.name === 'pro-ng').extras.kit
  kit.materials = []
  let text = JSON.stringify(gltf)
  while (Buffer.byteLength(text) % 4) text += ' '
  const json = Buffer.from(text), rest = was.subarray(20 + long), head = Buffer.from(was.subarray(0, 20))
  head.writeUInt32LE(20 + json.length + rest.length, 8)
  head.writeUInt32LE(json.length, 12)
  fs.writeFileSync(file, Buffer.concat([head, json, rest]))
}

type Entry = { kind: string; about: string; goes: string; pace: number[]; size: { high: number; wide: number; long: number }; walker: Record<string, number>; skins: string[]; words: string[] }

export default async ({ items, looks, scratch, library }: Tools) => {
  const kit = path.join(library, 'pro-ng/kit/lowpoly/robots')
  const entries: Record<string, Entry> = JSON.parse(await new Promise<string>((done, fail) => execFile('python3', [path.join(library, 'pro-ng/lowpoly_robot.py'), 'entry'], { maxBuffer: 1 << 26 }, (e, out, err) => (e ? fail(new Error(out + err)) : done(out)))))
  const names = Object.keys(entries).sort((a, b) => entries[a].size.high - entries[b].size.high)

  const sheet = path.join(scratch('robots'), 'robots.items.json')
  fs.mkdirSync(path.dirname(sheet), { recursive: true })
  fs.writeFileSync(sheet, JSON.stringify({ items: Object.fromEntries(names.map(n => [n, { kind: entries[n].kind, keys: {} }])) }))
  for (const folder of ['items', 'machines']) { fs.rmSync(path.join(here, folder), { recursive: true, force: true }); fs.mkdirSync(path.join(here, folder)) }
  const built = await items({ sheet, out: path.join(here, 'items') })
  for (const n of names) lighter(path.join(here, 'items', `${n}.glb`))
  await looks({ materials: built.materials, out: path.join(here, 'robots.looks.json'), pictures: path.join(here, 'looks') })
  const machines = Object.fromEntries(names.map(n => [n, read(path.join(kit, n, `${n}.machine.json`))]))
  for (const n of names) fs.copyFileSync(path.join(kit, n, `${n}.machine.json`), path.join(here, 'machines', `${n}.machine.json`))

  // where a joint's point is in the machine's own frame, as it rests: every joint of a robot's hangs straight, and its first is turned about
  const restOf = (m: any, { joint, at = [0, 0, 0] }: { joint: string; at?: number[] }) => {
    let p = [...at]
    for (let j = m.joints[joint]; j?.parent; j = m.joints[j.parent]) p = p.map((v, i) => v + j.at[i])
    return [-p[0], p[1], -p[2]]
  }
  const defs: Record<string, unknown> = {}
  for (const n of names) {
    const e = entries[n], limbs = Object.entries<any>(machines[n].limbs), big = Math.max(e.size.wide, e.size.long)
    const hands = limbs.filter(([, l]) => l.grip).map(([name]) => name), armed = new Set(limbs.flatMap(([, l]) => (l.grip ? [l.grip.arm] : [])))
    const tools = limbs.filter(([name, l]) => l.reach && !armed.has(name)).map(([name, l]) => {
      const at = restOf(machines[n], l.tip), root = restOf(machines[n], { joint: l.joints[0] }), long = Math.hypot(...at.map((v, i) => v - root[i]))
      return { limb: name, at: at.map((v, i) => round(v + (root[i] - v) * 0.15)), by: round(long * 0.16) }
    })
    defs[n] = { about: e.about, goes: e.goes, pace: e.pace, size: e.size, hands, tools, round: round(Math.max(1.1 * big, e.pace[0] * 1.1)) }
  }
  write(path.join(here, 'robots.json'), defs)

  // a place for each, the small ones in front, each row as wide as the floor lets it be
  const WIDE = 46, actors: unknown[] = [], spots: Record<string, number[]> = {}
  let x = -WIDE / 2, z = 0, deep = 0
  for (const n of names) {
    const { round: r, size } = defs[n] as { round: number; size: { wide: number; long: number } }, cell = 2 * (entries[n].goes === 'stand' ? 0 : r) + Math.max(size.wide, size.long) + 0.8
    if (x + cell > WIDE / 2) { x = -WIDE / 2; z -= deep; deep = 0 }
    spots[n] = [round(x + cell / 2), 0, round(z - cell / 2)]
    x += cell
    deep = Math.max(deep, cell)
  }
  const floor = Math.ceil(Math.max(WIDE, deep - z) + 40), middle = round((z - deep) / 2)
  // in front of them all: a hill, stairs, and canisters on posts for a hand to take
  actors.push({ is: 'floor', pos: [0, 0, middle], yaw: 0 }, { is: 'hill', pos: [-14, 0.84, 9], yaw: 0 }, { is: 'top', pos: [-14, 0, 14.9], yaw: 0 })
  for (let i = 0; i < 6; i++) actors.push({ is: `step${i + 1}`, pos: [-14, 0, round(18 + i * 0.6)], yaw: 0 })
  const STANDS = [[0.45, 0.03, 0.14], [0.75, 0.035, 0.16], [1.0, 0.04, 0.2], [1.3, 0.05, 0.24], [3.2, 0.2, 0.9]]
  const shapes: Record<string, unknown> = {}, things: Record<string, unknown> = {}
  STANDS.forEach(([high, r, tall], i) => {
    shapes[`post${i + 1}`] = { shape: { box: { size: [r * 5, high, r * 5] } }, look: { colour: '#7d8a92', roughness: 0.8 } }
    shapes[`canister${i + 1}`] = { shape: { cylinder: { radius: r, height: tall } }, look: { colour: '#dd7226', roughness: 0.5, sides: 16 } }
    things[`canister${i + 1}`] = { cylinder: { radius: r, height: tall }, hold: [0, tall / 2, 0], up: [0, 1, 0] }
    for (let j = 0; j < 3; j++) {
      const at = [round(4 + i * 3 + (i === 4 ? 3 : 0)), 0, round(6 + j * 3)]
      actors.push({ is: `post${i + 1}`, pos: at, yaw: 0 }, { is: `canister${i + 1}`, pos: [at[0], high, at[2]], yaw: 0 })
    }
  })
  for (const n of names) {
    const r = entries[n].goes === 'stand' ? 0 : (defs[n] as { round: number }).round
    actors.push({ is: n, pos: [spots[n][0], 0, round(spots[n][2] + r)], yaw: 0, home: spots[n] })
  }
  const stone = (size: number[], colour: string) => ({ shape: { box: { size } }, look: { colour, roughness: 0.85, map: 'checker', scale: 2 } })
  const asset = (type: string, file: string) => ({ type, url: `${url}/${file}`, preload: true })
  const walkers = Object.fromEntries(names.map(n => [n, { ...entries[n].walker, accel: round(Math.max(3, entries[n].pace[1] * 3)), turnRate: 6, turnMax: round(Math.min(4, 4 / Math.sqrt(Math.max(1, entries[n].size.high / 2)))), gravity: 14, jumpH: 0, maxSlope: 0.5, slopeBand: 0.05, slide: 2, wade: 1, seekSpeed: 1 }]))
  const row = { driven: false, t: 0, pos: [0, 0, 0], yaw: 0, vel: [0, 0, 0], want: [0, 0], face: null, jump: false, grounded: true, sliding: false, speed: 0, stick: [0, 0], run: false, heading: 0, pitch: 0, kneeling: false, kneel: 0, collapsed: false, limbs: {} }
  const flat = { pos: [0, 0, 0], yaw: 0 }
  const kinds = {
    floor: { shape: { plane: { size: [floor + 20, floor + 20] } }, look: { colour: '#dfe2e6', roughness: 0.85, map: 'checker', scale: 2, thick: 0.25 } },
    hill: { shape: { plane: { size: [5, 7], tilt: 0.24 } }, look: { colour: '#8fb07a', roughness: 0.85, map: 'checker', scale: 2, thick: 0.15 } },
    top: stone([5, 1.68, 5], '#a9bd8c'),
    ...Object.fromEntries([1.44, 1.2, 0.96, 0.72, 0.48, 0.24].map((h, i) => [`step${i + 1}`, stone([5, h, 0.6], i % 2 ? '#b9a98c' : '#a89878')])),
    ...shapes,
  }
  write(path.join(here, '../main.scene.json'), {
    world: {
      loader: {
        mods: { shaders: 'render3d' },
        assets: {
          robots: asset('json', 'robots.json'), looks: asset('json', 'robots.looks.json'), checker: { ...asset('texture', 'checker.webp'), wrap: 'repeat', anisotropy: 8 },
          ...Object.fromEntries(names.flatMap(n => [[`${n}-glb`, asset('binary', `items/${n}.glb`)], [`${n}-item`, asset('json', `items/${n}.item.json`)], [`${n}-machine`, asset('json', `machines/${n}.machine.json`)]])),
        },
      },
      supershader3d: { looks: 'looks' },
      item3d: { items: Object.fromEntries(names.map(n => [n, { glb: `${n}-glb`, file: `${n}-item` }])) },
      shapes3d: { kinds, square: 2 },
      solids: { kinds: {}, mods: { models: 'shapes3d' } },
      walker: { kinds: walkers, mods: { behaviors: 'shapes3d' } },
      chasecamera3d: { radius: 0.1, step: 0.5, mods: { reach: ['shapes3d'] } },
      mech3d: { kinds: Object.fromEntries(names.map(n => [n, { machine: `${n}-machine` }])), things, mods: { behaviors: ['mech3d', 'robot3d'], skins: ['item3d', 'robot3d'], land: 'shapes3d', grasps: ['shapes3d'] } },
    },
    plugins: ['loader', 'scenemanager', 'player', 'supershader3d', 'item3d', 'solids', 'robot3d', 'mech3d', 'environment3d', 'render3d', 'chasecamera3d', 'stats'],
    seats: 1,
    prefabs: {
      engine: { dt: 1 / 60, width: 1280, height: 720 },
      scenemanager: { out: {} },
      render3d: { camera: { fov: 50, near: 0.05, far: 400, at: [0, 3, 8], look: [0, 1, 0] }, pixelRatio: 1, tone: 'neutral', exposure: 1, shadows: 'soft', background: '#b9cfe2' },
      environment3d: { sun: { at: [40, 70, 50], color: '#fff1dc', power: 2.8, shadow: { map: 4096, half: 16, near: 1, far: 200, distance: 80, bias: -0.0004, normalBias: 0.02 } }, sky: { color: '#cfe0f2', ground: '#a8a296', power: 2.2 } },
      player: { seat: 0, drives: FIRST, taken: false, pos: [0, 0, 0], stick: [0, 0], run: false, orbit: [0, 0], heading: 0, pitch: 0, round: 0, far: 2.6, lift: 1, look: { yaw: 0, pitch: 0, dist: 4 } },
      ...Object.fromEntries(Object.keys(kinds).map(k => [k, flat])),
      ...Object.fromEntries(names.map(n => [n, { ...row, home: null }])),
    },
    actors: [{ is: 'scenemanager' }, { is: 'loader' }, ...actors],
  })
}
