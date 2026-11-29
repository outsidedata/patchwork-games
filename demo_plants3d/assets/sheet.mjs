// Writes the greenhouse's plant sheet, `plants.json`, its plants, `../main.actors.json`, and the pokeweed scene's,
// `../pokeweed.actors.json`, from every plant kind of
// the library's pro-ng kit that has generated pictures (a `PictureSeeds` key in its defaults). Run it again when the
// kit gains a plant: `node games/demo_plants3d/assets/sheet.mjs`, from core's root.
//
// Each plant's picture sets are its kind's, copied as they are, so the bake makes none of them again: `leaves` from
// its `Prompt`, `Negative`, `PictureSeeds`, `Megapixels`, `Aspect`, `CleanEdge` (and `Sampler`, `Scheduler`, `Steps`,
// `Cfg` where it gives them), its `file` the folder and name its `.py` hands `generated_pictures.pictures()`;
// `flowers` the same from its `Flower` keys, where it has them. A set's card is its kind's `Card` (`FlowerCard`):
// its `rows` and `cols`, `fold` (the middle of a range), `curl` turned from degrees to radians and its `curlFrom`;
// a kind with none lays flat cards. The kit's `cup`, `twist` and `wave` are not carried: plants3d's cards have no
// such shape.
//
// Every plant but pokeweed has one phase, `grown`. Pokeweed is laid out phase by phase (`pokeweed`, below).
//
// Each plant's structure is this greenhouse's, by which of the lists below it is in: a tree is a trunk, boughs and
// twigs, its sprigs on the twigs and boughs; a shrub is canes and side shoots, its sprigs on both and its flowers at
// the shoots' tips; a creeper is a runner and its branches creeping up a wall, its leaves lying flat on it; every
// other plant is a fan of stalks from its root, a leaf or sprig at each stalk's tip, with flowering stems among them
// when it has flowers. A kind's own `Height`, `Leaf` and `Sprig` keys size them where it has them.
// Where each stands is the greenhouse's beds (`demo_plants3d.json`): trees in the bed whose `row` is `back`, shrubs in
// `middle`, the rest in `front`, each bed's plants in two lines across it; the creepers climb the
// greenhouse's end walls and its back wall.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const here = import.meta.dirname
const library = process.env.PATCHWORK_LIBRARY ?? path.join(os.homedir(), 'patchwork-library')
const kit = path.join(library, 'pro-ng', 'kit')
const defs = JSON.parse(fs.readFileSync(path.join(here, 'demo_plants3d.json'), 'utf8'))

const TREES = ['coast_redwood', 'douglas_fir', 'bigleaf_maple', 'tanoak', 'bay_laurel', 'cottonwood', 'pinyon', 'common_juniper', 'fraser_fir', 'scots_pine']
const SHRUBS = ['pacific_rhododendron', 'holly', 'winterberry', 'sagebrush', 'rabbitbrush', 'huckleberry', 'salal', 'yew', 'oleander', 'castor_bean', 'angels_trumpet', 'mistletoe', 'rubber_plant', 'fiddle_leaf_fig']
const VINES = ['english_ivy', 'heartleaf_philodendron', 'pothos']
// where a picture folder constant of the kit's points
const FOLDERS = { 'woodland.FOLDER': 'sprigs' }
const FLAT = { rows: 1, cols: 1, fold: 0, curl: 0, from: 1 }

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])
const mid = v => (Array.isArray(v) ? (v[0] + v[1]) / 2 : v)

// a kit Card key as plants3d's card
const cardOf = c => (c ? { rows: c.rows ?? 1, cols: c.cols ?? 1, fold: mid(c.fold ?? 0), curl: (mid(c.curl ?? 0) * Math.PI) / 180, from: c.curlFrom ?? (c.curl ? 0.5 : 1) } : FLAT)

