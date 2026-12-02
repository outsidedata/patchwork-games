# demo_bugs3d

Butterflies and moths from bugs3d flying round a yard of shapes3d's shapes. Each bug's wings are one
generated picture of its right-hand wing pair, mirrored for the left, flapping about a body built from its
sheet entry (`assets/bugs.json`): a tube of its radii with rings of colour, eyes, antennae clubbed or
feathered, and two or three pairs of legs. The bugs wander about their homes, land on the crate, the table,
the stumps and the tilted board, rest there opening and closing their wings, and fly off when the seat's eye
comes within their scare reach. Twelve species, two of each: monarch, swallowtail, painted lady, red admiral,
peacock, cabbage white, morpho, luna, atlas, rosy maple, polyphemus and garden tiger.

Beside them, swarms: thousands of bugs at a time, each swarm one row on the server and its members moved and
drawn on the page's GPU (bugs3d's `swarm.ts`), the butterflies being the hero bugs, one row each. The sheet's
`swarms` give five species, each a move word and a list of parts:

- honeybee: a flock that flies between the flowerbeds' guide points, lands on the shapes, rests and takes off,
  its row flown by bugs3d's `lead` as a butterfly is flown; striped body, eyes, antennae, beating wings in flight,
  legs at rest.
- gnat: a cloud of dots, a tight flock round its home.
- stag beetle: a slow flock whose wing cases lift in flight and the wings under them beat; at rest the cases
  shut over the wings and only the cases show.
- army ant: a trail, knowing no other ant: each walks on whatever it is on, up walls and over edges, falls
  where there is nothing under it, and follows the scent the others drop, so columns form.
- wood ant: a trail that follows the path laid over the shapes, the `trail` kind's spline.

## Playing it

- `yarn dev`, then `/games/demo_bugs3d/index.html`: drag with the left mouse button to turn the eye, the
  wheel to zoom, w a s d to walk it.
- `dev.html` is the testbed: the scene picker, the frame rate, and a readout of how many bugs are flying,
  landing and perched, and of the swarms. `paused` (or the backquote key) holds the truth and the wings where they are, and
  `one step` (or n) steps once. `?scene=gallery` opens every species perched in rows on the ground, frightened
  by nothing, and each swarm species held still in each of the states its parts show. `?scene=bees` is the yard
  with the honeybees, the gnats, the beetles and six butterflies; `?scene=ants` the yard with the two colonies.
  The readout names each swarm, its members, and the frames drawn in the last second.
- `yarn serve demo_bugs3d`, then `/games/demo_bugs3d/client.html`, plays it against the game's server.

## Remaking the art

`yarn bake demo_bugs3d` runs `assets/demo_bugs3d.bake.ts`: for each bug of the sheet it packs the generated
wing picture `~/patchwork-cache/generated/<wing.file>.png` into `assets/bugs/<wing.picture>.ktx2`,
`wing.pixels` square. The pictures were made with pro-ng's image generator (`make.mjs`), one prompt per
species asking for a single detached right-hand wing pair, its roots at the middle of the frame's left edge.
Each picture's root is measured off its alpha and written in the sheet as `wing.root`.
