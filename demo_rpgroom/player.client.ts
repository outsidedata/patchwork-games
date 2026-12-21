// One seat's `player` row: hero's X Bot (`plugins/rpg3d/rpg3d.hero.ts`), drawn by motion3d, its keys bound by hero's
// `bind`, and its fight drawn with particle3d, copied from demo_rpg3d's `player.client.ts`.
//   What every hero's fight throws, every seat's, in a scene that lists particle3d and gives the definition an `fx`
// (`plugins/rpg3d/rpg3d.fx.ts`), each effect along the way the body faces unless said:
//   casts      `{ <ability>: { effect, at } }`: run from the frame the row is `casting` the ability (its move started,
//              `rpg3d.hero.ts`) until it casts something else or nothing (the blow delivered, or the move cut short),
//              then stopped; `at` `hand`, on the first of the body's posed objects whose name ends with `hand` (motion3d's
//              `socket`, else anim's), or `feet`, its `pos`, moved there every frame.
//   struck     `{ <ability>: effect }`: thrown the frame the ability's blow is delivered (`casting` it the frame before
//              and not now), at the feet of every row whose `gas` health fell since the frame before and whose
//              `struckBy` is this row, along the way from this body to it.
//   delivered  `{ <ability>: effect }`: thrown the same frame at this body's feet (a ring of frost round the caster).
//   tagOn      `{ <tag>: effect }`: thrown at its feet the frame an effect on its `gas` comes to grant the tag.
//   broken     `{ <tag>: { effect, left } }`: thrown at its feet the frame the tag is gone while the effect granting
//              it had more than `left` seconds left the frame before: taken off by a blow, not run out.
//   block      thrown at its feet the frame a blow of another row's lands on it while its motion is a block (one whose
//              name ends `block`): that row was `casting` an ability delivered by `reach` the frame before and is not
//              now, still plays the ability's clip, and stands within its reach; along the way from that row to it.
//   impacts    `{ <volley3d pattern>: effect }`: thrown once where each round this row fired met something (the
//              volley3d ledger row's entry, `from` this row, once it carries a `hit`), along the way the round flew,
//              its particles resting on the ground there (terrain3d's `ground`, else this body's feet). The
//              pattern's own `look` names no `burst`: volley3d throws one with no floor, so what it flings would
//              fall through the gym.
// A rule never reads any of it: what the page sees of the fight is drawn, and nothing more.
import * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Effect } from '#plugins/particle3d/particle3d.plugin.ts'
import type { Entry } from '#plugins/volley3d/volley3d.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { bind as hero } from '#plugins/rpg3d/rpg3d.heropage.ts'
import { fileOf, value } from '#plugins/rpg3d/rpg3d.gas3d.ts'
import { burst, facing, feet, held, late, stop as end, toward } from '#plugins/rpg3d/rpg3d.fx.ts'

let ours = false

type Fx = {
  hand: string
  casts: Record<string, { effect: string; at: 'hand' | 'feet' }>
  struck: Record<string, string>
  delivered: Record<string, string>
  tagOn: Record<string, string>
  broken: Record<string, { effect: string; left: number }>
  block: string
  impacts: Record<string, string>
}
// What the frame before showed of the fight: the ability this row was casting and the clip it played, the seconds
// left of the longest-lasting effect granting each of its tags, and every other row's health and cast.
let casting: string | null = null
let clipWas: unknown = null
let had = new Map<string, number>()
const healthWas = new Map<number, number>()
const castWas = new Map<number, string | null>()
// the volley3d entries of this row's rounds whose impact is thrown, by id
const impacted = new Set<number>()
// the effect the cast runs, the ability it is of and where it is held
let cast: { ability: string; at: 'hand' | 'feet'; fx: Effect } | undefined
const point = new THREE.Vector3()

// The row's hand, the first of its body's posed objects whose name ends with `suffix`, in the world; else its feet.
function handOf(row: Row, plugins: Plugins, suffix: string): number[] {
  const bodies = plugins.motion3d ?? plugins.anim
  const socket: THREE.Object3D | undefined = bodies.model(row.id) && bodies.socket(row.id, suffix)
  return socket ? socket.getWorldPosition(point).toArray() : feet(row)
}

