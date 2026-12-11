// Each beat of the gym's beats file (`assets/gym/gym.beats.json`) laid over a fresh gym as the dev page lays it
// (`laying`, called from the `factsdb` row's `before`), with a seat joined, and then two seconds played: the seat is
// its class, stands where the beat puts it, carries and holds what it gives, has its health, and every fact it names
// reads as it says; rpg3d has brought in only who those facts let it; each thing it names has its health, phase and
// `once` rows. The Barrow King's phase 2 is played on till he fights, with his servants up; a beat played as another
// class; a beat the file has not got refused, naming those it has.
import { afterEach, expect, test } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { connection, load, manager } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_rpg3d.sim.ts'
import { factsdb } from '#plugins/rpg3d/rpg3d.facts.ts'
import { value } from '#plugins/rpg3d/rpg3d.gas3d.ts'
import { laying, type Beat } from '#plugins/rpg3d/rpg3d.beats.ts'
import file from './demo_rpg3d.scene.json' with { type: 'json' }
import beatsFile from './assets/gym/gym.beats.json' with { type: 'json' }
import place from './assets/gym/gym.rpg3d.json' with { type: 'json' }
import crowd from './assets/gym/rpg3d.art.crowd.json' with { type: 'json' }
import classesFile from './assets/gym/gym.classes.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
const SECOND = Math.round(1 / DT)
const beats = beatsFile.beats as Record<string, Beat>
const landmarks = crowd.landmarks as Record<string, { at: number[]; yaw: number }>
const landmark = (identity: string) => landmarks[identity.split('.').join('/')]

afterEach(() => { delete factsdb.before })

async function laid(name: string, klass?: string) {
  const top = { ...file, prefabs: { ...file.prefabs, scenemanager: { ...file.prefabs.scenemanager, entry: 'gym' } } }
  const truth = boot(top as Scene, sim)
  // the scenes found beside the game's scene file, as its pages find them
  const room = (await load(truth, new URL('./demo_rpg3d.scene.json', import.meta.url).href)).get('gym')!
  const lay = laying(name, klass)
  let done = false, steps = 0, health = 0
  // the seat's health as the beat left it, before the game moves it on: a share of its most, with what it wears
  factsdb.before = (_me, _dt, w) => {
    if (done) return
    done = lay(w)
    const p = w.all('player')[0]
    if (done) health = value(w, p, 'health') / value(w, p, 'maxHealth')
  }
  connection(manager(truth), () => {})
  for (; !done; steps++) {
    if (steps > 10 * SECOND) throw new Error('the beat was not laid in ten seconds')
    truth.step(DT)
  }
  const me = () => room.rows.find(r => r.kind === 'player')!
  for (let i = 0; i < 2 * SECOND; i++) truth.step(DT)
  const placed = (identity: string) => {
    const i = place.placements.findIndex(p => p.at === identity)
    const id = room.rows.find(r => r.kind === 'rpg3d')!.data.present[i]
    return room.rows.find(r => r.id === id)
  }
  return { truth, room, me, placed, health }
}

const carried = (me: Row, item: string) => (me.data.inventory.entries as { instance: { definition: string }; count: number }[]).filter(e => e.instance.definition === item).reduce((n, e) => n + e.count, 0)
const fact = (row: Row, name: string) => (row.data.factsdb as Record<string, number>)[name] ?? 0

