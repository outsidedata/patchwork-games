// yard's mod for kinematics3d (`world.kinematics3d.mods.states: ['yard']`): the game's own state word, which a motion's `when`
// in the caster's motion3d file names.
//   fast  the run key held (the `player` row's `fast`)
import type { Row } from '#engine/engine.ts'

export const states = () => ({ fast: (me: Row) => me.data.fast === true })
