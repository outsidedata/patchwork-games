// The Barrow King's look beside anim's body: his fight, as the rows the page is sent say it, drawn with particle3d
// effects by his definition's `fx` (every effect thrown at his feet, `plugins/rpg3d/rpg3d.fx.ts`, along the way he faces):
//   wake     thrown the frame his fight starts (his script's `fighting` on, its phase above 0)
//   phases   `{ <phase>: effect }`: run at his feet while his script is in that phase and he lives, stopped when it is
//            not (a phase put away when the fight ends, or his death)
//   enter    `{ <phase>: effect }`: thrown once the frame his script comes into that phase from another in the fight
//   casts    `{ <ability>: { cast, blow } }`: `cast` thrown the frame he casts the ability (smartai's `cast`, seen as a
//            new cooldown of it on his `gas`), and `blow` the frame the ability's clip carries its playhead past the
//            moment its blow lands (gas3d's `lands`, on his anim kind's rig), unless another clip took its place first
//   death    thrown the frame he is `dead`
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Effect } from '#plugins/particle3d/particle3d.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { bodyName, numbersOf, rigOf } from '#plugins/anim/anim.sim.ts'
import { fileOf, lands, type Active } from '#plugins/rpg3d/rpg3d.gas3d.ts'
import { burst, facing, feet, held, late, stop } from '#plugins/rpg3d/rpg3d.fx.ts'

type Fx = { wake: string; phases: Record<string, string>; enter: Record<string, string>; casts: Record<string, { cast: string; blow: string }>; death: string }

// what the frame before showed of him
let phase = 0
let fighting = false
let dead = false
let clip: { clip: unknown; t: number } = { clip: null, t: 0 }
// his gas's entries seen, by id, so a cooldown put on is seen once
const seen = new Set<number>()
// the aura his phase runs, and which phase it is of
let aura: { phase: number; fx: Effect } | undefined
// the cast whose blow is still to land: the ability and its clip
let pending: { ability: string; clip: string } | undefined

const entries = (row: Row): Active[] => row.data.gas?.active ?? []

export function setup(row: Row, plugins: Plugins) {
  late(plugins)
  phase = row.data.script.phase
  fighting = row.data.script.fighting
  dead = row.data.dead
  clip = { clip: row.data.clip, t: row.data.clipT }
  for (const a of entries(row)) seen.add(a.id)
}

export function tick(row: Row, plugins: Plugins) {
  if (!plugins.particle3d) return
  const k: Fx = def(plugins.wire, row.kind).fx
  const s = row.data.script
  const at = feet(row)
  const dir = facing(row.data.yaw)
  if (s.fighting && !fighting && s.phase > 0) burst(plugins, k.wake, at, dir)
  if (s.fighting && fighting && s.phase !== phase && k.enter[s.phase] !== undefined) burst(plugins, k.enter[s.phase], at, dir)
  // the aura of the phase he is in, while he lives
  const want = row.data.dead ? undefined : k.phases[s.phase]
  if (aura && (aura.phase !== s.phase || want === undefined)) {
    stop(aura.fx)
    aura = undefined
  }
  if (!aura && want !== undefined) aura = { phase: s.phase, fx: held(plugins, want, at, dir) }
  if (aura) {
    aura.fx.at = at
    aura.fx.dir = dir
  }
  // a cast: a cooldown of one of his casts put on since the frame before
  for (const a of entries(row)) {
    if (seen.has(a.id)) continue
    seen.add(a.id)
    const ability = a.effect.startsWith('#cooldown.') ? a.effect.slice('#cooldown.'.length) : undefined
    const cast = ability === undefined ? undefined : k.casts[ability]
    if (!cast) continue
    burst(plugins, cast.cast, at, dir)
    pending = { ability: ability!, clip: fileOf(plugins.wire).abilities[ability!].clip! }
  }
  // its blow, the frame its clip's playhead passes it; let go when another clip plays
  if (pending) {
    const kind = numbersOf(plugins.wire).kinds[row.kind]
    if (row.data.clip !== pending.clip && clip.clip === pending.clip) pending = undefined
    else if (row.data.clip === pending.clip && lands(rigOf(plugins.wire, row.kind), bodyName(kind), pending.clip, row.data.clipT, clip)) {
      burst(plugins, k.casts[pending.ability].blow, at, dir)
      pending = undefined
    }
  }
  if (row.data.dead && !dead) burst(plugins, k.death, at, dir)
  phase = s.phase
  fighting = s.fighting
  dead = row.data.dead
  clip = { clip: row.data.clip, t: row.data.clipT }
}

export function remove() {
  stop(aura?.fx)
  aura = undefined
}
