// hunger, demo_animal3d's own plugin: its mod for npc3d (`addons/scenemanager`'s mods), an animal going to a body
// it has seen fall and eating it. npc3d hands a behaviour the NPC's row and `w`, so it reads another row's state
// (`dead`) as it reads its own; whether the NPC has eaten a body is this game's, kept on the NPC's own row: `fed`,
// the ids of the bodies it has eaten, [] at first.
// Each behaviour here writes the row's `toward` when it starts, `{ id, doing }`: the row it acts on and the key it
// does so under, null at first. It stands for as long as the row's `doing` is that key.
//
// A scene names it in `world.npc3d.mods.behaviors: 'hunger'`, with `hunger` in `world.shipped.plugins` so the mod is
// found in this folder. It hands npc3d two behaviours:
//   chase  takes the place of npc3d's own `chase` in a scene that names this mod. npc3d's goes to the nearest fact of
//          its list, and a fact is a kind and a place with no state, so a body still seen goes on being chased: the
//          killer stands on it. This one goes to the nearest row of the list `at` names that it has noticed (npc3d's
//          `noticing`) and is not `dead`, within `range`. Its score is its `weight` times how near that row is. It walks
//          on `clip` at `speed`, its eyes on it, walking again once the row is more than `near` from where it is
//          going; there it stands on `stand`, and is over. The row it chases dead or forgotten ends it. With `tire`,
//          `{ after, rest }`, it gives up: seconds rolled within `after` after the first chase since it last rested,
//          whatever it has chased and caught up with since, the chase it is on is over and it wants no chase for
//          `rest` seconds. Its row's `spent` is when it gives up, and `tired` when it may chase again, each 0 at first.
//   feed   goes to the nearest body it has noticed of the list `at` names, `dead`, within `range`, and not in its `fed`.
//          Its score is its `weight` times how near that body is (npc3d's `nearness`, none at `range`). It walks on
//          `clip` at `speed` to the body, its eyes on it, unless it stands within `near` of it already; there it faces
//          the body, the body goes on its `fed`, and it stands on `stand` for seconds rolled within `for`. With `clear`,
//          `{ of, within }`, it wants none of it while a living row of the list `of` stands within `within` of it.
import type { Row, W } from '#engine/engine.ts'
import { bodyOf, listOf, nearness, roll, toward, travel, type Behavior, type Body, type Settings } from '#plugins/npc3d/npc3d.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

// The nearest body `me` has noticed (npc3d's `noticing`, kept `memory` seconds after it is last seen) of the list
// `set.at` names, dead, within `set.range`, and not yet eaten. Noticed, not seen now: a wolf standing over the deer it
// has killed has it behind its eyes.
function carcass(me: Row, w: W, set: Settings, k: Settings, time: number, body: Body): { row: Row; at: number[]; far: number } | undefined {
  if (set.clear && rival(me, w, set, k, time, body)) return undefined
  const kinds = listOf(me.kind, k, set.at)
  const feet = body.where(me, time)
  let best: { row: Row; at: number[]; far: number } | undefined
  for (const kind of kinds) {
    for (const row of w.all(kind)) {
      if (!row.data.dead || !(me.data.noticing[row.id]?.aware >= 1) || me.data.fed.includes(row.id)) continue
      const at = bodyOf(w.world, row.kind, def(w, row.kind)).where(row, time)
      const far = math.hypot(at[0] - feet[0], at[2] - feet[2])
      if (far <= set.range && (!best || far < best.far)) best = { row, at, far }
    }
  }
  return best
}

// Whether a living row of the list `set.clear.of` names stands within `set.clear.within` of `me`: any such row, seen
// or not, since what keeps a scavenger off a body is the animal on it.
function rival(me: Row, w: W, set: Settings, k: Settings, time: number, body: Body): boolean {
  const feet = body.where(me, time)
  for (const kind of listOf(me.kind, k, set.clear.of)) {
    for (const row of w.all(kind)) {
      if (row.data.dead) continue
      const at = bodyOf(w.world, row.kind, def(w, row.kind)).where(row, time)
      if (math.hypot(at[0] - feet[0], at[2] - feet[2]) <= set.clear.within) return true
    }
  }
  return false
}