// the folder a kind's `.py` puts its pictures in, for each name it asks for
function folders(py) {
  const text = fs.readFileSync(py, 'utf8')
  const own = /^FOLDER\s*=\s*'([^']+)'/m.exec(text)?.[1]
  const imported = /from kit\.(\w+) import[^\n]*\bFOLDER\b/.exec(text)?.[1]
  const constant = imported ? /^FOLDER\s*=\s*'([^']+)'/m.exec(fs.readFileSync(path.join(kit, `${imported}.py`), 'utf8'))[1] : own
  const out = {}
  for (const m of text.matchAll(/generated_pictures\.pictures\(([\w.]+|'[^']+'), '(\w+)', c(?:, '(\w+)')?\)/g)) {
    const f = m[1].startsWith("'") ? m[1].slice(1, -1) : m[1] === 'FOLDER' ? constant : FOLDERS[m[1]]
    if (!f) throw new Error(`sheet: ${py} puts pictures in ${m[1]}, which this script does not know`)
    out[m[3] ?? ''] = `${f}/${m[2]}`
  }
  return out
}

function pictures(d, prefix, file) {
  const set = {
    file,
    prompt: d[`${prefix}Prompt`],
    negative: d[`${prefix}Negative`],
    seeds: d[`${prefix}PictureSeeds`],
    megapixels: d[`${prefix}Megapixels`],
    aspect: d[`${prefix}Aspect`],
    clean_edge: d[`${prefix}CleanEdge`],
  }
  for (const k of ['Sampler', 'Scheduler', 'Steps', 'Cfg']) if (`${prefix}${k}` in d) set[k.toLowerCase()] = d[`${prefix}${k}`]
  return { ...set, pixels: 256, card: cardOf(d[`${prefix}Card`]), rough: 0.75 }
}

// Pokeweed's life, phase by phase: seedling (two seed leaves and its first true leaf), leafy, budding, flowering,
// green berries and ripe. Its leaves and its ripe berries are its kit kind's sets (the kind's `Flower` set is its
// ripe berry spike); its seed leaves, buds, flowers and green berries are sets of this greenhouse's own, each the
// kind's prompt with its subject changed, so they are made in its style. Its canes are magenta; a cane cut sends out
// two or three shoots from the cut. Its flower stalks come in once it buds, each carrying at its tip a spike of buds,
// then of flowers, then of green berries, then of ripe ones, the same spike at the same place in each phase.
function pokeweed(own) {
  const d = JSON.parse(fs.readFileSync(path.join(kit, 'modern/houseplants/poisonous/pokeweed.studio.defaults.json'), 'utf8'))
  const leaf = 'A single leaf of pokeweed, Phytolacca americana. A large smooth lance-shaped oval leaf with a pointed tip, smooth-edged, a fresh medium green with a pale midrib flushed pink.'
  const berries = 'A single drooping cluster of pokeweed berries: a long magenta stalk hung along its length with thirty round purple-black berries, each flattened like a little pumpkin, a few green ones at its tip.'
  if (!d.Prompt.includes(leaf) || !d.FlowerPrompt.includes(berries)) throw new Error('sheet: the kit pokeweed prompts changed')
  const like = (set, file, seeds, prompt) => ({ ...set, file, seeds, prompt })
  const leaves = own.pictures.leaves, ripe = own.pictures.flowers
  const pictures = {
    seedleaf: like(leaves, 'houseplant_leaves/pokeweed_seedleaf', [7195, 7196], d.Prompt.replace(leaf, 'A single seed leaf of a pokeweed seedling, Phytolacca americana. A small smooth oval cotyledon with a rounded tip, smooth-edged, a soft pale green, slightly thick, its faint midrib flushed pink.')),
    leaves,
    bud: like(ripe, 'houseplant_leaves/pokeweed_bud', [7160, 7161, 7162], d.FlowerPrompt.replace(berries, 'A single young flower spike of pokeweed in bud: a long magenta stalk set along its length with forty small tight round buds, pale green flushed white, none of them open.')),
    bloom: like(ripe, 'houseplant_leaves/pokeweed_bloom', [7170, 7171, 7172], d.FlowerPrompt.replace(berries, 'A single flower spike of pokeweed in bloom: a long magenta stalk set along its length with forty small open flowers, each five rounded white petals flushed pink round a green button centre, a few closed buds at its tip.')),
    green: like(ripe, 'houseplant_leaves/pokeweed_green', [7180, 7181, 7182], d.FlowerPrompt.replace(berries, 'A single drooping cluster of unripe pokeweed berries: a long pink stalk hung along its length with thirty round hard green berries, each flattened like a little pumpkin, a few faded white flowers at its tip.')),
    ripe,
  }
  const after = ['leafy', 'budding', 'flowering', 'green', 'ripe']
  const spike = (set, phase, size, lean) => ({ set, on: 1, in: [phase], at: 'tip', count: [1, 1], size, lean, crossed: true, flat: false, lift: 0, from: 0, ripen: 0, small: 0.4, shade: [0.9, 1.1] })
  return {
    pictures,
    phases: ['seedling', ...after],
    grows: { seconds: 120 },
    stems: [
      { way: 'rise', count: [3, 5], length: [1, 1.5], thick: 0.014, tip: 0.35, lean: [0.05, 0.35], bend: 0.25, wobble: 0.06, segments: 6, stagger: 0.35, bark: '#a3305f',
        cut: { count: [2, 3], length: [0.35, 0.6], lean: [0.35, 0.7], grows: 0.6 } },
      { on: 0, in: after.slice(1), way: 'rise', count: [2, 4], along: [0.45, 0.95], length: [0.06, 0.12], thick: 0.004, tip: 0.6, lean: [0.9, 1.3], bend: 0, wobble: 0.1, segments: 2, stagger: 0, bark: '#b83a72' },
    ],
    carries: [
      { set: 'seedleaf', on: 0, in: ['seedling'], at: 'tip', count: [2, 2], size: [0.03, 0.04], lean: [1.2, 1.4], crossed: false, flat: false, lift: 0, from: 0, ripen: 0, small: 1, shade: [0.9, 1.1] },
      { set: 'leaves', on: 0, in: ['seedling'], at: 'tip', count: [1, 1], size: [0.04, 0.06], lean: [0, 0.2], crossed: false, flat: false, lift: 0, from: 0, ripen: 0, small: 1, shade: [0.9, 1.1] },
      { set: 'leaves', on: 0, in: after, count: [7, 11], along: [0.1, 0.98], size: [0.2, 0.32], lean: [0.8, 1.3], crossed: false, flat: false, lift: 0, from: 0, ripen: 0.25, small: 0.15, shade: [0.8, 1.1] },
      spike('bud', 'budding', [0.1, 0.14], [0.1, 0.4]),
      spike('bloom', 'flowering', [0.14, 0.2], [0.2, 0.6]),
      spike('green', 'green', [0.16, 0.22], [1.6, 2.2]),
      spike('ripe', 'ripe', [0.18, 0.25], [2.2, 2.7]),
    ],
  }
}

const plants = {}
const kinds = {}
for (const f of walk(kit).filter(f => f.endsWith('.studio.defaults.json')).sort()) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8'))
  if (!d.PictureSeeds) continue
  const name = path.basename(f, '.studio.defaults.json')
  const files = folders(f.replace('.studio.defaults.json', '.py'))
  const p = { pictures: { leaves: pictures(d, '', files['']) } }
  if (d.FlowerPictureSeeds) p.pictures.flowers = pictures(d, 'Flower', files.Flower)
  const flowers = p.pictures.flowers
  const green = '#566f34', wood = '#5a4636'
  if (TREES.includes(name)) {
    p.grows = { seconds: 300 }
    p.stems = [
      { way: 'rise', count: [1, 1], length: [2.2, 3], thick: 0.07, tip: 0.3, lean: [0, 0.1], bend: 0, wobble: 0.04, segments: 6, stagger: 0, bark: wood },
      { on: 0, way: 'rise', count: [7, 11], along: [0.3, 0.95], length: [0.7, 1.2], thick: 0.025, tip: 0.25, lean: [0.8, 1.3], bend: 0.5, wobble: 0.15, segments: 4, stagger: 0, bark: wood },
      { on: 1, way: 'rise', count: [3, 5], along: [0.25, 1], length: [0.25, 0.45], thick: 0.008, tip: 0.3, lean: [0.5, 1], bend: 0.2, wobble: 0.2, segments: 2, stagger: 0, bark: wood },
    ]
    const sprig = d.Sprig ?? 0.45
    p.carries = [
      { set: 'leaves', on: 2, count: [2, 3], along: [0.3, 1], size: [sprig * 0.8, sprig * 1.2], lean: [0.3, 0.8], crossed: true, flat: false, lift: 0, from: 0, ripen: 0.3, small: 0.2, shade: [0.8, 1.1] },
      { set: 'leaves', on: 1, count: [2, 4], along: [0.5, 1], size: [sprig * 0.8, sprig * 1.2], lean: [0.3, 0.8], crossed: true, flat: false, lift: 0, from: 0, ripen: 0.3, small: 0.2, shade: [0.8, 1.1] },
    ]
    kinds[name] = 'tree'
  } else if (SHRUBS.includes(name)) {
    const h = d.Height ?? 1.1, sprig = d.Sprig ?? 0.3
    p.grows = { seconds: 200 }
    p.stems = [
      { way: 'rise', count: [4, 7], length: [h * 0.8, h * 1.1], thick: 0.012, tip: 0.3, lean: [0.15, 0.5], bend: 0.3, wobble: 0.1, segments: 5, stagger: 0.3, bark: wood },
      { on: 0, way: 'rise', count: [3, 5], along: [0.3, 0.95], length: [0.15, 0.3], thick: 0.004, tip: 0.4, lean: [0.6, 1.1], bend: 0.2, wobble: 0.15, segments: 2, stagger: 0, bark: wood },
    ]
    p.carries = [
      { set: 'leaves', on: 1, count: [2, 3], along: [0.3, 1], size: [sprig * 0.8, sprig * 1.2], lean: [0.3, 0.8], crossed: true, flat: false, lift: 0, from: 0, ripen: 0.4, small: 0.2, shade: [0.8, 1.1] },
      { set: 'leaves', on: 0, count: [2, 4], along: [0.4, 1], size: [sprig * 0.8, sprig * 1.2], lean: [0.4, 0.9], crossed: true, flat: false, lift: 0, from: 0, ripen: 0.3, small: 0.2, shade: [0.8, 1.1] },
    ]
    if (flowers) p.carries.push({ set: 'flowers', on: 1, at: 'tip', count: [1, 1], size: [0.12, 0.2], lean: [0, 0], crossed: true, flat: false, lift: 0, from: 0.6, ripen: 0, small: 0.3, shade: [0.9, 1.1] })
    kinds[name] = 'shrub'
  } else if (VINES.includes(name)) {
    const leaf = d.Leaf ?? 0.08
    p.grows = { seconds: 240 }
    p.stems = [
      { way: 'creep', count: [1, 1], length: [5, 6], thick: 0.008, tip: 0.3, lean: [0, 0.3], bend: 0, step: 0.08, wander: 0.25, segments: 1, stagger: 0, bark: '#5a4632' },
      { on: 0, way: 'creep', count: [4, 7], along: [0.1, 0.85], length: [0.8, 2.2], thick: 0.005, tip: 0.3, lean: [0.6, 1.1], bend: 0, step: 0.08, wander: 0.3, segments: 1, stagger: 0, bark: '#5a4632' },
    ]
    const hang = on => ({ set: 'leaves', on, count: on ? [8, 16] : [30, 45], along: [0.02, 1], size: [leaf, leaf * 1.4], lean: [0.3, 1.3], crossed: false, flat: true, lift: 0.015, from: 0, ripen: 0.08, small: 0.25, shade: [0.8, 1.1] })
    p.carries = [hang(0), hang(1)]
    kinds[name] = 'vine'
  } else {
    const leaf = d.Leaf ?? d.Sprig ?? 0.3
    const stalk = Math.max(0.06, (d.Height ?? 0.4) * 0.4)
    p.grows = { seconds: 120 }
    p.stems = [{ way: 'rise', count: [7, 12], length: [stalk * 0.7, stalk * 1.2], thick: 0.004, tip: 0.6, lean: [0.25, 1], bend: 0.7, wobble: 0.05, segments: 4, stagger: 0.6, bark: green }]
    p.carries = [{ set: 'leaves', on: 0, at: 'tip', count: [1, 1], size: [leaf * 0.8, leaf * 1.2], lean: [0, 0], crossed: false, flat: false, lift: 0, from: 0, ripen: 0, small: 0.2, shade: [0.8, 1.1] }]
    if (flowers) {
      const h = d.Height ?? 0.6
      p.stems.push({ way: 'rise', count: [1, 3], length: [h * 0.8, h * 1.2], thick: 0.004, tip: 0.5, lean: [0, 0.3], bend: 0.15, wobble: 0.05, segments: 5, stagger: 0.5, bark: green })
      p.carries.push({ set: 'flowers', on: 1, count: [2, 4], along: [0.6, 1], size: [0.12, 0.22], lean: [0.4, 1], crossed: true, flat: false, lift: 0, from: 0.6, ripen: 0.2, small: 0.3, shade: [0.9, 1.1] })
    }
    kinds[name] = 'ground'
  }
  p.phases = ['grown']
  plants[name] = p
}
plants.pokeweed = pokeweed(plants.pokeweed)
fs.writeFileSync(path.join(here, 'plants.json'), JSON.stringify({ plants }, null, 1) + '\n')

