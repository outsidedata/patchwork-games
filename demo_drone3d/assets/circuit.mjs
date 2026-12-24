// Writes `circuit.actors.json`, what stands on the circuit, from the list of gates below, each on the land of
// `hills.json`. Run from the repo's root:
//   node --experimental-strip-types games/demo_drone3d/assets/circuit.mjs
// A gate is `[x, z, lift]`: `lift` metres from the highest land on its way in and out to the bottom of its
// opening, so no hill stands in front of it. It is flown the
// way that lies between the way in from the gate before it and the way out to the gate after. Its frame is two
// posts sunk into the land and a bar above the opening and one below, at the sizes the scene's
// `world.shapes3d.kinds` gives, round the opening the `gate` definition gives.
import { readFileSync, writeFileSync } from 'node:fs'
import { landOf } from '#plugins/terrain3d/terrain3d.sim.ts'

const GATES = [
  [0, 0, 0.5], [45, 10, 0.5], [85, -10, 3], [115, -50, 0.5], [105, -95, 6], [65, -115, 0.5],
  [25, -95, 0.5], [-10, -120, 4], [-55, -115, 0.5], [-85, -80, 8], [-70, -35, 0.5], [-40, -5, 2],
]
// Poles on the inside of the turns.
const FLAGS = [[84, -32], [90, -88], [6, -100], [-66, -88], [-62, -18]]
// Metres in front of the first gate the drone starts.
const RUN = 15
// Metres before and after each gate its way is clear of the land.
const CLEAR = 12

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'))
const land = landOf(read('hills.json'))
const [wide, tall] = read('demo_drone3d.json').gate.size
const kinds = read('../main.scene.json').world.shapes3d.kinds
const [thick, long] = kinds.post.shape.box.size
const round = v => Math.round(v * 1000) / 1000
const unit = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az); return [(bx - ax) / l, (bz - az) / l] }

const actors = []
GATES.forEach(([x, z, lift], order) => {
  const into = unit(GATES.at(order - 1), [x, z]), out = unit([x, z], GATES[(order + 1) % GATES.length])
  const yaw = round(Math.atan2(into[0] + out[0], into[1] + out[1]))
  const across = [Math.cos(yaw), -Math.sin(yaw)]
  const feet = [-1, 1].map(s => [x + (across[0] * s * (wide + thick)) / 2, z + (across[1] * s * (wide + thick)) / 2])
  const under = Array.from({ length: 2 * CLEAR + 1 }, (_, i) => land.height(x + Math.sin(yaw) * (i - CLEAR), z + Math.cos(yaw) * (i - CLEAR)))
  const low = Math.max(...under, ...feet.map(([fx, fz]) => land.height(fx, fz))) + lift
  actors.push({ is: 'gate', order, pos: [x, low + tall / 2, z].map(round), yaw })
  for (const [fx, fz] of feet) actors.push({ is: 'post', pos: [fx, low + tall - long, fz].map(round), yaw })
  for (const y of [low - thick, low + tall]) actors.push({ is: 'bar', pos: [x, y, z].map(round), yaw })
  if (order === 0) {
    const at = [x - Math.sin(yaw) * RUN, z - Math.cos(yaw) * RUN]
    actors.push({ is: 'start', slot: 0, pos: [at[0], Math.max(low + tall / 2, land.height(...at) + 2), at[1]].map(round), yaw })
  }
})
for (const [x, z] of FLAGS) actors.push({ is: 'flag', pos: [x, land.height(x, z), z].map(round), yaw: 0 })
writeFileSync(new URL('circuit.actors.json', import.meta.url), `[\n${actors.map(a => `  ${JSON.stringify(a)}`).join(',\n')}\n]\n`)