// The nearest living row `me` has noticed of the list `set.at` names, within `set.range`.
function quarry(me: Row, w: W, set: Settings, k: Settings, time: number, body: Body): { row: Row; at: number[]; far: number } | undefined {
  const feet = body.where(me, time)
  let best: { row: Row; at: number[]; far: number } | undefined
  for (const kind of listOf(me.kind, k, set.at)) {
    for (const row of w.all(kind)) {
      if (row.data.dead || !(me.data.noticing[row.id]?.aware >= 1)) continue
      const at = bodyOf(w.world, row.kind, def(w, row.kind)).where(row, time)
      const far = math.hypot(at[0] - feet[0], at[2] - feet[2])
      if (far <= set.range && (!best || far < best.far)) best = { row, at, far }
    }
  }
  return best
}

export function behaviors(): Record<string, Behavior> {
  const chase: Behavior = {
    score(me, w, set, time, body, k) {
      if (set.tire && time < me.data.tired) return 0
      const q = quarry(me, w, set, k, time, body)
      return q ? set.weight * nearness(q.far, set.range) : 0
    },
    start(me, w, set, time, body, k) {
      const q = quarry(me, w, set, k, time, body)!
      if (set.tire && me.data.spent <= me.data.tired) me.data.spent = time + roll(w, set.tire.after)
      me.data.target = q.row.id
      me.data.toward = { id: q.row.id, doing: me.data.doing }
      me.data.told = [q.at[0], q.at[1], q.at[2]]
      me.data.until = travel(me, w, time, body, me.data.told, set.speed, set.clip)
    },
    tick(me, w, set, time, body) {
      const it = me.data.noticing[me.data.target]
      const row = it && w.all(it.kind).find(r => r.id === me.data.target)
      if (!row || row.data.dead) {
        me.data.until = time
        return
      }
      if (set.tire && time >= me.data.spent) {
        me.data.tired = time + set.tire.rest
        body.halt(me, time)
        body.stand(me, w, time, set.stand)
        me.data.until = time
        return
      }
      if (!body.moving(me)) return
      const p = bodyOf(w.world, row.kind, def(w, row.kind)).where(row, time)
      const at = body.where(me, time)
      me.data.gaze = toward(at[0], at[2], p[0], p[2])
      if (math.hypot(p[0] - me.data.told[0], p[2] - me.data.told[2]) <= set.near) return
      me.data.told = [p[0], p[1], p[2]]
      me.data.until = travel(me, w, time, body, me.data.told, set.speed, set.clip)
    },
    arrive(me, w, set, time, body) {
      if (set.tire && time >= me.data.spent) me.data.tired = time + set.tire.rest
      body.stand(me, w, time, set.stand)
      me.data.until = time
    },
  }
  const feed: Behavior = {
    score(me, w, set, time, body, k) {
      const c = carcass(me, w, set, k, time, body)
      return c ? set.weight * nearness(c.far, set.range) : 0
    },
    start(me, w, set, time, body, k) {
      const c = carcass(me, w, set, k, time, body)!
      const at = body.where(me, time)
      me.data.target = c.row.id
      me.data.toward = { id: c.row.id, doing: me.data.doing }
      me.data.gaze = toward(at[0], at[2], c.at[0], c.at[2])
      if (c.far <= set.near) {
        feed.arrive!(me, w, set, time, body, k)
        return
      }
      me.data.until = travel(me, w, time, body, c.at, set.speed, set.clip)
    },
    arrive(me, w, set, time, body, k) {
      const row = listOf(me.kind, k, set.at).flatMap(kind => w.all(kind)).find(r => r.id === me.data.target)
      const at = body.where(me, time)
      if (row) {
        const there = bodyOf(w.world, row.kind, def(w, row.kind)).where(row, time)
        body.face(me, time, toward(at[0], at[2], there[0], there[2]))
      }
      me.data.fed = [...me.data.fed, me.data.target]
      body.stand(me, w, time, set.stand)
      me.data.until = time + roll(w, set.for)
    },
  }
  return { chase, feed }
}
