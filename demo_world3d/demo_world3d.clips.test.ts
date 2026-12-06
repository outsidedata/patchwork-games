// demo_world3d's clips against the troupe collection: anim's `fit` on the game's rig and each place's crowd file as
// the bake wrote it, each verb with its type and the clips the verbs table gives it. The tavern's drink_seated plays
// sittingDrinking, a clip that walks to a seat and does not loop, so the tavern does not bake; and across every place
// the clips the bake refuses are these.
import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'
import { fit } from '#plugins/anim/anim.bake.ts'

const assets = path.join(import.meta.dirname, 'assets')
const rig = path.join(assets, 'player.rig.json')
type Verb = { id: string; type: 'loiter' | 'transfer'; clips: string[] }
const crowds = fs.readdirSync(assets, { withFileTypes: true }).filter(d => d.isDirectory())
  .flatMap(d => fs.readdirSync(path.join(assets, d.name)).filter(f => f.endsWith('.crowd.json')).map(f => path.join(assets, d.name, f)))

// the lines anim's `fit` throws for one place's crowd file, none when it passes
function refused(file: string): string[] {
  const name = path.basename(file, '.crowd.json')
  const verbs: Verb[] = JSON.parse(fs.readFileSync(file, 'utf8')).verbs
  try {
    fit(rig, verbs.map(v => ({ who: `${name}'s verb ${v.id}`, type: v.type, clips: v.clips })))
    return []
  } catch (e) {
    return (e as Error).message.split('\n').slice(1).map(l => l.trim())
  }
}

test('the tavern does not bake: drink_seated, a loiter, plays sittingDrinking, which moves and does not loop', () => {
  expect(refused(path.join(assets, 'tavern', 'tavern.art.crowd.json'))).toEqual([
    "tavern.art's verb drink_seated (loiter) plays sittingDrinking, which packs/mixamo-motions/Sitting Drinking.fbx in the troupe collection says moves and does not loop",
  ])
})

test('every place: the clips played as the troupe collection says they are not', () => {
  const all = crowds.flatMap(refused).map(l => l.replace(/, which .* says /, ': '))
  expect(all.sort()).toEqual([
    "cathedral.art's verb worship (loiter) plays praying2: moves and does not loop",
    "cathedral.art's verb worship (loiter) plays praying4: moves and does not loop",
    "diner.art's verb drink_seated (loiter) plays sittingDrinking: moves and does not loop",
    "diner.art's verb pick_up (loiter) plays pickingUpObject: moves and does not loop",
    "mall.art's verb drink_seated (loiter) plays sittingDrinking: moves and does not loop",
    "mall.art's verb pick_up (loiter) plays pickingUpObject: moves and does not loop",
    "tavern.art's verb drink_seated (loiter) plays sittingDrinking: moves and does not loop",
    "village.art's verb pick_up (loiter) plays pickingUpObject: moves and does not loop",
    "village.art's verb worship (loiter) plays praying2: moves and does not loop",
    "village.art's verb worship (loiter) plays praying4: moves and does not loop",
    "yard.art's verb pick_up (loiter) plays pickingUpObject: moves and does not loop",
  ])
})
