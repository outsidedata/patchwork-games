// demo_world3d's clips against the troupe collection: anim's `fit` on the game's rig and each place's crowd file as
// the bake last wrote it, each verb with its type and the clips the verbs table gives it now (the bake writes the
// table's clips into the crowd file, so a crowd file older than the table is read as the next bake will write it).
// Every place passes, so no bake stops in its crowd step.
import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'
import { fit } from '#plugins/anim/anim.bake.ts'

const assets = path.join(import.meta.dirname, 'assets')
const rig = path.join(assets, 'player.rig.json')
const table: { verbs: Record<string, string[]> } = JSON.parse(fs.readFileSync(path.join(assets, 'demo_world3d.verbs.json'), 'utf8'))
type Verb = { id: string; type: 'loiter' | 'transfer' }
const crowds = fs.readdirSync(assets, { withFileTypes: true }).filter(d => d.isDirectory())
  .flatMap(d => fs.readdirSync(path.join(assets, d.name)).filter(f => f.endsWith('.crowd.json')).map(f => path.join(assets, d.name, f)))

// the lines anim's `fit` throws for one place's crowd file, none when it passes
function refused(file: string): string[] {
  const name = path.basename(file, '.crowd.json')
  const verbs: Verb[] = JSON.parse(fs.readFileSync(file, 'utf8')).verbs
  try {
    fit(rig, verbs.map(v => ({ who: `${name}'s verb ${v.id}`, type: v.type, clips: table.verbs[v.id] })))
    return []
  } catch (e) {
    return (e as Error).message.split('\n').slice(1).map(l => l.trim())
  }
}

test('every place: every clip plays as the troupe collection says it does', () => {
  expect(crowds.flatMap(refused)).toEqual([])
})
