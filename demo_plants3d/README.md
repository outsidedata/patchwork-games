# demo_plants3d

A greenhouse of plants that grow, drawn by core's `plants3d` plugin. Every plant of the library's pro-ng kit that
has generated pictures is in it, each one's stems laid out level on level and its leaves, sprigs and flowers hung on
them as cards carrying those pictures.

## The files

- `assets/plants.json`, the plant sheet: each plant's picture sets (copied from its kit kind, so none is made again),
  its stems and what they carry. `assets/sheet.mjs` writes it, and `main.actors.json`, where each plant stands.
- `assets/demo_plants3d.bake.ts`: `yarn bake demo_plants3d` packs the placed plants' pictures onto the pages in
  `assets/plants/` (`main.atlas.json`, `main.pages.ktx2`).
- `assets/demo_plants3d.json`: the eye's and the greenhouse's numbers.

## The page

`yarn dev`, then `localhost:5173/games/demo_plants3d/index.html` or `dev.html`.

| Key | What it does |
| --- | --- |
| WASD, Space / C, Shift | walk, rise and sink, faster |
| right-drag, wheel | look, pace |
| hold G | the plants grow fast |
| R | every plant cut back to planted |
