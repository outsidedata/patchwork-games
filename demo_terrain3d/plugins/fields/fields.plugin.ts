// fields: farm fields over the ground, a warped Voronoi pattern worked out at every pixel: one field to a cell
// `size` metres across, a hedge along every edge between two fields, and each field drawn as one of `crops`. It is a
// layer of terrain3d's ground (`fields.terrain3d.ts`), so its numbers are that layer's `fields` in the field file:
//   seed     which pattern it is.
//   size     metres across a cell, so the average field is that far across.
//   jitter   how far a field's point may sit off its cell's middle, 0 to 1 of the cell.
//   hedge    `{ layer, width }`: the ground layer drawn along the edges, and its width in metres.
//   crops    the ground layers a field may be, each as likely as the next.
// The layer's own `warp` bends the edges. The distance to an edge is a true one, to the line halfway between two
// fields' points, divided by how much the warp stretches the ground there, so a hedge is one width along its whole
// length; it is blended over a pixel, so it is as thin far off as it is near.
//
// `glsl` is the pattern: `ffField(g, seed, jitter, cell, d, n)` finds the cell of the field at `g` (in cells), the
// distance `d` to its nearest edge (in cells) and the way `n` across that edge. It hashes with terrain3d's `twHash`.
export type Fields = { seed: number; size: number; jitter: number; hedge: { layer: string; width: number }; crops: string[] }

export const glsl = `
vec2 ffPoint(ivec2 c, uint seed, float jitter) {
  return vec2(c) + 0.5 + jitter * (vec2(twHash(ivec3(c.x, 0, c.y), seed), twHash(ivec3(c.x, 1, c.y), seed)) - 0.5);
}
void ffField(vec2 g, uint seed, float jitter, out ivec2 cell, out float d, out vec2 n) {
  ivec2 c = ivec2(floor(g));
  vec2 at = vec2(0.0);
  float best = 1.0e9;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 q = ffPoint(c + ivec2(i, j), seed, jitter), r = q - g;
    if (dot(r, r) < best) { best = dot(r, r); at = q; cell = c + ivec2(i, j); }
  }
  d = 1.0e9; n = vec2(1.0, 0.0);
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    if (i == 0 && j == 0) continue;
    vec2 q = ffPoint(cell + ivec2(i, j), seed, jitter), way = normalize(q - at);
    float e = dot(0.5 * (at + q) - g, way);
    if (e < d) { d = e; n = way; }
  }
}
`

export function fields() {
  return {}
}
