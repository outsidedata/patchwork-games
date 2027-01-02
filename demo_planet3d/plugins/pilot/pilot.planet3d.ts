// The demo's own words for planet3d, its `seat` and its `eye`, as they go over an edge of one of the planet's squares. It has no page half.
import type { Over } from '#plugins/planet3d/planet3d.sim.ts'

export const behaviors = (): Record<string, Over> => ({
  seat(row, hop) {
    row.data.pos = hop.point(row.data.pos)
    row.data.look = { ...row.data.look, yaw: row.data.look.yaw + hop.angle }
  },
  eye(row, hop) {
    row.data.pos = hop.point(row.data.pos)
  },
})
