// The seat the room's tests drive (`room.<system>.test.ts`): the game booted as its page boots it, a seat joined, and the
// seat sent the messages a page's keys and buttons send. Nothing is faked and no row is written: what a test reads is what
// the game did. `play(<class>)` hands back a seat that has picked that class:
//   send, step, wait    a message sent; one step; `wait(what, seconds, until)` steps until `until` holds, and throws
//                       naming `what` once that many seconds of the game are gone
//   go(what, at, within)  runs to within `within` metres of [x, y, z] or of a row
//   talk(kind, ...concepts)  walks up to that person, talks, and picks the choice of each concept in turn
//   bye                 leaves whoever it talks to
//   fight(what, foe, done)  closes on the row `foe()` hands and strikes it with the class's light blow until `done()`
import { boot, type Arg, type Row, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { tags, value } from '#plugins/rpg3d/rpg3d.gas3d.ts'
import { sim } from './demo_rpgroom.sim.ts'
import file from './demo_rpgroom.scene.json' with { type: 'json' }
import room_ from './room.scene.json' with { type: 'json' }
import gas from './assets/room/gas3d.json' with { type: 'json' }
import classes from './assets/room/classes.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
const REACH = room_.world.closeup3d.offers[0].reach

type Entry = { instance: { id: number; definition: string; enchant: { name: string } | null }; count: number }

export async function play(name: keyof typeof classes.classes) {
  const truth = boot(structuredClone(file) as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('room')!
  let last: Down | undefined
  const seat = connection(manager(truth), d => { last = d })
  const step = () => truth.step(DT)
  step()
  let seq = 0
  const send = (action: string, ...args: Arg[]) => {
    const d = last!
    seat.take({ scene: d.scene, seat: d.seat, msg: { seq: ++seq, n: d.packet.n, id: possessed(d.packet.rows)!.id, action, args } })
  }
  // A message sent and answered.
  const press = (action: string, ...args: Arg[]) => { send(action, ...args); step() }
  const wait = (what: string, seconds: number, until: () => boolean) => {
    for (let i = 0; i * DT < seconds; i++) {
      if (until()) return
      step()
    }
    if (!until()) throw new Error(`${what}: not after ${seconds} s of play`)
  }
  const pass = (seconds: number) => { for (let i = 0; i * DT < seconds; i++) step() }

  const me = (): Row => room.rows.find(r => r.id === possessed(last!.packet.rows)!.id)!
  const all = (kind: string) => room.rows.filter(r => r.kind === kind)
  const one = (kind: string) => all(kind)[0]
  const living = (kind: string) => all(kind).filter(r => !r.data.dead && r.data.gas)
  const w = { world: room.world, find: one } as any
  const val = (r: Row, attribute: string) => value(w, r, attribute)
  const tagged = (r: Row, tag: string) => tags(w, r).includes(tag)
  const fact = (f: string): number => ((f.startsWith('world.') ? one('factsdb').data.factsdb[f.slice(6)] : me().data.factsdb[f]) ?? 0)
  const entries = () => me().data.inventory.entries as Entry[]
  const count = (item: string) => entries().filter(e => e.instance.definition === item).reduce((n, e) => n + e.count, 0)
  const item = (name: string) => entries().find(e => e.instance.definition === name)!.instance.id
  const worn = () => (me().data.equipment as { instance: number }[]).map(e => e.instance)
  const gap = (at: number[]) => Math.hypot(me().data.pos[0] - at[0], me().data.pos[2] - at[2])
  const place = (x: number[] | Row): number[] => (Array.isArray(x) ? x : x.data.pos)
  const face = (at: number[]) => send('look', Math.atan2(at[0] - me().data.pos[0], at[2] - me().data.pos[2]) - me().data.look.yaw, 0)

  const bye = () => {
    wait('the talk left', 10, () => {
      const open = me().data.closeup3d.open
      if (open && open.phase !== 'out') send('talk')
      return !open
    })
  }
  const go = (what: string, to: number[] | Row, within: number) => {
    bye()
    send('fast', 1)
    let i = 0
    wait(what, 30, () => {
      if (gap(place(to)) <= within) return true
      if (i++ % 6 === 0) { face(place(to)); send('stick', 0, -1) }
      return false
    })
    send('stick', 0, 0)
    send('fast', 0)
    step()
  }
  const talk = (kind: string, ...concepts: string[]) => {
    go(`to the ${kind}`, one(kind), REACH * 0.6)
    press('talk')
    for (const c of concepts) {
      const t = me().data.talking
      const i = t ? t.choices.findIndex((o: { concept: string }) => o.concept === c) : -1
      if (i < 0) throw new Error(`the ${kind} says "${t?.line}" and offers no ${c}`)
      press('choose', i)
    }
    return me().data.talking as { rule: string; line: string; choices: { concept: string }[] }
  }

  const klass = classes.classes[name]
  const light = klass.abilities.map(a => (gas.abilities as Record<string, any>)[a]).find(a => a.press === 'light')
  const far = light.delivery.reach ?? light.delivery.range * 0.4
  const fight = (what: string, foe: () => Row | undefined, done: () => boolean, seconds = 60) => {
    let i = 0
    wait(what, seconds, () => {
      if (done()) return true
      if (me().data.dead) throw new Error(`${what}: the player died`)
      const f = foe()
      if (f && i++ % 6 === 0) {
        face(f.data.pos)
        send('stick', 0, gap(f.data.pos) > far * 0.8 ? -1 : 0)
        if (gap(f.data.pos) <= far && me().data.waiting === null) send('press', 'light')
      }
      return false
    })
    send('stick', 0, 0)
    step()
  }

  press('pickClass', name)
  wait(`the ${name}'s weapon drawn`, 10, () => me().data.upperMotion === klass.weapons[0])
  return { room, me, all, one, living, val, tagged, fact, entries, count, item, worn, gap, face, send, press, step, wait, pass, bye, go, talk, fight }
}

export type Play = Awaited<ReturnType<typeof play>>