for (const [name, beat] of Object.entries(beats)) {
  test(`${name}: laid and played on`, async () => {
    const { room, me, placed, health } = await laid(name)
    const d = me().data
    expect(d.class).toBe(beat.class)
    // where it stands: off the landmark the way it faces, across the ground
    const l = typeof beat.at === 'string' ? landmark(beat.at) : { at: beat.at, yaw: 0 }
    const off = beat.off ?? 0
    const want = [l.at[0] + off * Math.sin(l.yaw), l.at[2] + off * Math.cos(l.yaw)]
    expect(Math.hypot(d.pos[0] - want[0], d.pos[2] - want[1])).toBeLessThan(1.5)
    expect(d.grounded).toBe(true)
    // its facts, the place's and its own
    const place = room.rows.find(r => r.kind === 'factsdb')!
    for (const [f, n] of Object.entries(beat.facts ?? {})) {
      if (f.startsWith('world.')) expect(fact(place, f.slice(6)), f).toBe(n)
      else expect(fact(me(), f), f).toBe(n)
    }
    // what it carries: the class's and the beat's; what it holds
    const klass = classesFile.classes[beat.class as keyof typeof classesFile.classes]
    for (const i of [...klass.items, ...(beat.items ?? [])]) {
      const all = [...klass.items, ...(beat.items ?? [])].filter(x => x.item === i.item).reduce((n, x) => n + x.count, 0)
      expect(carried(me(), i.item), i.item).toBe(all)
    }
    const held = beat.items?.find(i => i.hold)
    if (held) {
      const id = d.quickbar.slots[d.quickbar.active]
      const instance = d.inventory.entries.find((e: { instance: { id: number } }) => e.instance.id === id).instance
      expect(instance.definition).toBe(held.item)
      expect(instance.enchant?.name ?? null).toBe(held.enchant ?? null)
      expect(d.equipment.some((e: { instance: number }) => e.instance === id)).toBe(true)
    }
    if (beat.health !== undefined) expect(health).toBeCloseTo(beat.health / 100, 6)
    // who rpg3d has brought in: the graveyard's dead only while the graves are not cleared
    const graves = room.rows.filter(r => (r.kind === 'zombie' || r.kind === 'zombie_man') && !r.data.dead && Math.hypot(r.data.pos[0] - landmark('graveyard 1.zombie 1').at[0], r.data.pos[2] - landmark('graveyard 1.zombie 1').at[2]) < 30)
    if (fact(place, 'graves.cleared')) expect(graves).toHaveLength(0)
    else expect(graves.length).toBeGreaterThan(0)
    const king = placed('barrow 1.barrow_king 1')
    if (fact(place, 'barrow.woken') === 1) expect(king).toBeDefined()
    else expect(king).toBeUndefined()
    for (const [identity, t] of Object.entries(beat.things ?? {})) {
      const row = placed(identity)!
      if (t.phase !== undefined) expect(row.data.script.phase).toBe(t.phase)
      for (const id of t.done ?? []) expect(row.data.script.done).toContain(id)
      if (t.health !== undefined) expect(row.data.gas.base.health / row.data.gas.base.maxHealth).toBeLessThanOrEqual(t.health / 100 + 1e-9)
    }
  })
}

test('barrow king phase 2: he fights in phase 2, his servants up, and his first line is not said again', async () => {
  const { room, placed, truth } = await laid('barrow king phase 2')
  const king = placed('barrow 1.barrow_king 1')!
  for (let i = 0; i < 5 * SECOND && !king.data.script.fighting; i++) truth.step(DT)
  expect(king.data.script.fighting).toBe(true)
  expect(king.data.script.phase).toBe(2)
  expect(king.data.said?.line).not.toBe('Who wakes me?')
  const servants = place.placements.filter(p => p.at.startsWith('barrow 1.zombie'))
  for (const p of servants) expect(placed(p.at), p.at).toBeDefined()
  expect(room.rows.filter(r => r.kind === 'zombie' && !r.data.dead).length).toBeGreaterThanOrEqual(servants.length)
})

test('a beat played as another class: the wizard, with the beat\'s items beside its own', async () => {
  const { me } = await laid('graves 3 of 5', 'wizard')
  expect(me().data.class).toBe('wizard')
  expect(carried(me(), 'apprenticeWand')).toBe(1)
  expect(carried(me(), 'boneShard')).toBe(2)
  expect(fact(me(), 'quest.graves.kill.zombie')).toBe(3)
})

test('a beat the file has not got is refused, naming the beats it has', async () => {
  await expect(laid('no such beat')).rejects.toThrow(`beats: the file has no beat no such beat: ${Object.keys(beats).join(', ')}`)
})
