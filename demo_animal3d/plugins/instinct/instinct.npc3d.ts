// instinct, demo_animal3d's own plugin: its mod for npc3d (`addons/scenemanager`'s mods), what one animal does about
// another. A scene names it in `world.npc3d.mods.behaviors`, after `hunger` where it names both, with `instinct` in
// `world.shipped.plugins` so the mod is found in this folder. Every behaviour is for animal3d's item bodies: what it
// hands the body is a verb of the animal's item, and it goes at that verb's pace, so no setting is a speed. Every
// distance is metres, every time seconds. `at`, `from`, `to`, `of` and `heard` each name a list of the definition's.
// A setting naming a verb the animal's measured table has not got throws, naming the animal, the key and the verb.
//
// Each writes the row's `toward` when it starts, `{ id, doing }`: the row it acts on or answers and the key it does so
// under, null at first; it stands for as long as the row's `doing` is that key. A behaviour that goes through steps
// keeps `stage`, the step it is on, and `began`, when that step started.
//
//   strike   `weight, at, reach, slack, clips, land, damage, wait`. With a living row of `at` it has noticed within
//            `reach`: faces it and stands on a verb of `clips`; `land` seconds in, that row, still alive and within
//            `reach + slack`, is hurt by `damage` (npc3d's `hit`), its `by` is this row's id, and left alive it thinks again at once. Over at the verb's
//            end and seconds rolled within `wait`. Its definition gives it `commit`, so it is played out.
//   reel     `weight, for, clips, up?`. Hurt within the last `for` seconds, once for each hurt: stands on a verb of
//            `clips` to its end, then with `up` on that verb to its end. Its `toward` is the row that hurt it.
//   shy      `weight, from, range, away, bounds, clip, wounded?, heard?`. Runs `away` metres from the nearest living
//            row of `from` it has noticed within `range`, or, with `heard`, from the nearest sound of those types it
//            knows of within `range`, whichever is nearer, kept within `bounds` (npc3d's `away`). With `wounded`,
//            `{ under, clip }`, it goes on that verb while its `hp` is under `under`.
//   call     `weight, at, range, clip, type, loud, last`. Once for each living row of `at` it notices within
//            `range`: faces it, stands on `clip` to its end and raises the sound `type` (npc3d's `raise`).
//   display  `weight, at, range, clips, type, loud, last`. Faces the nearest living row of `at` it has noticed within
//            `range`, stands on a verb of `clips` to its end and raises the sound `type`.
//   follow   `weight, to, far, near, clip, stand`. More than `far` from the nearest living row of `to`: goes to it on
//            `clip`, going again once that row is more than `near` from where it is going, and stands on `stand`.
//   hide     `weight, from, range, in, hold?, out, for, again`. With a living row of `from` it has noticed within
//            `range`, and no sooner than `again` seconds after it last came out: plays `in` once and stays on its last
//            frame, or on `hold` with one, until none is within `range` or seconds rolled within `for` have gone;
//            then plays `out` once. Its row's `hid` is when it must come out, then when it did. Its definition gives
//            it `commit`.
//   fall     `clip, rest, for`. The key a definition's `dies` names: `clip` once, then `rest` held for `for`
//            seconds, and the row is ended.
//   carry    `weight, at, range, reach, clip, to, drop`. Goes to the nearest row of `at` it has noticed within
//            `range` that nothing holds, on `clip`; within `reach` it takes it (that row's `held` is this row's id,
//            and it is kept at this row's place each step), goes to the den `to` on `clip`, puts it down and stands
//            on `drop` to its end. Its definition gives it `commit`.
//   lay      `weight, clip, kind, every`. No sooner than `every` seconds after its last: stands on `clip` to its end
//            and spawns a row of `kind` where it stands.
//   track    `weight, of, nose, clip, point`. With a place of the `trail` of a row of `of` within `nose` of it: goes
//            along that trail from there on `clip`, place by place, until it has noticed the row, and stands on
//            `point` to its end, once for each row.
//
// Its two bodies, named in `world.npc3d.mods.bodies` after `animal3d`. Each is animal3d's `animal_item` on the ground
// (walker's step, a verb played at its own pace) and off it moves through kinematics3d on animal3d's own `air` and
// `water` words (`animal3d.kinematics3d.ts`, named in `world.kinematics3d.mods.behaviors`), the ones the seat's animal
// flies and swims by; neither uses flyer3d or swimmer3d. Off the ground the row's `swimming` is true, so animal3d does
// not lay it along the land.
//   flock_item  a bird. Its definition gives `ground` (the verbs it walks on), `takeoff` and `landing` (the verbs played
//               in turn leaving the ground and coming down to it, [] for none), `turn` (radians a second) and `air`
//               `{ climb, floor }` (m/s up and down, metres it flies over what is under it). Sent on a `ground` verb
//               while it is on the ground it walks; on any other it flies: its `takeoff` verbs in turn, each going
//               forward at its own pace, the last climbing; then the verb it was sent on, at that verb's pace, turning
//               toward where it is going, at `floor` over the land or the water; near enough to come down at `climb`
//               it plays its `landing` verbs in turn, the last held, and it has arrived when it touches. Stood on a
//               verb in the air, it comes straight down on that verb. It never comes down on water: over water it
//               holds its height, and has arrived once it is over where it was going. Its row's `mode` is `ground`, `takeoff`, `air`
//               or `landing`, `step` the verb of a take-off or landing it is on, `flight` the verb it flies on.
//   swim_item   an animal of the water. Its definition gives `water` `{ wade, float }` (metres of water it walks in,
//               metres its `pos` lies under the surface when it is at it), `turn` (radians a second), `shore` (true
//               for one that walks out of the water, false for one that never leaves it) and `wet`, `{ <verb>: <verb> }`:
//               the verb it plays in the water for each verb it is sent or stood on, a verb `wet` does not name played
//               as it is. In water deeper than `wade` it swims at where it is going, at the pace of the verb it plays,
//               between the bed and the surface less `float`; in water no deeper it walks. With `shore` false it
//               stops where the water ahead of it is no deeper than `wade`, and has got as far as it goes. Its row's
//               `mode` is `ground` or `swim`, `dry` the verb it was last sent or stood on.
//   laid        a thing that lies where it is put, an egg: its place is its row's `pos`, and it does nothing else.
import type { Arg, Row, W } from '#engine/engine.ts'
import { away, bodyOf, listOf, nearness, pick, raise, recall, roll, toward, travel, type Behavior, type Body, type Settings } from '#plugins/npc3d/npc3d.sim.ts'
import { def, defsOf, json } from '#plugins/loader/loader.sim.ts'
import { animalsOf } from '#plugins/world3d/world3d.sim.ts'
import { bodies as animalBodies } from '#plugins/animal3d/animal3d.npc3d.ts'
import { step as move } from '#plugins/kinematics3d/kinematics3d.sim.ts'
import { depthAt, heightAt, rawAt } from '#plugins/terrain3d/terrain3d.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

