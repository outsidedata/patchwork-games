// A gate of the circuit: the middle of its opening at `pos`, flown through along (sin yaw, cos yaw), and its
// place in the round, `order`, from 0. The opening is its definition's `size`, across and tall. Its posts and
// bars are shapes3d's, rows of their own (`assets/circuit.mjs`).
import type { Kind, Row } from '#engine/engine.ts'
import * as math from '#plugins/math/math.sim.ts'

export const gate: Kind = {}

/** Whether going straight from `a` to `b` goes through the gate's opening, the way it is flown. */
export function through({ data: { pos, yaw } }: Row, [wide, tall]: number[], a: number[], b: number[]): boolean {
  const s = math.sin(yaw), c = math.cos(yaw)
  const along = (p: number[]) => (p[0] - pos[0]) * s + (p[2] - pos[2]) * c
  const from = along(a), to = along(b)
  if (!(from < 0 && to >= 0)) return false
  const [x, y, z] = a.map((v, i) => v + ((b[i] - v) * from) / (from - to) - pos[i])
  return Math.abs(x * c - z * s) <= wide / 2 && Math.abs(y) <= tall / 2
}
