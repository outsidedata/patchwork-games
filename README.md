# patchwork-games

The demo games of Patchwork: small, light games, each showing one part of core working, and the
living reference for how things are built in core. Each one ships baked: its art built and
compressed (meshopt geometry, WebP textures), so it plays from a clone with no Blender and no
library.

Clone it as `games/` inside a core clone, then play a demo:

```
git clone git@github.com:outsidedata/patchwork-games.git games
yarn vite
```

and open `/games/<game>/index.html`. A demo's server is
`node --experimental-strip-types games/<game>/<game>.server.ts`, with `/games/<game>/client.html`.

A demo's art is made again with `yarn bake <game>`, which reads the raw parts from
`PATCHWORK_LIBRARY` and runs the scripts beside the demo's art (`yarn health` checks the machine has
what it needs).

## The demos

- **demo_audio**: a row of cars, one for each engine the library's sounds can make, each heard as
  you drive it, and a row of guns on plinths.
- **demo_audiodaw**: a music studio on the audiodaw plugin: a rack, a mixer, a piano roll and an
  arrangement.
- **demo_box2d**: box2d's bodies and joints side-on: a pile, a one-way platform, a seesaw, a car to
  drive, a ragdoll, a rope and a piston, with spawning, explosions and wind.
- **demo_box3d**: box3d's bodies and joints in an arena: piles to knock over, every shape, a hinged
  door, a pendulum, a sprung plank and a welded chain, with a ball to fire and an explosion.
- **demo_bugs2d**: bugs2d's bugs: a garden from above by two cameras, with butterflies, dragonflies, bees, gnats, ants that go round two crates and a spider building its web,
  and a porch from the side.
- **demo_clouds3d**: clouds3d's clouds over hills and mountains: a small jet to fly through them, and the ground to
  look up at them from.
- **demo_fabric2d**: fabric2d's cloth: a yard of flags, banners and covers from above by two cameras, and a wall from the side, each with a hero in a cape.
- **demo_fight2d**: a hero on fight2d against waves of brutes, guards and archers, in a street side-on and a ring from above.
- **demo_gamepads**: what the player plugin reads of every gamepad, drawn live.
- **demo_gameui**: the conventions of the `ui` plugin, each shown by a kind of its own, and two finished
  designs to copy, a rally game's and a hotel mystery's, each a menu and a screen where a map is picked.
- **demo_flight2d**: planes on flight2d under sky2d's sun and clouds2d's clouds: an airfield seen isometrically, with a course of hoops and a runway to land on, and a front seen from above, with waves of planes and
  balloons to bring down.
- **demo_gpuparticle2d**: gpuparticle2d's particles: a storm that fills the screen, and demo_particle2d's three halls drawn on the GPU.
- **demo_grass2d**: grass2d's grass: a meadow to walk through, a field to drive tracks through, and hills from the side.
- **demo_tanks2d**: three tanks on tanks2d: a farm seen isometrically, with waves of tanks, a river to ford and trees that go down under the tracks, and a town seen from above, with tanks and fuel dumps
  to clear against the clock.
- **demo_item2d**: an isometric yard of kit items drawn as sprite sheets, houses, an airplane, a mailbox, and people
  holding and wearing them, with a wrench, a torch and a sword to pick up.
- **demo_motion2d**: a hero on motion2d in a side-on yard and an isometric one: nine weapons with chained blows, a ledge, a
  ladder, a rope, a pool, walls to vault and climb, and dummies to hit.
- **demo_motion3d**: an X Bot on motion3d over a checkerboard yard: zones where the use key plays
  each zone's clip, a wall's lip to hang from, shimmy along, climb up or drop from, and a chair to
  sit in.
- **demo_animal2d**: the library's animals as pixel art on animal2d and npc2d, a meadow isometric and straight on from above, and a bank from the side: wolves that
  hunt, does that bolt, ducks on the pond, a bear, and the seat as any of the four.
- **demo_npc2d**: an isometric village on npc2d: villagers who run from a drawn sword, guards on their rounds who fight, a bell
  that calls them, and bandits who raid from a hill.
- **demo_npc3d**: NPCs on npc3d that see, notice, remember, hear and choose what to do: sentries,
  guards hunting intruders through a town, people running from the shots, and walkers taking
  nav3d's baked routes round a wall.
- **demo_ocean3d**: the ocean3d sea alone, buoys and a boat riding it, every number of it on a
  panel in its `dev.html`.
- **demo_ocean2d**: a sea on ocean2d, isometric round an island and side-on off a beach: a speedboat to drive, a sailor who walks the jetty and the decks and swims, boats, buoys, crates and
  containers that ride the waves and are shoved about, breakers on the sand, and a storm to raise.
- **demo_particle2d**: particle2d's effects running on their own in a flat hall: a row of exhibits
  on plinths, a kite with a trail and a ball that throws up dust where it lands.
- **demo_pbd2d**: pbd2d's grains: a yard where a jeep drives through heaps of dirt, mud, snow and sand, by two cameras, and a hopper from the side.
- **demo_physics2d**: physics2d three ways: a concrete yard of crates, barrels, balls and ramps from above by two cameras, a hill with a rope bridge and a tower from the side, and a desert with no end,
  with a jeep to drive through all of it, and people who fly when it hits them.
- **demo_particle3d**: particle3d's effects fired from a craft you fly over a yard at dusk: a blast,
  sparks, smoke, a gun's tracer, a laser, lit flares, a comet and a rocket.
- **demo_postprocess3d**: postprocess3d's effects over an avenue of lamps, each turned on and off with a
  key: depth of field, chromatic aberration, a vignette, a LUT with three looks and the PlayStation's dither.
- **demo_ragdoll3d**: three X Bots round a block of TNT between ramps, a pump shotgun and sticks of
  dynamite to drop or throw, and box3d ragdolls left where they are shot or blown up.
- **demo_robots**: the library's low-poly robots, droids and mechs on one floor, each going about by itself on mech3d,
  and any one of them yours to drive.
- **demo_shapes2d**: every shape of shapes2d walked among, side-on and isometric: slopes, steps, one-way platforms, a Tiled
  map's ground, lifts and a raft.
- **demo_skydome3d**: the sky, the weather and the clouds over flat sand.
- **demo_smash2d**: smash2d's buildings: a street to drive a jeep through or blow up, by two cameras, and a building site with a wrecking ball.
- **demo_terrain2d**: terrain2d's land in an isometric valley, in hills side-on, and on ground with no end: cliffs, ramps, water to wade, a cave.
- **demo_terrain3d**: a valley drawn by terrain3d at three tiers, uhd, hd and lofi.
- **demo_walker**: an X Bot on walker over a checkerboard course of stairs, ramps, a pond, a ladder
  and a parkour yard, and the game's own plugins that extend walker with climbing, sitting, cover,
  vaults, wall runs, rolls, slides and flips.
- **demo_world2d**: the library's light lab as an isometric pixel-art place on world2d: roofs that lift as the hero walks in, baked shadows, a hearth, a
  torch to carry, doors and a lever, day and night.
- **demo_world3d**: pro-ng's castle town and a village, each a place world3d draws and hands to the
  plugins that walk, route and shade it, with people going about it and torches at night; and a bridge.

MIT, Outside Data, but for art a demo credits to someone else under its own licence.
