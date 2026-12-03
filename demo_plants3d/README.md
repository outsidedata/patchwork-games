# demo_plants3d

## The game

The game opens in the conservatory (`conservatory.scene.json`), the library's stronghold solver `conservatory` baked
as a world3d place. The player walks it with WASD, the mouse dragged with the right button turning the camera, and
has the money, the watering can and the shears of `player.start` in `assets/demo_plants3d.json`. One strawberry
stands in a pot on the bench nearest them (`house.start`).

- E at a plant takes them into the care scene (`care.scene.json`): that plant alone, worked on as in the tend scene.
  The number keys or the buttons hold the jobs the bag allows (`player.jobs`: cut, pinch and pluck with the shears,
  tie with twine, water with the can, feed with the can and a bag of feed); a click on a part does it. Done, or
  Escape, takes them back to where they stood, the plant changed on its spot.
- E at the day bell is the next day: every plant a day older, given each condition for the day from its spot
  (`house.spots`), the upgrades within reach (`house.upgrades`) or else what it falls back to (`house.conditions`).
  A plant left without water or feed shows its badges.
- E at the shop point, by where they arrive, takes them to the plant shop (`shop.scene.json`, the solver
  `plant_shop`). E at a product on a shelf, or a small plant on a table, puts it in the cart (`stall`'s prices). E at
  the checkout pays and takes them home, the plants potted on the first free bench spots, the upgrades on the first
  free upgrade spots, everything else in the bag. A cart the money does not cover is emptied.

The money, the day and its season, and what E would do are in the top left; in the shop, the cart and its total.
`loop.sim.test.ts` plays the loop through a seat.

The places are baked by `yarn bake demo_plants3d conservatory` and `yarn bake demo_plants3d shop` (world3d's
`bakePlace`), and the rig, the plant pages and the items by `yarn bake demo_plants3d`, which also puts the items'
materials into the conservatory's looks file. None of the baked place files is committed. `dev.html?scene=<scene>`
opens any scene.

## The plants

The demo of the plants3d plugin: one plant on the ground, grown by its words in `assets/plants.json` and tended
through the seat's keys. Each plant in the sheet is its pictures and the words it grows as, each with plain numbers:
the grapevine is `canes`, the amaryllis `bulb`, the monstera `clump`, the pokeweed `forks`, the strawberry `runners`
and `crown`, the ostrich fern `shuttlecock`, the sunflower `stalk`, the lily of the valley `pips`, the Japanese maple
`branches`, the Norway spruce `whorls`, the jasmine `twiner` and the sago palm `rings`
(`plugins/plants3d/words/`, each file saying its numbers). The sheet's `jobs` are what every plant can have done to
it: cut, pluck, pinch and tie, each at every part it can take.

- Drag to turn round it, wheel to come in or go out.
- Hold G to grow it (`growing` days a second, `assets/demo_plants3d.json`).
- P prunes it as a grower prunes a vine in winter: every stem but the trunk cut back to two buds (the trunk alone,
  in its first winter).
- R replants it at the age the scene began with, uncut.

The tend scene (`dev.html?scene=tend`) is the nursery bench: a vine on its trellis, a strawberry with ripe berries,
a strawberry in a pot with its runners over the rim, a sunflower in bloom. The number keys choose what the hand
holds (`tools` in `assets/demo_plants3d.json`), every part that tool's job can work on has a handle, the one nearest the
mouse is held and what it would do glows, and a click does it:

1. cut, 2. pluck (a ripe berry plucked is picked), 3. pinch (the vine branches there), 4. take a cutting (the
piece is a plant of its own, carried and put down where the click lands), 5. put in a stake, 6. lift a plant,
7. tie a shoot to the trellis, 8. lift a pot, with the plant in it.

A plant moved, a stake put in or a pot carried never changes what the plant already grew: each plant keeps the
shapes it met as they stood (`met`). `player.sim.test.ts` plays every tool through a seat and reads the rows.

The sheet holds twelve plants. What follows is what each one's words grow. Among them: a grapevine (shoots each spring from last year's wood, canes going woody in autumn,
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
It also holds an ostrich fern. What gives the whole ostrich fern its shape, written before its rules: it has no stem
above ground, only a short dark crown on the soil, rough with the stubs of old fronds. In spring a ring of
fiddleheads comes up out of the crown, all within a few weeks: each one a frond rolled up tight into a fat green
coil, which lifts on its stalk and unrolls from the bottom up, so for days each frond is a straight lower part
carrying a coil at its top that gets smaller as it opens, until the tip is out. Each frond, once open, is a long
narrow feather: a short bare stalk, then pairs of narrow leaflets out to both sides all the way up, tiny at the
bottom and getting longer up the frond until about two thirds of the way, then quickly shorter to a short point at
the tip. The fronds stand out of the crown leaning outward a little and arch over toward their tips, each turned
round from the last, so the whole plant is a vase or a shuttlecock: narrow at the crown, wide and open at the top,
hollow in the middle. In its first year the fern is small, with a few short fronds; each year after it is taller,
with more fronds. In late summer two or three quite different fronds come up in the middle of the vase: short,
stiff and upright, their leaflets small, tight and beaded, held close up along the stalk, dark green going brown.
In autumn the green fronds go yellow and then tan, sag outward and collapse, and are gone by winter, but the brown
spore fronds stay standing in the middle of the empty crown all winter and fall in spring once the new ring of
fiddleheads is up. A frond cut through is gone past the cut, its stub left on the crown; no new frond comes that
year, and next spring the crown sends up its ring as before.
It also holds a sunflower. What gives the whole sunflower its shape, written before its rules: one thick, rough,
hairy stalk going straight up, never branching, thickest at the ground and thinner toward the top. It comes up in
spring as two oval seed leaves on a short stem, then makes a leaf every few days up the stalk: the first few in pairs
facing each other, then one at a time, each turned round from the last. Each leaf is a big rough toothed heart on a
long stalk of its own, held out from the stalk, its blade drooping. The leaves low and in the middle of the stalk are
the biggest; those near the top get smaller. By midsummer it is taller than a man, and its top makes one bud: a tight
green star of pointed bracts facing the sky. The bud swells, and its neck, the top of the stalk, starts to bend, so
the head turns to face out sideways as it opens: a big flat disc as wide as a dinner plate, a ring of golden petals
round a broad brown middle, its back a green dome rimmed with pointed bracts. A few weeks on, the petals wither and
droop, the middle swells with seed and goes dark, and the head grows heavy: the neck bends over further until the ripe
head hangs facing the ground. From midsummer the leaves go yellow and then brown from the bottom of the stalk up,
hanging shrivelled on their stalks, until by autumn the whole plant is dry and brown, its head hanging. It stands dead
through winter, and at the end of winter it falls and is gone: it lives one year. Of the seeds it dropped, three come
up next spring round where it stood, each a sunflower of its own, a little smaller; from then on each of those drops a
seed that comes up in its own place the spring after. A stalk cut through is gone past the cut, its stub left; cut
before high summer, a side shoot grows out from under the cut, upward, and makes a smaller head of its own.
It also holds a lily of the valley, the plant that shows a curved stem. What gives the whole lily of the valley its
shape, written before its rules: it spreads by a creeping root under the soil, so above ground it is a patch, not one
plant. Each spring shoots come up from the root at different places, one in its first year, three in its second and
five after that, each further out. A shoot is two broad, upright, pointed leaves on short sheathing stalks, facing
each other, leaning outward a little and curving over as they age. From the second year, between the leaves rises one
thin bare flower stalk, shorter than the leaves. Its lower part is straight; its upper part curves over in a smooth
arch to one side. Along the underside of the arch hang seven small white bells on thread-thin stalks, smallest and
still green buds toward the tip, opening from the bottom up. The arch deepens as the bells open, and deepens more as
the few bells that set fruit swell into green berries that ripen orange-red by late summer; the rest of the bells
drop. In autumn the leaves go straw yellow and flop outward to the ground, and the stalk goes pale. By winter nothing
is left above ground, and next spring more shoots come up. A flower stalk cut through is gone past the cut, a stub
left. Its flower stalk and leaf sheaths are curved stems: their `bend` is an expression of `along`, and the flower
stalk's of `carries('B')` and `oldest('B')`, so it bends under its bells and berries.
It also holds a Japanese maple, the first tree. What gives the whole Japanese maple its shape, written before its
rules: a small tree as wide as it is tall or wider, its shape made by its branches. In its first year it is a single
thin red whip with two strap shaped seed leaves at its foot and a few pairs of leaves up it, each pair facing each
other and turned a quarter round from the pair below. From its second year the trunk divides low, a little way off
the ground, into many limbs, a few more each year for its first few years, each leaning out a different way all round
it, so that from above the tree is round. Each spring every shoot tip grows on a short way with a few pairs of leaves,
and a strong tip leaves a bud on either side of its end bud, so next spring the branch forks: the middle shoot goes on
and the two side shoots go out flat to either side. The further a shoot is from the trunk, the weaker it grows; the
weakest stop lengthening. A limb climbs at first, then arches over as it grows longer and heavier, its tip turning up
a little, so the crown is a low dome of layered twigs. A maple leafs only on new wood, but the old wood is set all
along with short spur shoots, each putting out a pair of leaves every spring for a few years, so the limbs are leafy
all along and not only at their tips. This year's shoots are red, older wood grey green, the trunk a smooth grey, and
every stem is thicker the more it carries. The leaves are small, on long thin red stalks, palmate, cut deep into seven
narrow toothed lobes. In spring the new leaves come out soft and copper red, with small clusters of dark red flowers
hanging from the weaker shoots of older trees; the leaves go fresh green, and each flower cluster becomes a pair of red
winged seeds hanging under the leaves. In autumn the leaves turn orange and then scarlet, the outer twigs' first, the
seeds go brown, and then all fall, leaving the bare branches all winter. A branch cut through is gone past the cut, a
stub left, and at the next spring the stub breaks into two shoots that grow on from there.
It also holds a Norway spruce, the first evergreen and the first tree shaped as a cone. What gives the whole spruce its
shape, written before its rules: one straight trunk going up and never forking, and round it tiers of branches, a
whorl of them each year standing out all round it, each tier turned round from the one below, with two smaller
branches between each tier and the next. Each spring the trunk's tip grows one shoot, longer each year the tree is
older, and the next whorl breaks at its foot, so the lowest tier is the oldest and longest and each tier above is
younger and shorter: the tree is a narrow cone ending in one upright leader. Each branch grows on from its tip every
spring and puts out a side shoot to either side, flat, so a branch is a flat fishbone of twigs; the side twigs fork
again the same way, and their side twigs grow on without forking. A branch leaves the trunk climbing, and as it grows
longer and carries more it droops, its tip turning up. Every twig is covered in short stiff dark green needles, so the
foliage lies in layered sprays along the branches. In late spring every tip breaks bud into a tuft of soft pale
yellow-green new shoot, which darkens to the old green by midsummer, so in spring the whole tree is tipped with pale
green. Needles stay on for five years and then fall, so the old wood near the trunk is bare and the foliage is a shell
on the outside of the cone. Nothing else changes with the seasons: it stays green all winter. Its trunk is grey-brown
and thicker the more it carries, its twigs orange-brown. In its first year it is a seedling: a short stem with a star
of seven thin seed leaves and a tuft of needles growing up from their middle. The seed leaves die in its second year,
which is a single shoot clothed in needles; the first whorl comes in its third. A young tree makes no cones. A stem cut
through is gone past the cut, a stub left; with its leader cut the tree grows no taller, and its branches grow on.
It also holds a jasmine, a second climber. What gives the whole jasmine its shape, written from its rules: three thin
green shoots go up from a short woody base, each a different way, laying a pair of small leaves facing each other at
every node, each pair turned a quarter round from the last, and a side shoot at every fourth node. Like the
grapevine, each shoot tip senses how far it is from the trellis: it turns toward a post or wire within half a metre,
holds to it within 3 cm, and lets go heading down. A node made near support does not droop. Away from it, the shoots
droop more the longer they get. Each shoot grows until late summer, and when it has made enough nodes it ends in a
cluster of four flowers: green buds that open white, stay open for about two months, then dry brown and fall. Next
spring a new shoot grows on from where each ended, and the last two buds of last year's wood break into side shoots,
so by its third year the jasmine is a mound smothering its post, draped over the wire and running out along the
ground. Its stems go from green to olive to woody brown over their first months. Its leaves stay on through winter
and fall at about twenty months. A shoot cut through is gone past the cut, its stub left, and the stub breaks into a
new shoot before late summer.
It also holds a sago palm. What gives the whole sago palm its shape, written before its rules: one short, thick trunk
that never branches, dark brown and rough with the stubs of old leaves, and on top of it a crown of long, stiff,
feather-shaped fronds standing out all round. The fronds make the shape. They come in flushes: once a year, in late
spring, a ring of new fronds comes up together out of the middle of the crown, straight up, soft and pale yellow-green
and short. Over a few weeks they lengthen, harden, darken to the old glossy dark green and lean out to join the
crown. Each ring leans further out every year it ages, so an old crown is layered: the newest ring upright in the
middle, last year's leaning out, the oldest nearly level with their tips arched down. A frond lives three years, then
goes yellow, then brown, hangs down along the trunk and falls, leaving its stub. Each flush sits on top of the last,
so the trunk grows a little taller every year, thickest at the bottom. In its first year it is a swelling at the
ground with three small fronds; the next year's ring is six, then nine, then twelve every year after, each ring's
fronds longer, up to a metre. It stays green all winter. A frond cut through is gone past its stalk, a stub left on
the trunk.

The scene has a trellis beside the plant: three posts and two wires, shapes3d's shapes, which plants3d keeps every
plant out of. The grapevine grows on it: its shoot finds the post next to it, climbs it, arches over the top and
hangs, and in its second year the shoots that break from that cane drape the post and the wires.

The grapevine is not grown from its seed when the scene starts: it is loaded already 480 days old from
`assets/grown/grapevine_480.json`, which its row names as `grown`, and grown on from there. That file was grown offline
among the trellis with `yarn grow-plant games/demo_plants3d/main.scene.json grapevine 480
games/demo_plants3d/assets/grown/grapevine_480.json`; run it again after changing the grapevine's numbers.

`dev.html?plant=<name>&age=<days>` shows any of them at any age, with every number of the sheet editable live.

`yarn bake demo_plants3d` packs the library's generated pictures the sheet names into `assets/plants/`.

## The needs scene

`dev.html?scene=needs` holds the test plants, none of them a real plant, each made to show one way the conditions a
game gives a plant shape it. A condition is any name the game gives a plant with a number (`give`); plants3d knows none
of them. Every plant starts perfect: the sheet's `weaknesses` say which conditions wear a plant down, by how much each
step outside its range and how fast it recovers inside, and each plant lists the ones it has and the states those
counts and conditions put it in. The `conditions` folder of the dev page gives each condition the sheet names to every
plant, and the readout lists the states each is in.

- **plain**, weak to nothing: the same plant whatever it is given.
- **hungry**, short of nitrogen: a few steps short and it is pale and smaller, and comes back; long short and it walks
  down, yellowing, dropping its leaves, withering, sagging, stopped, dead; fed again before it dies, it climbs back,
  the leaves it lost lost.
- **extremes**, weak to nothing: it flowers only in very dark or very bright light.
- **wet** parches when dry; **dry** drowns when soaked: the same watering takes them opposite ways.
- **fussy**, short of phosphorus, drowned and scorched: each weakness more wears it down faster.
- **pod** and **bead**: two of each. Every fruit grows by its share of the plant over every flower and fruit on it:
  pod's one fruit left, the rest plucked, swells far bigger; bead's hardly changes. Short of nitrogen, their fruit grow
  half as fast.

Over each plant hang round badges, one for every state it is in and every weakness wearing it down: a slashed drop
when thirsty, a drop in waves when overwatered, a blazing sun for too much light, a leaf or a flower with a down
arrow when short of nitrogen or phosphorus, a leaf for each step of decline down to a bare stick when dead, a crack
for stressed, a flower, a bud with a moon, a bulb in soil, and one for each season. Each is a kit item of the
library's `pro-ng/kit/icons/plants/`, baked from `assets/demo_plants3d.items.json` and drawn by item3d; the scene's
`world.plants3d.badges` says which badge is which name. The scene starts wet dry, dry soaked, fussy short of
phosphorus, soaked and in bright light, and extremes in bright light, so holding G shows each go down.

Their words are `shoot` and `pods` (`plugins/plants3d/words/`), and their pictures plain coloured shapes, written into
the shared cache's `generated/flat/` by `sh games/demo_plants3d/assets/flat.sh` before the bake. `needs.sim.test.ts`
proves each one's story.

## Benchmarking the plants

Three scenes hold every plant of the sheet, each loaded grown from its file, for measuring how plants draw with nothing
grown: `bench_young` at 120 days, `bench_grown` at 840 and `bench_old` at 1920, each plant's row set at the age its
file was grown to, so the workers grow no step of it (plants3d grows on from a grown file only past its age). The
strawberry in `bench_old` is at 840 days: at 1920 its runners and their daughters' runners make 1.8 million modules,
a 68 MB file. The jasmine in `bench_old` is at 840 days too: at 840 it is already 30,602 modules. Their definitions
are `assets/bench.json`, main's with `growing` 0, so holding G ages nothing. Each has a trellis by its grapevine and
one by its jasmine, and its own atlas and pages, which the bake writes for every scene. Their files are
grown with `sh games/demo_plants3d/assets/bench.grow.sh` from core's root, which grows each plant actor of each scene
to its age into the file it names; run it again after changing a plant's numbers. `dev.html?scene=<scene>` enters one,
and the benchmark: `node .claude/skills/benchmarking-a-game/bench.mjs <server> demo_plants3d bench_young bench_grown
bench_old`.

## Playing it

`yarn dev`, then `/games/demo_plants3d/index.html` (or `dev.html` for the testbed). Its server: `yarn serve
demo_plants3d`, then `/games/demo_plants3d/client.html`.

## Remaking the art

`yarn bake demo_plants3d` reads the generated pictures the library's `pro-ng/generated/make.mjs` made into the shared
cache (`~/patchwork-cache/generated/`: `sprigs/grapevine_*` and `sprigs/jasmine_*` and, in `houseplant_leaves/`,
`amaryllis*`, `monstera*`, `pokeweed*`, `strawberry*`, `ostrich_fern_*`, `sunflower*`, `lily_of_the_valley*`,
`japanese_maple*`, `norway_spruce*` and `sago_palm*`, and the test plants' `flat/*`, which `assets/flat.sh` writes) and writes `assets/plants/main.atlas.json` and
`assets/plants/main.pages.ktx2`, and each bench scene's atlas and pages beside them.
