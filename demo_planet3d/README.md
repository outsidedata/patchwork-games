# demo_planet3d

The demo of planet3d: a planet 30 km in radius with the Earth's map, seamless from the ground to space.

| Scene | What | `dev.html?scene=` |
|---|---|---|
| `tour` | fly anywhere by eye, from a person's height to space | `tour` |
| `launch` | a rocket3d rocket from Cape Canaveral into space | `launch` |
| `flight` | a flight3d jet over the south of France, and the whole planet to fly round | `flight` |

**Keys.** W S A D and Q E are the stick, Shift and Control the throttle, or up and down on the tour. Space launches the rocket, lets the jet go, and climbs to
space on the tour. Drag to look, the wheel to come nearer, R to start again.

**Playing it.** `yarn dev`, then `/games/demo_planet3d/index.html`; over a network, `yarn serve demo_planet3d`, then `client.html`. The first time, run
`yarn bake demo_planet3d`: the rocket's and the jet's models are not in the repo.

**The maps.** `assets/globe.png` is the planet's heights and `assets/biomes.png` its biomes, both the whole world, 180 west to 180 east. Paint over either
to change the planet. `assets/planet.json` is the terrain3d field that reads them and gives each biome its hills.

**The testbed.** `dev.html` has the views `grid`, `squares` and `who` (what planet3d draws in blue, everything else in orange), places to visit, the hour and the
look's numbers.

**Remaking the art.** `yarn bake demo_planet3d` builds the rocket's parts (`assets/rocket.items.json`) and the jet (`assets/plane.items.json`) from the library's
pro-ng, and their two looks files, and cuts the ground's textures (`assets/cc0-textures.json`). `assets/globe.py <tiles>` draws the two maps, and is run by hand: its
header says where the tiles come from.

**Credit.** The heights are made from the Terrain Tiles on AWS (https://registry.opendata.aws/terrain-tiles), zoom 4. The ground's textures are CC0.
