// A plant: a row plants3d grows and draws (`plugins/plants3d`), its entry in `assets/plants.json`. It has no rule of its
// own. `planted` is how old it was when the scene began. The seat's `player` row grows, prunes and replants it through
// plants3d's calls.
import type { Kind } from '#engine/engine.ts'

export const plant: Kind = {}
