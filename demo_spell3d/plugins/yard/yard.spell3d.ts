// yard's mod for spell3d (`world.spell3d.mods: { friends: 'yard', worn: 'yard' }`).
//   friends(w, me)   the server's: every buddy and every other seat's caster, each aimed at its definition's `chest` metres over
//                    its feet
//   worn(plugins)    the page's: every spell of every row's `worn` (`yard.sim.ts`)
import type { Plugins } from '#engine/browser.ts'
import type { Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import type { Friend } from '#plugins/spell3d/spell3d.sim.ts'
import type { Worn } from '#plugins/spell3d/spell3d.plugin.ts'
import type { On } from './yard.sim.ts'

export const friends = (w: W, me: Row): Friend[] =>
  [...w.all('buddy'), ...w.all('player')].filter(r => r.id !== me.id && r.data.stood).map(r => ({ id: r.id, at: [r.data.pos[0], r.data.pos[1] + def(w, r.kind).chest, r.data.pos[2]] }))

export const worn: Worn = (plugins: Plugins) => plugins.wire.rows.flatMap((r: Row) => ((r.data.worn ?? []) as On[]).map(({ spell }) => ({ id: r.id, spell })))