// Each tag the row's effects grant, and the most seconds left of the effects granting it (Infinity for one with no end).
function lefts(row: Row, plugins: Plugins): Map<string, number> {
  const out = new Map<string, number>()
  const file = fileOf(plugins.wire)
  for (const a of row.data.gas.active as { effect: string; left: number | null }[]) {
    const granted = a.effect.startsWith('#') ? [a.effect.slice(1)] : (file.effects[a.effect].tags ?? [])
    for (const tag of granted) out.set(tag, Math.max(out.get(tag) ?? 0, a.left ?? Infinity))
  }
  return out
}

// The hero's fight drawn (the header): its cast, its blows, its tags coming and broken, a blow on its block.
function fight(row: Row, plugins: Plugins) {
  const k: Fx | undefined = def(plugins.wire, row.kind).fx
  const rows = plugins.wire.rows
  if (k && row.data.gas) {
    const at = feet(row)
    const dir = facing(row.data.yaw)
    const now: string | null = row.data.casting
    const where = (c: 'hand' | 'feet') => (c === 'hand' ? handOf(row, plugins, k.hand) : at)
    if (cast && cast.ability !== now) {
      end(cast.fx)
      cast = undefined
    }
    if (!cast && now !== null && k.casts[now]) cast = { ability: now, at: k.casts[now].at, fx: held(plugins, k.casts[now].effect, where(k.casts[now].at), dir) }
    if (cast) {
      cast.fx.at = where(cast.at)
      cast.fx.dir = dir
    }
    // The blow delivered: the cast let go while the move that cast it plays on.
    if (casting !== null && now !== casting && row.data.state === 'act' && row.data.clip === clipWas) {
      const hit = k.struck[casting]
      if (hit) for (const r of rows) {
        const was = healthWas.get(r.id)
        if (r.id === row.id || !r.data.gas || r.data.struckBy?.id !== row.id || was === undefined || value(plugins.wire, r, 'health') >= was) continue
        burst(plugins, hit, feet(r), toward(at, feet(r)))
      }
      if (k.delivered[casting]) burst(plugins, k.delivered[casting], at, dir)
    }
    const left = lefts(row, plugins)
    for (const [tag, effect] of Object.entries(k.tagOn)) if (left.has(tag) && !had.has(tag)) burst(plugins, effect, at, dir)
    for (const [tag, b] of Object.entries(k.broken)) if (had.has(tag) && !left.has(tag) && had.get(tag)! > b.left) burst(plugins, b.effect, at, dir)
    had = left
    // A blow landing on its block: another row's reach cast let go while that row still plays its clip, within reach.
    if (typeof row.data.motion === 'string' && row.data.motion.endsWith('block')) {
      const abilities = fileOf(plugins.wire).abilities
      for (const r of rows) {
        const was = castWas.get(r.id)
        if (r.id === row.id || !was || r.data.casting === was) continue
        const a = abilities[was]
        if (!a || !('reach' in a.delivery) || r.data.clip !== a.clip) continue
        if (Math.hypot(r.data.pos[0] - at[0], r.data.pos[2] - at[2]) > a.delivery.reach) continue
        burst(plugins, k.block, at, toward(feet(r), at))
      }
    }
    // Each round it fired that has met something: its impact, once, on the ground there.
    const live: Entry[] = rows.find(r => r.kind === 'volley3d')?.data.live ?? []
    const ground: { height(x: number, z: number): number } | undefined = plugins.terrain3d?.ground
    for (const e of live) {
      if (e.from !== row.id || !e.hit || impacted.has(e.id) || k.impacts[e.pattern] === undefined) continue
      impacted.add(e.id)
      const p = e.hit.point
      const speed = Math.hypot(e.vel[0], e.vel[1], e.vel[2])
      const way = speed > 0 ? e.vel.map(c => c / speed) : dir
      plugins.particle3d.emit(k.impacts[e.pattern], p.slice(), { dir: way, floor: ground ? ground.height(p[0], p[2]) : at[1] })
    }
    for (const id of impacted) if (!live.some(e => e.id === id)) impacted.delete(id)
    casting = now
    clipWas = row.data.clip
  }
  for (const r of rows) {
    if (r.id === row.id) continue
    if (r.data.gas) healthWas.set(r.id, value(plugins.wire, r, 'health'))
    castWas.set(r.id, r.data.casting ?? null)
  }
}

export function setup(row: Row, plugins: Plugins) {
  late(plugins)
  ours = row.data.mine === true
  if (ours) hero(row, plugins)
}
export function tick(row: Row, plugins: Plugins) {
  if (plugins.particle3d) fight(row, plugins)
}

export function remove(plugins: Plugins) {
  end(cast?.fx)
  cast = undefined
  if (ours) plugins.player.unbind()
}