type Near = { row: Row; at: number[]; far: number }
type Verbs = Record<string, { dur: number; forward: number }>

// How long the verb `verb` of `me`'s item lasts, the setting `key` of its behaviour `me.data.doing` naming it.
function dur(me: Row, w: W, key: string, verb: string): number {
  const v = (json(w, (def(w, me.kind) as { measure: string }).measure) as { table: Verbs }).table[verb]
  if (!v) throw new Error(`instinct: ${me.kind}'s ${me.data.doing}.${key} names the verb ${verb}, which its item has not got`)
  return v.dur
}

const place = (w: W, row: Row, time: number): number[] => bodyOf(w.world, row.kind, def(w, row.kind)).where(row, time)

// The nearest living row of the list `name` within `range` of `me`: one it has noticed, or with `any` any at all.
function nearest(me: Row, w: W, k: Settings, name: string, range: number, time: number, body: Body, keep: (row: Row) => boolean = () => true, any = false): Near | undefined {
  const feet = body.where(me, time)
  let best: Near | undefined
  for (const kind of listOf(me.kind, k, name)) {
    for (const row of w.all(kind)) {
      if (row.id === me.id || row.data.dead || !keep(row) || !(any || me.data.noticing[row.id]?.aware >= 1)) continue
      const at = place(w, row, time)
      const far = math.hypot(at[0] - feet[0], at[2] - feet[2])
      if (far <= range && (!best || far < best.far)) best = { row, at, far }
    }
  }
  return best
}

