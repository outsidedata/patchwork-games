// One seat's `player` row (hero's X Bot, `plugins/rpg3d/rpg3d.hero.ts`, drawn by motion3d and its keys bound by
// hero's `bind`, the rest of this file passed over). anim draws the body, every seat's. For the
// seat's own row, the one that is `mine`, its keys and mouse, and the camera, which chasecamera3d holds on
// the row. Every key is the player's definition's `keys`, each naming the act of its name: the stick
// (left, right, forward and back), `slow` held and `jump`. The mouse dragged with `drag` held sends `look`
// with its pixels times `sens`, right turning the view right and down tilting it down; the wheel sends
// `zoom` with the pixels it turned.
//   The props anim hangs on every body (`world.anim.kinds.player.props`, the stick) cast shadows as the
// definition's `propsCast` says; anim makes each casting, so it is set on them every frame.
//   What every body carries in its hand, every seat's, in a scene that lists particle3d: the definition's
// `carry`, `{ effect, bone, at }`, an effect of the scene's effects file thrown once the body is built and
// moved each frame onto the bone, `at` metres off it in the bone's own frame with its scale taken off
// (as anim hangs a prop), the first of anim's posed body whose name ends with `bone`
// (anim's `socket`), which anim's `tick` has posed before this one runs, and particle3d draws it in its
// `afterTick`, after it. It is not thrown `from` the row, since particle3d would put it back on the
// row's `pos`, at the feet, in that `afterTick`; it runs without end and is stopped, its life set to
// its age, the first tick or remove of a player that finds its row gone from the page's rows.
//   Beside it, `carry.light`, `{ color, intensity, distance, decay, shadow }`, one three.js point light on
// render3d's scene at the same point, taken off the scene when the effect stops. It casts a shadow,
// `shadow` `{ map, near, bias, normalBias }`, from `near` metres out to the light's `distance` (50 m
// when it has none). In a scene that lists lights3d, lights3d draws it and its shadow from its
// atlases, `map` unused: what never moves drawn once, so as the light moves with the hand that shadow
// stays as it was first drawn, and what moves drawn each frame. In one that does not, three's own
// loop draws it, its shadow a cube of `map` texels a side, six more draws of the casters a frame.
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
import type { Binds, Input } from '#plugins/player/player.plugin.ts'
import type { Effect } from '#plugins/particle3d/particle3d.plugin.ts'
import type { Entry } from '#plugins/volley3d/volley3d.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { bind as hero } from '#plugins/rpg3d/rpg3d.heropage.ts'
import { fileOf, value } from '#plugins/rpg3d/rpg3d.gas3d.ts'
import { burst, facing, feet, held, late, stop as end, toward } from '#plugins/rpg3d/rpg3d.fx.ts'

let ours = false
// what each row carries, by its id: its effect, and its light on the render3d scene it was put on
type Carried = { fx: Effect; light: THREE.PointLight; scene: THREE.Scene }
const carried = new Map<number, Carried>()
const hand = new THREE.Vector3(), offset = new THREE.Vector3(), scale = new THREE.Vector3()
const turn = new THREE.Quaternion()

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

// A row's effect stopped, its life over at its age now, and its light taken off its scene.
const stop = (id: number) => {
  const c = carried.get(id)
  if (!c) return
  c.fx.life = c.fx.age
  c.scene.remove(c.light)
  c.light.dispose()
  carried.delete(id)
}

export function setup(row: Row, plugins: Plugins) {
  // a row drawn again, on a new client, carries a new effect and light of its own
  stop(row.id)
  late(plugins)
  ours = row.data.mine === true
  if (!ours) return
  // the gym's X Bot hero: its keys are hero's (`plugins/rpg3d/rpg3d.hero.ts`)
  if (plugins.motion3d) return hero(row, plugins)
  const k = def(plugins.wire, row.kind)
  // chasecamera3d looks along (sin yaw, cos yaw), so a larger yaw turns the view left: right on the
  // mouse is less yaw. A larger pitch lifts the camera over the row and looks down.
  const look = (dx: number, dy: number): Input => ['look', -dx * k.sens, dy * k.sens]
  plugins.player.bind({
    stick: [{ keys: k.keys.stick, send: (x, y) => ['stick', x, y] }],
    hold: [{ keys: [k.keys.slow], send: v => ['slow', v > 0 ? 1 : 0] }],
    press: { [k.keys.jump]: ['jump'] },
    drag: { key: k.keys.drag, send: look },
    wheel: dy => ['zoom', dy],
  } satisfies Binds)
  plugins.chasecamera3d.follow(row.id)
}

// Everything carried by a row the page no longer holds, stopped.
const drop = (plugins: Plugins) => {
  for (const id of [...carried.keys()]) if (!plugins.wire.rows.some(r => r.id === id)) stop(id)
}

export function tick(row: Row, plugins: Plugins) {
  if (plugins.particle3d) fight(row, plugins)
  // the gym's X Bot hero carries no prop and no fire
  if (plugins.motion3d) return
  // whether the props anim hangs on the body cast shadows: every mesh of each, every frame, since anim
  // makes a prop again, casting, when its numbers change
  const cast: boolean = def(plugins.wire, row.kind).propsCast
  for (const prop of plugins.anim.props(row.id) as THREE.Object3D[]) prop.traverse(o => { if ((o as THREE.Mesh).isMesh) o.castShadow = cast })
  if (!plugins.particle3d) return
  drop(plugins)
  const { effect, bone, at, light } = def(plugins.wire, row.kind).carry
  const socket: THREE.Object3D | undefined = plugins.anim.model(row.id) && plugins.anim.socket(row.id, bone)
  if (!socket) return
  // `at` metres off the bone, turned with it, its scale taken off
  socket.matrixWorld.decompose(hand, turn, scale)
  hand.add(offset.fromArray(at).applyQuaternion(turn))
  let c = carried.get(row.id)
  if (!c) {
    const scene: THREE.Scene = plugins.render3d.scene
    c = { fx: plugins.particle3d.emit(effect, hand.toArray(), { life: Infinity }) as Effect, light: new THREE.PointLight(), scene }
    scene.add(c.light)
    carried.set(row.id, c)
  }
  c.fx.at = hand.toArray()
  // the light's numbers read every frame, so a change to the definition shows at once
  c.light.position.copy(hand)
  c.light.color.set(light.color)
  c.light.intensity = light.intensity
  c.light.distance = light.distance
  c.light.decay = light.decay
  // its shadow, a cube of `map` texels a side reaching from `near` to the light's `distance`
  const sh = light.shadow
  c.light.castShadow = true
  c.light.shadow.bias = sh.bias
  c.light.shadow.normalBias = sh.normalBias
  const cam = c.light.shadow.camera
  const far = light.distance > 0 ? light.distance : 50
  if (cam.near !== sh.near || cam.far !== far) {
    cam.near = sh.near
    cam.far = far
    cam.updateProjectionMatrix()
  }
  if (c.light.shadow.mapSize.x !== sh.map) {
    c.light.shadow.mapSize.set(sh.map, sh.map)
    c.light.shadow.map?.dispose()
    c.light.shadow.map = null
  }
}

export function remove(plugins: Plugins) {
  end(cast?.fx)
  cast = undefined
  if (plugins.particle3d) drop(plugins)
  if (ours) plugins.player.unbind()
}
