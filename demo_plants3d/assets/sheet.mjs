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
    form: 'stems',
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

// Plants built of metamers (`plugins/metamer/metamer.plants3d.ts`), for the metamers scene, each with the pictures
// of the plant of the kit it is: pokeweed, one stem forking twice into a spreading bush, a spike across from a leaf at
// the upper nodes of its forks, buds, then flowers, then green and ripe berries; boston fern, a crown of fronds
// unfurling from its middle; snake plant, a crown of upright straps; bigleaf maple, a trunk, limbs and twigs carrying
// its sprigs; english ivy, a runner and its branches clinging to a wall, a leaf at each node lying on it.
const leafOf = (set, more) => ({ set, petiole: [0, 0], stalk: 0.002, colour: '#5b6b2e', insert: [0.5, 0.9], size: [0.2, 0.3], small: 0.15, unfold: 2, flat: 0.5, droop: 0.2, shade: [0.85, 1.1], ...more })
const metamered = {
  // Pokeweed as Flora of North America and the extension guides measure it (`real`, below): 1.2 to 2 m, up to 3; its
  // stems branched again and again above, no one stem leading; its leaves alternate, blades 9 to 35 cm on petioles of
  // 1 to 6 cm; its racemes across from the leaves, 6 to 30 cm, on peduncles to 15 cm, upright to drooping.
  pokeweed: () => {
    const bark = '#a3305f', stalk = '#b8467a'
    const leaf = size => leafOf('leaves', { petiole: [0.02, 0.06], stalk: 0.003, colour: stalk, insert: [0.7, 1.1], size, unfold: 2, flat: 0.35, droop: 0.3 })
    const spike = { stalk: [0.04, 0.12], colour: stalk, looks: {
      budding: { set: 'bud', size: [0.08, 0.14], hang: 0.1 },
      flowering: { set: 'bloom', size: [0.14, 0.24], hang: 0.25 },
      green: { set: 'green', size: [0.16, 0.26], hang: 0.6 },
      ripe: { set: 'ripe', size: [0.18, 0.3], hang: 0.85 },
    } }
    const racemes = { from: [0.3, 1], chance: 0.8, in: ['budding', 'flowering', 'green', 'ripe'], spike }
    return { pipe: 0.0035,
      real: {
        height: [1.2, 3], leaves: [0.09, 0.35], bud: [0.06, 0.3], bloom: [0.06, 0.3], green: [0.06, 0.3], ripe: [0.06, 0.3], petiole: [0.01, 0.06], peduncle: [0, 0.15],
        sources: ['Flora of North America, Phytolacca americana: https://floranorthamerica.org/Phytolacca_americana',
          'Wikipedia, Phytolacca americana: https://en.wikipedia.org/wiki/Phytolacca_americana',
          'Michigan State University, pokeweed: https://www.canr.msu.edu/resources/pokeweed'],
      },
      axes: [
      { nodes: [7, 9], internode: [0.09, 0.13], span: 0.45, elongate: 2, least: 0.004, lean: [0, 0.1], bend: 0.1, wobble: 0.06, bark, phyllotaxis: 2.4, leaves: 1, leaf: leaf([0.24, 0.34]),
        seedleaves: leafOf('seedleaf', { in: ['seedling'], petiole: [0.004, 0.008], stalk: 0.0015, colour: stalk, insert: [1.3, 1.5], size: [0.03, 0.04], small: 1, unfold: 1, flat: 0.8, droop: 0 }),
        buds: [{ from: [0.5, 0.9], chance: 0.6, axis: 1, lean: [0.6, 0.9], delay: 0.1 }],
        ends: { into: 1, count: [2, 3], lean: [0.5, 0.8] }, cut: { wake: [2, 3], into: 1, lean: [0.5, 0.9] } },
      { nodes: [6, 8], internode: [0.07, 0.1], span: 0.35, elongate: 2, least: 0.003, bend: 0.35, wobble: 0.08, bark, phyllotaxis: 2.4, leaves: 1, leaf: leaf([0.18, 0.28]),
        buds: [racemes, { from: [0.2, 0.8], chance: 0.5, axis: 2, lean: [0.6, 0.9], delay: 0.05 }],
        ends: { into: 2, count: [2, 2], lean: [0.4, 0.7] }, cut: { wake: [1, 2], into: 2, lean: [0.4, 0.8] } },
      { nodes: [3, 5], internode: [0.05, 0.08], span: 0.25, elongate: 2, least: 0.002, bend: 0.4, wobble: 0.1, bark, phyllotaxis: 2.4, leaves: 1, leaf: leaf([0.12, 0.22]), buds: [racemes] },
    ] }
  },
  // Monstera as the sources describe it (`real`, below): a climber holding on with aerial roots, its thick stem marked
  // by old leaf scars and hung with long cord-like aerial roots; its leaves change as it climbs (heteroblasty), whole
  // when young, cut and holed when adult, to 0.9 m; each new leaf comes out rolled and opens on its stalk. This one is
  // a young plant of a greenhouse, its first leaves whole and its later ones adult, its leaves two-ranked (alternate
  // on opposite sides). Its young and rolled leaves are sets of this greenhouse's own, each the kit kind's prompt
  // with its subject changed.
  monstera: () => {
    const d = JSON.parse(fs.readFileSync(path.join(kit, 'modern/houseplants/plants/monstera.studio.defaults.json'), 'utf8'))
    const subject = 'A single mature leaf of Monstera deliciosa, the swiss cheese plant. A large heart-shaped deep green leaf cut into a comb of broad fingers by deep slits that run from its edge almost all the way to the midrib, an oval hole near the base of each slit.'
    if (!d.Prompt.includes(subject)) throw new Error('sheet: the kit monstera prompt changed')
    const adult = plants.monstera.pictures.leaves
    const set = (file, seeds, aspect, words, negative) => ({ ...adult, file, seeds, aspect, prompt: d.Prompt.replace(subject, words), negative: d.Negative + negative })
    return {
      pictures: {
        young: set('houseplant_leaves/monstera_young', [2010, 2011, 2012], d.Aspect, 'A single young leaf of Monstera deliciosa, the swiss cheese plant. A whole heart-shaped glossy-free fresh green leaf with a smooth unbroken edge, no slits and no holes at all, a pointed tip and a deep notch at its base.', ', slits, holes, fenestrations, splits'),
        rolled: set('houseplant_leaves/monstera_rolled', [2020, 2021, 2022], '9:16 (Portrait Widescreen)', 'A single new leaf of Monstera deliciosa, the swiss cheese plant, still tightly rolled before it opens: a long slender pale yellow-green cylinder of leaf wound round itself, tapering to a sharp point at its tip, its edges spiralled round it.', ', open leaf, flat leaf, slits, holes'),
      },
      pipe: 0.006,
      real: {
        leaves: [0, 0.9], young: [0, 0.9],
        sources: ['RHS, Monstera deliciosa: https://www.rhs.org.uk/plants/11192/wd/details',
          'Wikipedia, Monstera deliciosa: https://en.wikipedia.org/wiki/Monstera_deliciosa',
          'University of Florida IFAS, HS311: https://ask.ifas.ufl.edu/publication/hs311',
          'Muir 2013, How did the swiss cheese plant get its holes?: https://doi.org/10.1086/668819'],
      },
      axes: [
        { nodes: [10, 14], internode: [0.03, 0.06], span: 0.95, elongate: 2, least: 0.012, lean: [0.15, 0.35], bend: 0.15, wobble: 0.05, bark: '#4d5a2a', phyllotaxis: Math.PI, leaves: 1,
          leaf: leafOf('leaves', { petiole: [0.25, 0.45], stalk: 0.005, colour: '#4f6a2a', insert: [0.7, 1.15], size: [0.35, 0.55], small: 0.4, unfold: 2, flat: 1, droop: 0.9,
            stages: [{ from: 0, set: 'young', size: [0.15, 0.25] }, { from: 0.45, set: 'leaves', size: [0.35, 0.55] }],
            rolled: { set: 'rolled', size: [0.18, 0.3], until: 0.45 } }),
          buds: [{ from: [0.25, 1], chance: 0.45, axis: 1, lean: [1.7, 2.2] }] },
        // an aerial root: no leaves, hanging toward the ground
        { nodes: [6, 10], internode: [0.04, 0.07], span: 0.5, elongate: 1, least: 0.003, bend: 1.2, wobble: 0.12, bark: '#6b5434', phyllotaxis: 0, leaves: 0 },
      ],
    }
  },
  boston_fern: () => ({ pipe: 0.004, axes: [
    { nodes: [20, 28], internode: [0.002, 0.004], span: 0.9, elongate: 4, least: 0.015, lean: [0, 0.05], bend: 0, wobble: 0.02, bark: '#4a3b28', phyllotaxis: 2.4, leaves: 1,
      leaf: leafOf('leaves', { petiole: [0.04, 0.08], colour: '#5b6b2e', insert: [0.3, 1], size: [0.4, 0.6], small: 0.08, unfold: 6, flat: 0.35, droop: 0.55 }) },
  ] }),
  snake_plant: () => ({ pipe: 0.003, axes: [
    { nodes: [8, 12], internode: [0.004, 0.008], span: 0.9, elongate: 3, least: 0.02, lean: [0, 0.05], bend: 0, wobble: 0.02, bark: '#4f5a2e', phyllotaxis: 2.4, leaves: 1,
      leaf: leafOf('leaves', { insert: [0.05, 0.35], size: [0.5, 0.8], small: 0.1, unfold: 3, flat: 0, droop: 0 }) },
  ] }),
  bigleaf_maple: () => {
    const bark = '#5a4636'
    return { pipe: 0.012, axes: [
      { nodes: [10, 12], internode: [0.22, 0.3], span: 0.5, elongate: 2, least: 0.03, lean: [0, 0.06], bend: 0, wobble: 0.04, bark, phyllotaxis: 2.4, leaves: 0,
        buds: [{ from: [0.45, 0.95], chance: 0.85, axis: 1, lean: [0.8, 1.1] }], ends: { into: 1, count: [2, 3], lean: [0.3, 0.5] } },
      { nodes: [5, 8], internode: [0.14, 0.22], span: 0.35, elongate: 2, least: 0.01, bend: 0.3, wobble: 0.1, bark, phyllotaxis: 2.4, leaves: 0,
        buds: [{ from: [0.2, 1], chance: 0.8, axis: 2, lean: [0.6, 1] }], ends: { into: 2, count: [2, 3], lean: [0.3, 0.6] } },
      { nodes: [2, 4], internode: [0.08, 0.14], span: 0.2, elongate: 2, least: 0.004, bend: 0.2, wobble: 0.15, bark, phyllotaxis: Math.PI, leaves: 1,
        leaf: leafOf('leaves', { insert: [0.3, 0.8], size: [0.4, 0.6], unfold: 2, flat: 0.3, droop: 0.2 }) },
    ] }
  },
  english_ivy: () => {
    const runner = { internode: [0.05, 0.08], elongate: 2, least: 0.002, bend: 0, wobble: 0.15, bark: '#5a4632', cling: true, phyllotaxis: Math.PI, leaves: 1,
      leaf: leafOf('leaves', { petiole: [0.03, 0.05], colour: '#5a4632', insert: [0.8, 1.2], size: [0.06, 0.09], unfold: 3 }) }
    return { pipe: 0.0012, axes: [
      { ...runner, nodes: [30, 40], span: 0.8, buds: [{ from: [0.1, 0.9], chance: 0.25, axis: 1, lean: [0.6, 1] }] },
      { ...runner, nodes: [10, 20], span: 0.4 },
    ] }
  },
}
function metamers(name, from) {
  const own = metamered[name]()
  return { form: 'metamers', phases: from.phases, grows: from.grows, ...own, pictures: { ...from.pictures, ...own.pictures } }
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
  p.form = 'stems'
  p.phases = ['grown']
  plants[name] = p
}
plants.pokeweed = pokeweed(plants.pokeweed)
for (const name of Object.keys(metamered)) plants[`${name}_metamers`] = metamers(name, plants[name])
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
// The metamers scene's plants: pokeweed by its stems beside pokeweed of metamers in each of its phases across the
// first front bed; the fern and the snake plant in the second front bed; the maple in the back bed; the ivy on the
// greenhouse's west end wall.
const second = beds.filter(b => b.row === 'front')[1], back = beds.find(b => b.row === 'back')
const metamered_ = [
  { is: 'specimen', plant: 'pokeweed', pos: [bed.at[0] - 3, bed.height, bed.at[1]], yaw: 0, seed: 1, phase: 'leafy', grown: 1, cuts: [] },
  ...names.map((phase, i) => ({ is: 'specimen', plant: 'pokeweed_metamers', pos: [bed.at[0] - 1.8 + i * 0.9, bed.height, bed.at[1]], yaw: 0, seed: 1, phase, grown: shown[phase], cuts: [] })),
  { is: 'specimen', plant: 'boston_fern_metamers', pos: [second.at[0] + 2.5, second.height, second.at[1] + 0.6], yaw: 0, seed: 1, phase: 'grown', grown: 1, cuts: [] },
  ...[0.3, 0.6, 1].map((grown, i) => ({ is: 'specimen', plant: 'monstera_metamers', pos: [second.at[0] - 3.5 + i * 1.2, second.height, second.at[1] - 0.6], yaw: 0, seed: 1, phase: 'grown', grown, cuts: [] })),
  { is: 'specimen', plant: 'snake_plant_metamers', pos: [second.at[0] + 1, second.height, second.at[1]], yaw: 0, seed: 1, phase: 'grown', grown: 1, cuts: [] },
  { is: 'specimen', plant: 'bigleaf_maple_metamers', pos: [back.at[0] - 6, back.height, back.at[1]], yaw: 0, seed: 1, phase: 'grown', grown: 1, cuts: [] },
  { is: 'specimen', plant: 'english_ivy_metamers', pos: [-L / 2 + 0.05, 0, -3], yaw: 0, seed: 1, phase: 'grown', grown: 1, cuts: [], face: [1, 0, 0] },
]
fs.writeFileSync(path.join(here, '..', 'metamers.actors.json'), JSON.stringify(metamered_, null, 1) + '\n')
fs.writeFileSync(path.join(here, '..', 'pokeweed.actors.json'), JSON.stringify(specimens, null, 1) + '\n')
console.log(`pokeweed: ${specimens.length} placed`)