const mark = (me: Row, id: number) => { me.data.toward = { id, doing: me.data.doing } }
// The row of the id `id`, of any kind that has a definition, or undefined once it is gone.
const rowOf = (w: W, id: number): Row | undefined => {
  for (const kind of Object.keys(defsOf(w))) {
    const row = w.all(kind).find(r => r.id === id)
    if (row) return row
  }
  return undefined
}
const face = (me: Row, time: number, body: Body, at: number[]) => {
  const feet = body.where(me, time)
  body.face(me, time, toward(feet[0], feet[2], at[0], at[2]))
}

// The sound `shy` runs from: the nearest one of the types `set.heard` names that `me` knows of, within `set.range`,
// with the row that made it where npc3d still holds the sound.
function sound(me: Row, w: W, set: Settings, k: Settings, time: number): { at: number[]; far: number; by: number } | undefined {
  if (!set.heard) return undefined
  const near = recall(me, w, listOf(me.kind, k, set.heard), time)[0]
  if (!near || near.far > set.range) return undefined
  const made = (w.find('npc3d').data.sounds as { type: string; time: number; by: number }[]).find(s => s.type === near.fact.type && s.time === near.fact.time)
  return { at: near.fact.position, far: near.far, by: made ? made.by : 0 }
}

export function behaviors(): Record<string, Behavior> {
  const strike: Behavior = {
    score: (me, w, set, time, body, k) => (nearest(me, w, k, set.at, set.reach, time, body) ? set.weight : 0),
    start(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.at, set.reach, time, body)!
      const verb = pick(w, set.clips as string[])
      mark(me, q.row.id)
      face(me, time, body, q.at)
      body.stand(me, w, time, verb)
      me.data.stage = 0
      me.data.began = time
      me.data.until = time + dur(me, w, 'clips', verb) + roll(w, set.wait)
    },
    tick(me, w, set, time, body) {
      if (me.data.stage !== 0 || time < me.data.began + set.land) return
      me.data.stage = 1
      const row = rowOf(w, me.data.toward.id)
      if (!row || row.data.dead) return
      const at = place(w, row, time), feet = body.where(me, time)
      if (math.hypot(at[0] - feet[0], at[2] - feet[2]) > set.reach + set.slack) return
      row.data.by = me.id
      w.call(row, 'hit', -1, { damage: set.damage } as unknown as Arg)
      if (!row.data.dead) w.call(row, 'think', -1, time)
    },
  }
  const reel: Behavior = {
    score: (me, _w, set, time) => (me.data.hurt > 0 && me.data.reeled !== me.data.hurt && time - me.data.hurt <= set.for ? set.weight : 0),
    start(me, w, set, time, body) {
      const verb = pick(w, set.clips as string[])
      me.data.reeled = me.data.hurt
      mark(me, me.data.by)
      body.stand(me, w, time, verb, set.up !== undefined)
      me.data.stage = 0
      me.data.began = time
      me.data.until = time + dur(me, w, 'clips', verb) + (set.up === undefined ? 0 : dur(me, w, 'up', set.up))
    },
    tick(me, w, set, time, body) {
      if (set.up === undefined || me.data.stage !== 0 || time < me.data.until - dur(me, w, 'up', set.up)) return
      me.data.stage = 1
      body.stand(me, w, time, set.up, true)
    },
  }
  const shy: Behavior = {
    score(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.from, set.range, time, body), s = sound(me, w, set, k, time)
      const far = Math.min(q ? q.far : Infinity, s ? s.far : Infinity)
      return far === Infinity ? 0 : set.weight * nearness(far, set.range)
    },
    start(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.from, set.range, time, body), s = sound(me, w, set, k, time)
      const seen = q !== undefined && (!s || q.far <= s.far)
      const verb = set.wounded && me.data.hp < set.wounded.under ? set.wounded.clip : set.clip
      dur(me, w, 'clip', verb)
      mark(me, seen ? q!.row.id : s!.by)
      away(me, w, { away: set.away, bounds: set.bounds, speed: 0, clip: verb }, time, body, seen ? q!.at : s!.at)
    },
  }
  const call: Behavior = {
    score: (me, w, set, time, body, k) => (nearest(me, w, k, set.at, set.range, time, body, r => !me.data.called.includes(r.id)) ? set.weight : 0),
    start(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.at, set.range, time, body, r => !me.data.called.includes(r.id))!
      mark(me, q.row.id)
      me.data.called = [...me.data.called, q.row.id]
      face(me, time, body, q.at)
      body.stand(me, w, time, set.clip)
      raise(w, me, set.type, body.where(me, time), set.loud, set.last)
      me.data.until = time + dur(me, w, 'clip', set.clip)
    },
  }
  const display: Behavior = {
    score(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.at, set.range, time, body)
      return q ? set.weight * nearness(q.far, set.range) : 0
    },
    start(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.at, set.range, time, body)!
      const verb = pick(w, set.clips as string[])
      mark(me, q.row.id)
      face(me, time, body, q.at)
      body.stand(me, w, time, verb)
      raise(w, me, set.type, body.where(me, time), set.loud, set.last)
      me.data.until = time + dur(me, w, 'clips', verb)
    },
  }
  const follow: Behavior = {
    score(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.to, Infinity, time, body, undefined, true)
      return q && q.far > set.far ? set.weight : 0
    },
    start(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.to, Infinity, time, body, undefined, true)!
      dur(me, w, 'clip', set.clip)
      mark(me, q.row.id)
      me.data.told = [q.at[0], q.at[1], q.at[2]]
      me.data.until = travel(me, w, time, body, me.data.told, 0, set.clip)
    },
    tick(me, w, set, time, body) {
      const row = rowOf(w, me.data.toward.id)
      if (!row || !body.moving(me)) return
      const p = place(w, row, time)
      if (math.hypot(p[0] - me.data.told[0], p[2] - me.data.told[2]) <= set.near) return
      me.data.told = [p[0], p[1], p[2]]
      me.data.until = travel(me, w, time, body, me.data.told, 0, set.clip)
    },
    arrive(me, w, set, time, body) {
      body.stand(me, w, time, set.stand)
      me.data.until = time + dur(me, w, 'stand', set.stand)
    },
  }
  const hide: Behavior = {
    score: (me, w, set, time, body, k) => (time - me.data.hid >= set.again && nearest(me, w, k, set.from, set.range, time, body) ? set.weight : 0),
    start(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.from, set.range, time, body)!
      dur(me, w, 'in', set.in)
      mark(me, q.row.id)
      body.stand(me, w, time, set.in, true)
      me.data.stage = 0
      me.data.began = time
      me.data.hid = time + roll(w, set.for)
    },
    tick(me, w, set, time, body, k) {
      if (me.data.stage === 0 && time >= me.data.began + dur(me, w, 'in', set.in)) {
        if (set.hold !== undefined) {
          dur(me, w, 'hold', set.hold)
          body.stand(me, w, time, set.hold)
        }
        me.data.stage = 1
      } else if (me.data.stage === 1 && (time >= me.data.hid || !nearest(me, w, k, set.from, set.range, time, body))) {
        body.stand(me, w, time, set.out, true)
        me.data.stage = 2
        me.data.hid = time
        me.data.until = time + dur(me, w, 'out', set.out)
      }
    },
  }
  const fall: Behavior = {
    score: () => -Infinity,
    start(me, w, set, time, body) {
      dur(me, w, 'rest', set.rest)
      body.stand(me, w, time, set.clip, true)
      me.data.stage = 0
      me.data.began = time
      me.data.until = time + dur(me, w, 'clip', set.clip) + set.for
    },
    tick(me, w, set, time, body) {
      if (me.data.stage !== 0 || time < me.data.began + dur(me, w, 'clip', set.clip)) return
      me.data.stage = 1
      body.stand(me, w, time, set.rest, true)
    },
    end(me, w) {
      w.end(me)
      return true
    },
  }
  const loose = (me: Row) => (row: Row) => !row.data.held || row.data.held === me.id
  const carry: Behavior = {
    score(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.at, set.range, time, body, loose(me))
      return q && !me.data.carried.includes(q.row.id) ? set.weight : 0
    },
    start(me, w, set, time, body, k) {
      const q = nearest(me, w, k, set.at, set.range, time, body, r => loose(me)(r) && !me.data.carried.includes(r.id))!
      dur(me, w, 'clip', set.clip)
      mark(me, q.row.id)
      me.data.stage = 0
      if (q.far <= set.reach) return carry.arrive!(me, w, set, time, body, k)
      me.data.until = travel(me, w, time, body, q.at, 0, set.clip)
    },
    arrive(me, w, set, time, body) {
      const row = rowOf(w, me.data.toward.id)
      if (me.data.stage === 0) {
        const feet = body.where(me, time), at = row ? place(w, row, time) : undefined
        if (!row || row.data.held || math.hypot(at![0] - feet[0], at![2] - feet[2]) > set.reach) {
          me.data.until = time
          return
        }
        row.data.held = me.id
        me.data.stage = 1
        const den = animalsOf(w).landmarks[set.to]
        if (!den) throw new Error(`instinct: ${me.kind}'s carry.to names the den ${set.to}, which the place has not got`)
        me.data.until = travel(me, w, time, body, den.at, 0, set.clip)
        return
      }
      if (row) row.data.held = 0
      me.data.carried = [...me.data.carried, me.data.toward.id]
      me.data.stage = 2
      body.stand(me, w, time, set.drop)
      me.data.until = time + dur(me, w, 'drop', set.drop)
    },
    tick(me, w, _set, time, body) {
      if (me.data.stage !== 1) return
      const row = rowOf(w, me.data.toward.id)
      if (!row) return
      const at = body.where(me, time)
      row.data.pos = [at[0], at[1], at[2]]
    },
  }
  const lay: Behavior = {
    score: (me, _w, set, time) => (time - me.data.laid >= set.every ? set.weight : 0),
    start(me, w, set, time, body) {
      const at = body.where(me, time)
      body.stand(me, w, time, set.clip)
      me.data.laid = time
      const egg = w.spawn(set.kind, { pos: [at[0], at[1], at[2]] })
      mark(me, egg.id)
      me.data.until = time + dur(me, w, 'clip', set.clip)
    },
  }
  // The place of a trail `me` is within `set.nose` of, the furthest along it, of a row of `set.of` it has not pointed at.
  const scent = (me: Row, w: W, set: Settings, k: Settings, time: number, body: Body): { row: Row; i: number } | undefined => {
    const feet = body.where(me, time)
    for (const kind of listOf(me.kind, k, set.of)) {
      for (const row of w.all(kind)) {
        if (me.data.pointed.includes(row.id)) continue
        const trail = row.data.trail as number[][]
        for (let i = trail.length - 1; i >= 0; i--) if (math.hypot(trail[i][0] - feet[0], trail[i][2] - feet[2]) <= set.nose) return { row, i }
      }
    }
    return undefined
  }
  const track: Behavior = {
    score: (me, w, set, time, body, k) => (scent(me, w, set, k, time, body) ? set.weight : 0),
    start(me, w, set, time, body, k) {
      const s = scent(me, w, set, k, time, body)!
      dur(me, w, 'clip', set.clip)
      mark(me, s.row.id)
      me.data.stage = 0
      track.arrive!(me, w, set, time, body, k)
    },
    arrive(me, w, set, time, body, k) {
      const row = rowOf(w, me.data.toward.id)
      const s = row && scent(me, w, { ...set, of: set.of }, k, time, body)
      if (!row || me.data.stage === 1) {
        me.data.until = time
        return
      }
      if (me.data.noticing[row.id]?.aware >= 1) {
        me.data.stage = 1
        me.data.pointed = [...me.data.pointed, row.id]
        face(me, time, body, place(w, row, time))
        body.stand(me, w, time, set.point)
        me.data.until = time + dur(me, w, 'point', set.point)
        return
      }
      const trail = row.data.trail as number[][]
      const next = s && s.row.id === row.id ? trail[Math.min(s.i + 1, trail.length - 1)] : trail[trail.length - 1]
      if (!next) {
        me.data.until = time
        return
      }
      me.data.until = travel(me, w, time, body, next, 0, set.clip)
    },
    tick(me, w, set, time, body, k) {
      if (me.data.stage !== 0) return
      const row = rowOf(w, me.data.toward.id)
      if (row && me.data.noticing[row.id]?.aware >= 1) {
        body.halt(me, time)
        track.arrive!(me, w, set, time, body, k)
      }
    },
  }
  return { strike, reel, shy, call, display, follow, hide, fall, carry, lay, track }
}

