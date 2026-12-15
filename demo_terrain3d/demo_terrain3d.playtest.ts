// The playtester of the valley (`--playtest`, benchmarking-a-game; the dvr's shots, `tools/dvr/scripts/shots.ts`):
// the seat flies its eye round the land as a player looking it over does, from one of its places to the
// next and round again: along the road, over the crags, across the glacier and out over the valley.
// Each frame the think reads the rows the page holds and names one of the player's acts
// (`player.sim.ts`): a `look` to turn the eye toward the place, a `stick` to fly at it, `fast` held
// while the place is far.
import type { Row } from '#engine/engine.ts'
import type { Think } from '#plugins/playtester/playtester.plugin.ts'

// the places it flies between, [x, z], the ones the tour (`assets/tour.json`) shows
const PLACES = [[-1000, 650], [340, 540], [1400, -400], [2100, -1050], [-200, 1700], [-2200, 300], [-2650, -250]]
// metres from a place at which it turns for the next
const NEAR = 120
// metres from a place beyond which it holds `fast`
const FAR = 500
// the most it turns its eye in one frame, radians
const TURN = 0.02
// how far it looks down as it flies, radians
const PITCH = 0.12

const wrap = (a: number) => a - 2 * Math.PI * Math.ceil((a - Math.PI) / (2 * Math.PI))
const clamp = (v: number) => Math.max(-TURN, Math.min(TURN, v))

function valley(): Think {
  let next = 0
  let flying = false
  let fast = false
  return (rows: Row[]) => {
    const me = rows.find(r => r.kind === 'player' && r.data.mine === true)
    if (!me || !me.data.stood) return undefined
    const at = me.data.pos as number[]
    let [dx, dz] = [PLACES[next][0] - at[0], PLACES[next][1] - at[2]]
    if (Math.hypot(dx, dz) < NEAR) {
      next = (next + 1) % PLACES.length
      ;[dx, dz] = [PLACES[next][0] - at[0], PLACES[next][1] - at[2]]
    }
    // one act a frame: fly, then hold or let go of `fast`, then turn toward the place
    if (!flying) { flying = true; return ['stick', 0, -1] }
    const far = Math.hypot(dx, dz) > FAR
    if (far !== fast) { fast = far; return ['fast', far ? 1 : 0] }
    const dyaw = wrap(Math.atan2(dx, dz) - me.data.look.yaw), dpitch = PITCH - me.data.look.pitch
    if (Math.abs(dyaw) < 1e-3 && Math.abs(dpitch) < 1e-3) return undefined
    return ['look', clamp(dyaw), clamp(dpitch)]
  }
}

export const playtest: Record<string, Think> = { uhd: valley(), hd: valley(), lofi: valley() }
