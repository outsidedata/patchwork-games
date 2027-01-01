# demo_terrain3d

terrain3d's demo: an eye flown over a valley of four biomes, meadow, crags, glacier and desert, with lakes, a road and
weather. The same valley is drawn at three tiers, UHD, HD and lofi. A fourth scene, `heights`, shows heightmaps, and a
fifth, `farmland`, farm fields over rolling hills.

| Key | What it does |
|---|---|
| W A S D | fly |
| Space, C | up, down |
| Shift | fly faster |
| mouse wheel | fly pace |
| click | the mouse looks; dragging with the right button looks too |
| 1, 2, 3 | UHD, HD, lofi |
| T | a filmed tour of the valley |

## Playing it

`yarn dev`, then `/games/demo_terrain3d/index.html`. With its server, `yarn serve demo_terrain3d`, then
`/games/demo_terrain3d/client.html`.

`dev.html` has keys of its own, listed at its top, and a panel that sets every number of the land's file.
`dev.html?scene=<scene>` enters one scene: `uhd`, `hd`, `lofi`, `heights` or `farmland`.

## The heights scene

A checkerboard ground with four heightmaps on it: a mound, a crater, the letter F and a hill. The hill has a painted map,
`assets/heights/hill-paint.png`, a second picture of the same size. `assets/heights.json` says which surface each of its
colours is and which texture each surface is drawn with. A pixel's alpha is how strongly it is painted.

## The farmland scene

Gentle hills covered to the horizon in farm fields, a warped Voronoi pattern with a hedge between every two, seen from 200
metres up. Open it with `dev.html?scene=farmland`. The pattern is terrain3d's `voronoi`
operator in `assets/farmland.json`: each field's number picks one of five biomes, the distance to its edge a sixth, the
hedge, and each ground texture lies where its biome is.

lod3d stands low poly bushes, oaks, birches and poplars along the hedges, by a rule on `biome:hedge` in `farmland.scene.json`.

## Remaking the art

- `yarn bake demo_terrain3d` cuts the ground textures into `assets/ground/` from the sets `assets/cc0-textures.json` names,
  and builds the plants `assets/demo_terrain3d.items.json` names into `assets/items/`.
- `node games/demo_terrain3d/assets/heights.mjs` draws every picture in `assets/heights/`. It reads nothing.
- `node games/demo_terrain3d/assets/valley.mjs` writes the valley's `uhd.json`, `hd.json` and `lofi.json`. It reads nothing.

## Credit

- The ground textures are CC0 sets from cc0-textures.com, named in `assets/cc0-textures.json`.
- The loading graphic's letters are Helvetiker Bold, by Magenta ltd, whose licence is in `assets/helvetiker_bold.typeface.json`.
