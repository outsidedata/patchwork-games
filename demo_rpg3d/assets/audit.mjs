// The format audit: every input file of the gym (`assets/gym/gym.<part>.json`) beside its twin in demo_mmo3d
// (`assets/hills/hills.<part>.json`, the gym's rpg3d file beside hills' mmo3d file), each read down to its leaves as
// paths: an array's items are `[]`, a name a file gives a thing (a quest's, a class's, a record's) is `<name>`, and
// each leaf is its type. A path of the gym's that demo_mmo3d's file never has is a difference, printed with its file.
// demo_mmo3d's record name, `hills`, and the gym's, `gym`, are read as one, `<record>`; an override's key chain as
// `<chain>`.
// `node games/demo_rpg3d/assets/audit.mjs <demo_mmo3d's folder>`; it exits 1 on any difference.
import fs from 'node:fs'
import path from 'node:path'

const here = path.join(import.meta.dirname, 'gym')
const there = path.join(process.argv[2] ?? '', 'assets', 'hills')
const PARTS = ['json', 'classes', 'beats', 'vendor', 'enchanting', 'quests', 'overrides', 'talk', 'verbs', 'crafting', 'loot', 'smartai', 'equipment', 'gas3d', 'inventory']
const pairs = [...PARTS.map(p => [`gym.${p}.json`.replace('gym.json.json', 'gym.json'), `hills.${p}.json`.replace('hills.json.json', 'hills.json')]), ['gym.rpg3d.json', 'hills.mmo3d.json'], ['volleys.json', 'volleys.json'], ['gym.field.json', 'hills.field.json']]

// An object whose values are all objects, or all arrays, and that has more than one key, is a table of names.
const named = o => {
  const v = Object.values(o)
  return v.length > 1 && (v.every(x => Array.isArray(x)) || v.every(x => x && typeof x === 'object' && !Array.isArray(x)))
}
function paths(v, at, out) {
  if (Array.isArray(v)) { if (!v.length) out.add(`${at}[]:empty`); for (const x of v) paths(x, `${at}[]`, out); return out }
  if (v && typeof v === 'object') {
    const table = named(v)
    if (!Object.keys(v).length) out.add(`${at}:{}`)
    for (const [k, x] of Object.entries(v)) paths(x, `${at}.${table ? '<name>' : k}`, out)
    return out
  }
  out.add(`${at}:${v === null ? 'null' : typeof v}`)
  return out
}
let differences = 0
for (const [g, h] of pairs) {
  // the gym's record is `gym` where demo_mmo3d's is `hills`: one name, the same place in the file; an override's key is
  // a key chain to a person, a name, and its last word the field it sets
  const read = (file, record) => {
    const got = paths(JSON.parse(fs.readFileSync(file, 'utf8')), '', new Set())
    return new Set([...got].map(p => (g === 'gym.overrides.json' ? `.<chain>.${p.slice(p.lastIndexOf('.') + 1)}` : p.split(`.${record}`).join('.<record>'))))
  }
  const ours = read(path.join(here, g), 'gym')
  const theirs = read(path.join(there, h), 'hills')
  const extra = [...ours].filter(p => !theirs.has(p) && !p.endsWith(':empty') && !p.endsWith(':{}') && !p.endsWith(':null'))
  differences += extra.length
  console.log(`${g.padEnd(20)} beside ${h.padEnd(20)} ${ours.size} paths, ${extra.length ? `${extra.length} not in demo_mmo3d's` : 'every one demo_mmo3d\'s'}`)
  for (const p of extra) console.log(`    ${p}`)
}
console.log(differences ? `${differences} differences` : 'no differences: every file of the gym is in demo_mmo3d\'s format')
process.exit(differences ? 1 : 0)
