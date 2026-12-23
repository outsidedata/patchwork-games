// range's mod for kinematics3d (`world.kinematics3d.mods.states: ['range']`): the game's own state words, which a
// motion's `when` in the archer's motion3d file names.
//   fast     the run key held (the `player` row's `fast`)
//   out      its bow in the hand (its `bow`'s `state`)
//   drawing  the bow being drawn, or held drawn
import type { Row } from '#engine/engine.ts'

export const states = () => ({
  fast: (me: Row) => me.data.fast === true,
  out: (me: Row) => me.data.bow.state !== undefined && me.data.bow.state !== 'away',
  drawing: (me: Row) => me.data.bow.state === 'draw' || me.data.bow.state === 'drawn',
})