// where each stands
const actors = []
const plant = (name, pos, more = {}) => actors.push({ is: 'plant', plant: name, pos, yaw: (actors.length * 2.39996) % (2 * Math.PI), seed: actors.length + 1, phase: plants[name].phases[0], grown: 0, cuts: [], ...more })
const beds = defs.greenhouse.beds
const fill = (names, rows) => {
  const into = beds.filter(b => rows.includes(b.row))
  const each = Math.ceil(names.length / into.length)
  into.forEach((b, k) => {
    const mine = names.slice(k * each, (k + 1) * each)
    const lines = b.size[1] > 2 ? 2 : 1, cols = Math.ceil(mine.length / lines)
    mine.forEach((name, i) => {
      const c = i % cols, l = Math.floor(i / cols)
      const x = b.at[0] - b.size[0] / 2 + ((c + 0.5) * b.size[0]) / cols
      const z = b.at[1] - b.size[1] / 2 + ((l + 0.5) * b.size[1]) / lines
      plant(name, [x, b.height, z])
    })
  })
}
const of = k => Object.keys(kinds).filter(n => kinds[n] === k)
fill(of('tree'), ['back'])
fill(of('shrub'), ['middle'])
fill(of('ground'), ['front'])
const [L, D] = defs.greenhouse.size
of('vine').forEach((name, i) => {
  plant(name, [-L / 2 + 0.05, 0, -D / 2 + 2 + i * 3], { face: [1, 0, 0] })
  plant(name, [L / 2 - 0.05, 0, -D / 2 + 2 + i * 3], { face: [-1, 0, 0] })
})
fs.writeFileSync(path.join(here, '..', 'main.actors.json'), JSON.stringify(actors, null, 1) + '\n')
console.log(`${Object.keys(plants).length} plants, ${actors.length} placed`)

// The pokeweed scene's plants: one pokeweed for each of its phases, in a line across the first front bed from
// seedling to ripe, `spacing` metres apart, each grown as far as a pokeweed is in that phase.
const shown = { seedling: 0.05, leafy: 0.45, budding: 0.8, flowering: 0.9, green: 1, ripe: 1 }
const spacing = 0.8
const bed = beds.find(b => b.row === 'front')
const names = Object.keys(shown)
const specimens = names.map((phase, i) => ({ is: 'specimen', plant: 'pokeweed', pos: [bed.at[0] + (i - (names.length - 1) / 2) * spacing, bed.height, bed.at[1]], yaw: 0, seed: 1, phase, grown: shown[phase], cuts: [] }))
fs.writeFileSync(path.join(here, '..', 'pokeweed.actors.json'), JSON.stringify(specimens, null, 1) + '\n')
console.log(`pokeweed: ${specimens.length} placed`)
