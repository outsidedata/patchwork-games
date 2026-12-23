// Writes `arrow.glb`, the arrow demo_archer3d's bow shoots: a carbon shaft, a steel point, a nock and three vanes.
// Its frame, in metres: its tail, the nock the string sits in, at the origin, and the arrow along −z, the way
// archer3d lays it; its `tip` empty is its point. Run with `node games/demo_archer3d/assets/props.mjs`; the game's
// bake runs it.
import { writeFileSync } from 'node:fs'
import path from 'node:path'

const LONG = 0.76, SIDES = 10
// Each part is [colour, triangles], a triangle three points.
// A tube along −z through `rings`, each [z, radius], closed at both ends.
function tube(rings) {
  const out = []
  const p = ([z, r], i) => [Math.cos(i / SIDES * 2 * Math.PI) * r, Math.sin(i / SIDES * 2 * Math.PI) * r, z]
  for (let i = 0; i < SIDES; i++) {
    for (let k = 1; k < rings.length; k++) {
      const a = p(rings[k - 1], i), b = p(rings[k - 1], i + 1), c = p(rings[k], i + 1), d = p(rings[k], i)
      out.push([a, d, c], [a, c, b])
    }
    out.push([[0, 0, rings[0][0]], p(rings[0], i), p(rings[0], i + 1)])
    const end = rings[rings.length - 1]
    out.push([[0, 0, end[0]], p(end, i + 1), p(end, i)])
  }
  return out
}
// A vane standing off the shaft at `turn` radians round it: a flat blade seen from both its sides.
function vane(turn) {
  const c = Math.cos(turn), s = Math.sin(turn)
  const at = (r, z) => [c * r, s * r, z]
  const [a, b, d, e] = [at(0.003, -0.03), at(0.017, -0.035), at(0.013, -0.065), at(0.003, -0.095)]
  return [[a, b, d], [a, d, e], [a, d, b], [a, e, d]]
}
const PARTS = [
  [[0.07, 0.07, 0.08], tube([[-0.012, 0.0032], [-(LONG - 0.035), 0.0032]])],
  [[0.72, 0.74, 0.78], tube([[-(LONG - 0.035), 0.0042], [-(LONG - 0.012), 0.0042], [-LONG, 0.0004]])],
  [[0.95, 0.35, 0.08], tube([[0, 0.0026], [-0.016, 0.0036]])],
  [[0.95, 0.35, 0.08], [...vane(Math.PI / 2), ...vane(Math.PI / 2 + 2 * Math.PI / 3)]],
  [[0.94, 0.94, 0.92], vane(Math.PI / 2 + 4 * Math.PI / 3)],
]

const bufs = [], bufferViews = [], accessors = [], meshes = [], materials = [], nodes = [{ name: 'arrow', children: [] }]
let off = 0
const put = (list, extra) => {
  const b = Buffer.from(new Float32Array(list).buffer)
  bufs.push(b)
  bufferViews.push({ buffer: 0, byteOffset: off, byteLength: b.length, target: 34962 })
  off += b.length
  accessors.push({ bufferView: bufferViews.length - 1, componentType: 5126, count: list.length / 3, type: 'VEC3', ...extra })
  return accessors.length - 1
}
for (const [i, [colour, tris]] of PARTS.entries()) {
  const pos = tris.flat(2)
  const nrm = tris.flatMap(([a, b, c]) => {
    const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k])
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const l = Math.hypot(...n) || 1
    return Array(3).fill(n.map(v => v / l)).flat()
  })
  const axis = k => pos.filter((_, j) => j % 3 === k)
  const POSITION = put(pos, { min: [0, 1, 2].map(k => Math.min(...axis(k))), max: [0, 1, 2].map(k => Math.max(...axis(k))) })
  const NORMAL = put(nrm)
  materials.push({ pbrMetallicRoughness: { baseColorFactor: [...colour, 1], metallicFactor: 0, roughnessFactor: 0.55 } })
  meshes.push({ primitives: [{ attributes: { POSITION, NORMAL }, material: i }] })
  nodes.push({ name: `arrow${i}`, mesh: i })
  nodes[0].children.push(nodes.length - 1)
}
nodes.push({ name: 'tip', translation: [0, 0, -LONG] })
nodes[0].children.push(nodes.length - 1)

const json = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'props.mjs' }, scene: 0, scenes: [{ nodes: [0] }], nodes, meshes, materials, buffers: [{ byteLength: off }], bufferViews, accessors }))
const text = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)])
const bin = Buffer.concat(bufs)
const u32 = (...v) => { const b = Buffer.alloc(4 * v.length); v.forEach((x, i) => b.writeUInt32LE(x, 4 * i)); return b }
const out = path.join(import.meta.dirname, 'arrow.glb')
writeFileSync(out, Buffer.concat([u32(0x46546c67, 2, 12 + 8 + text.length + 8 + bin.length), u32(text.length, 0x4e4f534a), text, u32(bin.length, 0x004e4942), bin]))
console.log('wrote', path.basename(out), `${PARTS.reduce((n, [, t]) => n + t.length, 0)} triangles`)