// ---------------------------------------------------------------- bodies

const tableOf = (me: Row, w: W): Verbs => (json(w, (def(w, me.kind) as { measure: string }).measure) as { table: Verbs }).table
const paceOf = (me: Row, w: W, verb: string): number => {
  const v = tableOf(me, w)[verb]
  if (!v) throw new Error(`instinct: ${me.kind} is sent on the verb ${verb}, which its item has not got`)
  return v.forward / v.dur
}
const wrap = (a: number) => a - 2 * Math.PI * Math.ceil((a - Math.PI) / (2 * Math.PI))

// The verb `verb` played on the row from its start, held on its last frame with `hold`.
function playVerb(me: Row, verb: string, hold?: boolean) {
  me.data.verb = verb
  me.data.clipT = 0
  me.data.rest = hold ? verb : null
}
// The row's verb on by `dt`: round again at its `dur`, or held at its end when it is the verb it rests on.
function advance(me: Row, w: W, dt: number) {
  const d = tableOf(me, w)[me.data.verb as string].dur
  const t = me.data.clipT + dt
  me.data.clipT = me.data.rest === me.data.verb || d === 0 ? Math.min(t, d) : t % d
}
// The row has got where it was going.
function there(me: Row, time: number) {
  me.data.goal = null
  if (me.data.until === 0) me.data.until = time
  me.data.arrived = true
}
// `yaw` turned toward (x, z) by at most `turn` radians a second.
function steer(me: Row, x: number, z: number, turn: number, dt: number) {
  const off = wrap(math.atan2(x - me.data.pos[0], z - me.data.pos[2]) - me.data.yaw)
  me.data.yaw = wrap(me.data.yaw + Math.max(-turn * dt, Math.min(turn * dt, off)))
}

