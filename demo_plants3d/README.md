# demo_plants3d

The demo of the plants3d plugin: one plant on the ground, grown by the rules in `assets/plants.json` and tended
through the seat's keys.

- Drag to turn round it, wheel to come in or go out.
- Hold G to grow it (`growing` days a second, `assets/demo_plants3d.json`).
- P prunes it as a grower prunes a vine in winter: every stem but the trunk cut back to two buds (the trunk alone,
  in its first winter).
- R replants it at the age the scene began with, uncut.

The sheet holds three plants: a grapevine (shoots each spring from last year's wood, canes going woody in autumn,
leaves and grapes through the seasons), an amaryllis (leaves from the bulb, rest, a flower stalk in winter) and a
monstera (a clump of stems, each leaf on a long stalk of its own that rises and leans out as it ages, rolled leaves
opening into heart-shaped ones and then split ones, aerial roots, and a new shoot from under a cut).
It also holds a pokeweed. What gives the whole pokeweed its shape, written before its rules: in its first spring a
short red stem comes up with two oval seed leaves, then big leaves one at a time up it, each turned round from the
last. Partway up, the stem forks in two, and each of the two forks in two again, and again, the forks turned a
quarter round each time, so the plant spreads into a wide, rounded bush of thick, smooth, red stems: thickest and
darkest at the base, thinner and brighter at the tips. A flower string grows out of every fork. It starts upright in
bud, flowers white, then sets green berries that ripen purple-black, and it arches over and hangs as it ripens. The
lower forks are older than the upper ones, so by late summer the bush has every stage at once: buds and flowers at the
top, ripe berries hanging lower down. In autumn the leaves go yellow, flushed purple-red at the edges, and fall. In
early winter the bare stems stand dead and pale, then the whole top dies down, leaving nothing above the root. Each
spring the root sends up new shoots: several of them, from the second year on, taller and thicker, each forking as
the first did, so an older plant is a clump of forking stems, a bigger and rounder bush. A branch cut through is
gone, its stump left, and the bud under the cut breaks into a new shoot that grows on and forks from there.
It also holds a strawberry. What gives the whole strawberry its shape, written before its rules: it has almost no
stem. Its crown sits on the ground, and every leaf comes straight out of it on a long, thin, hairy stalk of its own,
three toothed leaflets at the end held out flat to the sky. A new leaf comes up in the middle every week or so,
turned round from the last, upright; as it ages its stalk leans out and down, so the plant is a low, round mound of
leaves, wider than it is tall, newest in the middle, oldest lying out at the edge. In spring short flower stalks come
out of the crown, lower than the leaves, each forking into a few white flowers with yellow middles; each flower
becomes a small green berry, which swells and goes white and then red, and the weight bends its stalk over until the
ripe berries lie on the ground at the edge of the mound, half hidden under the leaves. In summer the crown sends out
runners: thin bare red stems that lie flat along the ground and run straight out away from the plant, each one a
different way. A hand's length out, a runner makes a baby plant on the ground, a little crown with a few small leaves
of its own, and runs on past it to make another one further out. So by late summer the mother is the middle of a star
of runners with baby plants strung along them, the babies smallest at the far ends. In autumn the old leaves go red
and die, and the runners go brown and wither away, leaving each baby on its own where it was set down. Through winter
only a few small dark leaves stay, lying flat on the ground. Next spring the mother and every baby that stayed come up
as plants of their own, each flowering and sending out runners. A runner cut through is gone past the cut with its
babies on it, a stump left at the crown, and the plant grows on.

`dev.html?plant=<name>&age=<days>` shows any of them at any age, with every field of the sheet, its rules among them,
editable live.

`yarn bake demo_plants3d` packs the library's generated pictures the sheet names into `assets/plants/`.

## Playing it

`yarn dev`, then `/games/demo_plants3d/index.html` (or `dev.html` for the testbed). Its server: `yarn serve
demo_plants3d`, then `/games/demo_plants3d/client.html`.

## Remaking the art

`yarn bake demo_plants3d` reads the library's generated pictures (`textures/generated/sprigs/grapevine_*`,
`textures/generated/houseplant_leaves/amaryllis*`,
`textures/generated/houseplant_leaves/monstera*`,
`textures/generated/houseplant_leaves/pokeweed*`,
`textures/generated/houseplant_leaves/strawberry*`) and writes `assets/plants/main.atlas.json` and
`assets/plants/main.pages.ktx2`.
