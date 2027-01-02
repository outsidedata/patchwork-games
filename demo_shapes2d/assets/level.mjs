// Draws demo_shapes2d's tiles and lays its map: `node games/demo_shapes2d/assets/level.mjs` writes tiles.png, tiles.tsj and
// level.tmj beside it. The map is 60 cells by 12, a cell a unit of the world and 32 pixels, its ground at y = 10.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { deflateSync, crc32 } from 'node:zlib'

const here = import.meta.dirname, N = 32
const TILES = ['grass', 'earth', 'brick', 'plank', 'up', 'down']
const rgb = { g0: [92, 148, 62], g1: [66, 116, 52], e0: [122, 86, 58], e1: [103, 71, 49], e2: [84, 58, 42], b0: [150, 84, 66], b1: [126, 66, 54], b2: [70, 46, 44], p0: [186, 138, 84], p1: [150, 106, 62], p2: [96, 66, 42] }
let seed = 5
const die = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const speck = Array.from({ length: N * N }, die)
const earth = (x, y) => (speck[y * N + x] > 0.93 ? rgb.e2 : speck[((y >> 1) * N + (x >> 1)) % (N * N)] > 0.7 ? rgb.e1 : rgb.e0)
const turf = (x, d) => (d < 3 ? rgb.g0 : d < 6 + (speck[x] > 0.5 ? 2 : 0) ? rgb.g1 : undefined)
const draw = {
  grass: (x, y) => turf(x, y) ?? earth(x, y),
  earth,
  brick(x, y) {
    const row = y >> 3, at = (x + (row % 2) * 8) % 16
    return y % 8 === 7 || at === 15 ? rgb.b2 : y % 8 === 0 || speck[row * N + ((x + (row % 2) * 8) >> 4)] > 0.6 ? rgb.b0 : rgb.b1
  },
  plank: (x, y) => (y > 7 ? undefined : y === 7 || x % 16 === 15 ? rgb.p2 : y < 2 ? rgb.p0 : rgb.p1),
  up: (x, y) => (y < N - 1 - x ? undefined : turf(x, y - (N - 1 - x)) ?? earth(x, y)),
  down: (x, y) => (y < x ? undefined : turf(x, y - x) ?? earth(x, y)),
}
const wide = TILES.length * N, raw = Buffer.alloc((wide * 4 + 1) * N)
TILES.forEach((t, i) => {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = draw[t](x, y)
    if (c) raw.set([...c, 255], y * (wide * 4 + 1) + 1 + (i * N + x) * 4)
  }
})
const chunk = (kind, data) => {
  const out = Buffer.alloc(data.length + 12)
  out.writeUInt32BE(data.length, 0)
  out.write(kind, 4)
  data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, data.length + 8)), data.length + 8)
  return out
}
const head = Buffer.alloc(13)
head.writeUInt32BE(wide, 0)
head.writeUInt32BE(N, 4)
head.set([8, 6, 0, 0, 0], 8)
writeFileSync(join(here, 'tiles.png'), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]))

const object = (id, over) => ({ id, name: '', type: '', x: 0, y: 0, width: 0, height: 0, rotation: 0, visible: true, ...over })
const shape = { grass: object(1, { width: N, height: N }), plank: object(1, { width: N, height: 8, type: 'top' }), up: object(1, { polygon: [[0, N], [N, 0], [N, N]].map(([x, y]) => ({ x, y })) }), down: object(1, { polygon: [[0, 0], [N, N], [0, N]].map(([x, y]) => ({ x, y })) }) }
shape.earth = shape.brick = shape.grass
writeFileSync(join(here, 'tiles.tsj'), JSON.stringify({
  type: 'tileset', version: '1.10', tiledversion: '1.11.0', name: 'tiles', image: 'tiles.png', imagewidth: wide, imageheight: N, tilewidth: N, tileheight: N, columns: TILES.length, tilecount: TILES.length, margin: 0, spacing: 0,
  tiles: TILES.map((t, id) => ({ id, objectgroup: { type: 'objectgroup', name: '', draworder: 'index', opacity: 1, visible: true, x: 0, y: 0, objects: [shape[t]] } })),
}, null, 1) + '\n')

const W = 60, H = 12, GROUND = 10, cells = new Array(W * H).fill(0)
const put = (t, x, y, w = 1, h = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cells[(y + j) * W + x + i] = TILES.indexOf(t) + 1 }
put('earth', 0, GROUND + 1, W)
put('grass', 0, GROUND, W)
// a pit the raft crosses
for (let x = 24; x < 31; x++) for (let y = GROUND; y < H; y++) cells[y * W + x] = 0
// a hill of tiles, a brick stair and shelves of planks over it
put('up', 34, 9); put('grass', 35, 9, 3); put('down', 38, 9)
put('brick', 44, 9, 5); put('brick', 45, 8, 4); put('brick', 46, 7, 3)
put('plank', 40, 7, 3); put('plank', 42, 5, 3)
put('brick', 0, 0, 1, GROUND); put('brick', W - 1, 0, 1, GROUND)
const layer = { opacity: 1, visible: true, x: 0, y: 0 }
const crate = (id, x, y, w, h) => object(id, { type: 'crate', x: x * N, y: y * N, width: w * N, height: h * N })
writeFileSync(join(here, 'level.tmj'), JSON.stringify({
  type: 'map', version: '1.10', tiledversion: '1.11.0', orientation: 'orthogonal', renderorder: 'right-down', infinite: false, width: W, height: H, tilewidth: N, tileheight: N, nextlayerid: 3, nextobjectid: 9,
  tilesets: [{ firstgid: 1, source: 'tiles.tsj' }],
  layers: [
    { ...layer, id: 1, name: 'level', type: 'tilelayer', width: W, height: H, data: cells },
    { ...layer, id: 2, name: 'placed', type: 'objectgroup', draworder: 'topdown', objects: [crate(1, 51, 9, 1, 1), crate(2, 52, 8.5, 1.5, 1.5), crate(3, 51.2, 8.2, 0.8, 0.8), object(4, { type: 'glade', x: 54 * N, y: 7 * N, width: 3 * N, height: 3 * N })] },
  ],
}) + '\n')
