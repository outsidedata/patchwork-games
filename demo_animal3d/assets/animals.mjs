// Fills demo_animal3d with every rigged animal of the library's pro-ng kit (`pro-ng/kit/animals/rigged/`, an animal a
// kind with a `<animal>.studio.defaults.json`): `node games/demo_animal3d/assets/animals.mjs`, then `yarn bake
// demo_animal3d`. It writes:
//   demo_animal3d.items.json    each animal an item of its kit kind, on its kit defaults, playing none
//   demo_animal3d.animals.json  each animal's idle: its kit default `Playing`, or for an animal whose default is none,
//                               the clip `demo_animal3d.stand.json` names
//   demo_animal3d.json          each animal's definition (animal3d's `animal`, npc3d with no behaviours), the eye's kept
//   ../main.scene.json          each animal's rig in the catalogue, its walker and anim kind, its row, and one actor
//                               of it, side by side in rows of COLUMNS, GAP metres apart; the rest of the scene kept
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const here = import.meta.dirname
const library = process.env.PATCHWORK_LIBRARY ?? path.join(os.homedir(), 'patchwork-library')
const kit = path.join(library, 'pro-ng', 'kit', 'animals', 'rigged')
const URL = '/games/demo_animal3d/assets/'
const COLUMNS = 12, GAP = 7
const write = (file, o) => fs.writeFileSync(file, JSON.stringify(o, null, 1) + '\n')
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))

const { stand, skip } = read(path.join(here, 'demo_animal3d.stand.json'))
const animals = fs.readdirSync(kit).filter(f => f.endsWith('.studio.defaults.json')).map(f => f.replace('.studio.defaults.json', '')).filter(a => !skip.includes(a)).sort()

const items = {}, idles = {}
for (const a of animals) {
  const keys = read(path.join(kit, `${a}.studio.defaults.json`))
  const idle = keys.Playing === 'none' ? stand[a] : keys.Playing
  if (!idle) throw new Error(`animals.mjs: ${a}'s kit default Playing is none and demo_animal3d.stand.json names no clip for it`)
  idles[a] = { idle }
  items[a] = { kind: `animals/rigged/${a}`, keys: { ...keys, Playing: 'none' } }
}
write(path.join(here, 'demo_animal3d.items.json'), { picture: 256, items })
write(path.join(here, 'demo_animal3d.animals.json'), idles)

const defsFile = path.join(here, 'demo_animal3d.json')
const defs = { player: read(defsFile).player }
for (const a of animals) defs[a] = {
  body: 'animal', radius: 0.4, tall: 1, arrive: 0.5, stall: { speed: 0.2, time: 1.5 },
  tilt: { along: 0.5, across: 0.25, ease: 8 }, lays: { pitch: 1, roll: 1 },
  sight: { eye: 0.8, at: 0.5, cone: 160, range: 10, kinds: [] }, look: { rate: 3, reach: 0 },
  notice: { time: 1, fall: 1 }, memory: 1, think: 30, stay: 1.5, whim: 1, react: [0.3, 1],
}
write(defsFile, defs)

const sceneFile = path.join(here, '..', 'main.scene.json')
const scene = read(sceneFile)
const w = scene.world
const reads = { pos: 'pos', yaw: 'yaw', vel: 'vel', grounded: 'grounded', limp: 'limp' }
const walk = { radius: 0.4, height: 1, accel: 6, turnRate: 5, turnMax: 5, gravity: 9.8, jumpH: 0, step: 0.5, maxSlope: 0.8, slopeBand: 0.1, slide: 2, wade: 0, span: 0.3, probe: 0.6, seekSpeed: 1 }
const row = {
  pos: [0, 0, 0], to: [0, 0, 0], yaw: 0, vel: [0, 0, 0], grounded: true, sliding: false, speed: 0, want: [0, 0], face: null,
  jump: false, side: 0, turned: 0, rig: 'land', limp: false, rest: null, goal: null, stalled: 0, gap: null, pitch: 0, roll: 0,
  look: 0, gaze: null, seen: [], noticing: {}, facts: [], doing: '', until: 0, wake: 0, arrived: false, told: null,
  route: null, since: 0, walking: false, pace: 0,
}
// an earlier fill's animals out first: their rigs, kinds, rows and actors
const before = Object.keys(w.anim.kinds)
for (const [k, v] of Object.entries(w.loader.assets)) if (v.url.startsWith(URL) && v.url.endsWith('.rig.json')) delete w.loader.assets[k]
for (const a of before) delete scene.prefabs[a]
scene.actors = scene.actors.filter(x => !before.includes(x.is))
w.walker.kinds = {}
w.anim.kinds = {}
const rows = Math.ceil(animals.length / COLUMNS)
animals.forEach((a, i) => {
  w.loader.assets[`${a}-rig`] = { type: 'json', url: `${URL}${a}.rig.json`, preload: true }
  w.walker.kinds[a] = walk
  w.anim.kinds[a] = { rig: `${a}-rig`, item: a, fade: 0.3, reads }
  scene.prefabs[a] = { ...row, body: a, clip: idles[a].idle }
  const at = [(i % COLUMNS - (COLUMNS - 1) / 2) * GAP, 0, (Math.floor(i / COLUMNS) - (rows - 1) / 2) * GAP]
  scene.actors.push({ is: a, pos: at, to: [...at], yaw: Math.PI })
})
fs.writeFileSync(sceneFile, JSON.stringify(scene, null, 2) + '\n')
console.log(`demo_animal3d: ${animals.length} animals, ${rows} rows of ${COLUMNS}`)
