# demo_bugs3d

Butterflies and moths from bugs3d flying round a yard of shapes3d's shapes. Every bug is a kit item of the
library's pro-ng (`kit/bugs/`: butterfly, moth, bee, beetle, gnat, ant), one item for each species in each state it
is drawn in, which the sheet (`assets/bugs.json`) names for each bug (`items`); bugs3d decides only where each is,
which way it faces and what it is doing, and item3d draws it, posed by its clips. A butterfly's wings are its
generated picture, flapping in flight and opening and closing perched. The bugs wander about their homes, land on
the crate, the table, the stumps and the tilted board, rest there, and fly off when the seat's eye comes within
their scare reach. Twelve species, two of each: monarch, swallowtail, painted lady, red admiral, peacock, cabbage
white, morpho, luna, atlas, rosy maple, polyphemus and garden tiger. Beside them, two each of the library's card bugs (`kit/bugs/generated/`): the dragonfly, bumblebee, asian giant
hornet, horsefly, hoverfly, robber fly, crane fly, cicada, stag beetle, damselfly, tarantula hawk, hummingbird hawk moth,
monarch butterfly, luna moth, ladybird, rhinoceros beetle, desert locust, housefly, mosquito, honeybee and green lacewing.

Main has an orb web strung between the crate and the table: bugs3d works it out whole from the sheet's `webs.orb` and
the shapes round its hub (mooring threads, frame, spokes, hub loops, scaffold, and a capture spiral deeper below the
hub, with turnbacks), and plays its building like a puppet show, the spider (the library's tarantula, walking while it
builds and still once the web is done) at the end of the silk. It is up in about a minute and a half; `finish the webs` on the dev page puts it up at once. A hero
bug that flies into the finished web is caught there, frozen as it was, drawn as its sheet's `caught` item.

Beside them, swarms: thousands of bugs at a time, each swarm one row on the server and its members moved and
drawn on the page's GPU (bugs3d's `swarm.ts`), each member a copy of its species' item for its state, posed by
the item's bones; the butterflies are the hero bugs, one row each. The sheet's `swarms` give five species, each a
move word and its items:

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
  landing, perched and caught, of main's web (being built or finished), and of the swarms. `finish the webs` finishes
  every web of the scene at once. `paused` (or the backquote key) holds the truth and the wings where they are, and
  `one step` (or n) steps once. `?scene=gallery` opens every species perched in rows on the ground, frightened
  by nothing, and each swarm species held still in each of the states its parts show. `?scene=bees` is the yard
  with the honeybees, the gnats, the beetles and six butterflies; `?scene=ants` the yard with the two colonies.
  The readout names each swarm, its members, and the frames drawn in the last second.
- `yarn serve demo_bugs3d`, then `/games/demo_bugs3d/client.html`, plays it against the game's server.

## Remaking the art

`yarn bake demo_bugs3d` runs `assets/demo_bugs3d.bake.ts`: every item of `assets/demo_bugs3d.items.json` (a kit
kind of `kit/bugs/` and its keys, `Species` and `State`) is built by the bake's `items` tool into `assets/items/`,
and the looks they are drawn in, the wings' generated pictures among them (`~/patchwork-cache/generated/
bugs_experiment/set_<species>.png`), into `assets/bugs.looks.json` and `assets/looks/`, written into every scene.
Change a kind or the kit's copy of the sheet (`kit/bugs/bugs.json`, which holds every number of every bug's shape)
and bake again.