type Bird = { ground: string[]; takeoff: string[]; landing: string[]; turn: number; air: { climb: number; floor: number } }
type Fish = { water: { wade: number; float: number }; wet: Record<string, string>; turn: number; shore: boolean }

export function bodies(): Record<string, Body> {
  const land = animalBodies().animal_item
  const flock: Body = {
    ...land,
    stand(me, w, time, verb, hold) {
      if (me.data.mode === 'ground') return land.stand(me, w, time, verb, hold)
      // in the air: straight down, on the verb it is stood on
      me.data.goal = null
      me.data.mode = 'landing'
      me.data.step = -1
      playVerb(me, verb, hold)
    },
    go(me, w, time, to, speed, verb) {
      const k = def(w, me.kind) as Bird
      if (me.data.mode === 'ground' && k.ground.includes(verb)) return land.go(me, w, time, to, speed, verb)
      me.data.face = null
      me.data.goal = [to[0], to[1], to[2]]
      me.data.want = [0, 0]
      me.data.flight = verb
      me.data.pace = paceOf(me, w, verb)
      me.data.swimming = true
      if (me.data.mode === 'ground' && k.takeoff.length) {
        me.data.mode = 'takeoff'
        me.data.step = 0
        playVerb(me, k.takeoff[0], true)
      } else {
        me.data.mode = 'air'
        playVerb(me, verb)
      }
      return 0
    },
    moving: me => me.data.goal !== null,
    halt(me, time) {
      if (me.data.mode === 'ground') return land.halt(me, time)
      me.data.goal = null
      me.data.mode = 'landing'
      me.data.step = -1
    },
    face(me, time, yaw) {
      if (me.data.mode === 'ground') land.face(me, time, yaw)
      else me.data.yaw = yaw
    },
    tick(me, w, dt, time, k) {
      if (me.data.mode === 'ground') return land.tick!(me, w, dt, time, k)
      const b = k as unknown as Bird
      const table = tableOf(me, w)
      const [x, y, z] = me.data.pos as number[]
      const goal = me.data.goal as number[] | null
      const under = heightAt(w, x, z)
      let forward = 0, vy = 0
      if (me.data.mode === 'takeoff') {
        const verb = b.takeoff[me.data.step]
        if (goal) steer(me, goal[0], goal[2], b.turn, dt)
        forward = paceOf(me, w, verb)
        if (me.data.step === b.takeoff.length - 1) vy = b.air.climb
        if (me.data.clipT + dt >= table[verb].dur) {
          if (me.data.step + 1 < b.takeoff.length) {
            me.data.step = me.data.step + 1
            playVerb(me, b.takeoff[me.data.step], true)
          } else {
            me.data.mode = 'air'
            playVerb(me, me.data.flight)
          }
        }
      } else if (me.data.mode === 'air' && goal) {
        steer(me, goal[0], goal[2], b.turn, dt)
        forward = me.data.pace
        vy = Math.max(-b.air.climb, Math.min(b.air.climb, (under + b.air.floor - y) * 2))
        // near enough to come down to the ground under where it is going at its `climb`
        const far = math.hypot(goal[0] - x, goal[2] - z)
        if (far <= Math.max(k.arrive, ((y - heightAt(w, goal[0], goal[2])) / b.air.climb) * me.data.pace)) {
          me.data.mode = 'landing'
          me.data.step = 0
          if (b.landing.length) playVerb(me, b.landing[0], true)
        }
      } else {
        // coming down: toward where it is going, there as it touches; with nowhere to go, straight down
        // it never comes down on water: over water it holds its height, and has arrived once it is over where it goes
        const wet = depthAt(w, x, z) > 0
        vy = wet ? 0 : -b.air.climb
        if (wet && goal && math.hypot(goal[0] - x, goal[2] - z) <= k.arrive) there(me, time)
        else if (goal) {
          steer(me, goal[0], goal[2], b.turn, dt)
          const far = math.hypot(goal[0] - x, goal[2] - z), left = Math.max(dt, (y - under) / b.air.climb)
          forward = Math.min(me.data.pace, far / left)
        }
        if (me.data.step >= 0 && b.landing.length && me.data.clipT + dt >= table[b.landing[me.data.step]].dur && me.data.step + 1 < b.landing.length) {
          me.data.step = me.data.step + 1
          playVerb(me, b.landing[me.data.step], true)
        }
      }
      const want = [math.sin(me.data.yaw) * forward, vy, math.cos(me.data.yaw) * forward]
      const [nx, ny, nz] = move(w, { air: {} }, [x, y, z], want, dt, me) as number[]
      me.data.pos = [nx, ny, nz]
      me.data.vel = [(nx - x) / dt, (ny - y) / dt, (nz - z) / dt]
      if (me.data.mode === 'landing' && ny <= heightAt(w, nx, nz) + 1e-6) {
        me.data.mode = 'ground'
        me.data.swimming = false
        me.data.vel = [0, 0, 0]
        if (goal) there(me, time)
      }
      advance(me, w, dt)
    },
  }
  // The verb a swimmer plays now for the verb it was sent or stood on.
  const shown = (me: Row, k: Fish) => (me.data.mode === 'swim' ? (k.wet[me.data.dry] ?? me.data.dry) : me.data.dry)
  const swim: Body = {
    ...land,
    stand(me, w, time, verb, hold) {
      me.data.dry = verb
      if (me.data.mode !== 'swim') return land.stand(me, w, time, verb, hold)
      me.data.goal = null
      playVerb(me, shown(me, def(w, me.kind) as Fish), hold)
    },
    go(me, w, time, to, speed, verb) {
      me.data.dry = verb
      if (me.data.mode !== 'swim') {
        land.go(me, w, time, to, speed, verb)
        me.data.goal = [to[0], to[1], to[2]]
        return 0
      }
      me.data.face = null
      me.data.goal = [to[0], to[1], to[2]]
      const v = shown(me, def(w, me.kind) as Fish)
      me.data.pace = paceOf(me, w, v)
      playVerb(me, v)
      return 0
    },
    moving: me => me.data.goal !== null,
    halt(me, time) {
      if (me.data.mode !== 'swim') return land.halt(me, time)
      me.data.goal = null
    },
    face(me, time, yaw) {
      if (me.data.mode !== 'swim') land.face(me, time, yaw)
      else me.data.yaw = yaw
    },
    tick(me, w, dt, time, k) {
      const f = k as unknown as Fish
      // before anything has sent or stood it, the verb it is on is the one it was spawned on
      if (me.data.dry === '') me.data.dry = me.data.verb
      const [x, y, z] = me.data.pos as number[]
      const deep = depthAt(w, x, z) > f.water.wade
      if (deep !== (me.data.mode === 'swim')) {
        // into the water or out of it: the same errand, on the verb of where it now is
        me.data.mode = deep ? 'swim' : 'ground'
        me.data.swimming = deep
        const goal = me.data.goal as number[] | null
        const v = shown(me, f)
        if (!deep) me.data.pos = [x, rawAt(w, x, z), z]
        if (goal) {
          if (deep) {
            me.data.want = [0, 0]
            me.data.pace = paceOf(me, w, v)
            playVerb(me, v)
          } else {
            land.go(me, w, time, goal, 0, v)
            me.data.goal = goal
          }
        } else playVerb(me, v, me.data.rest !== null)
      }
      if (me.data.mode !== 'swim') {
        // animal3d's ground body walks to a goal of two; this body keeps the three it was sent to
        const goal = me.data.goal as number[] | null
        if (goal) me.data.goal = [goal[0], goal[2]]
        land.tick!(me, w, dt, time, k)
        if (goal && me.data.goal) me.data.goal = goal
        return
      }
      const goal = me.data.goal as number[] | null
      let want = [0, 0, 0]
      if (goal) {
        const top = Math.max(rawAt(w, goal[0], goal[2]), heightAt(w, goal[0], goal[2]) - f.water.float)
        const to = [goal[0], Math.min(top, Math.max(rawAt(w, goal[0], goal[2]), goal[1])), goal[2]]
        const d = [to[0] - x, to[1] - y, to[2] - z], far = math.hypot(d[0], d[1], d[2])
        if (far <= k.arrive) there(me, time)
        else {
          steer(me, to[0], to[2], f.turn, dt)
          const across = math.hypot(d[0], d[2]), s = Math.min(me.data.pace, far / dt)
          want = [math.sin(me.data.yaw) * s * (across / far), s * (d[1] / far), math.cos(me.data.yaw) * s * (across / far)]
        }
      }
      let [nx, ny, nz] = move(w, { water: {} }, [x, y, z], want, dt, me) as number[]
      if (!f.shore && depthAt(w, nx, nz) <= f.water.wade) {
        // one that never leaves the water has got as far as it goes
        ;[nx, ny, nz] = [x, y, z]
        if (me.data.goal) there(me, time)
      }
      me.data.pos = [nx, ny, nz]
      me.data.vel = [(nx - x) / dt, (ny - y) / dt, (nz - z) / dt]
      advance(me, w, dt)
    },
  }
  const laid: Body = {
    continuous: false,
    routes: false,
    where: me => me.data.pos,
    facing: () => 0,
    stand() {},
    go: () => 0,
    moving: () => false,
    halt() {},
    face() {},
    hands() {},
    hold() {},
  }
  return { flock_item: flock, swim_item: swim, laid }
}
