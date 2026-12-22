# demo_imprint3d

A hatch driven over land that has snow on its high ground, mud where it is wet and sand on its low ground, and X
Bots walking between them. Everything stands on the firm ground under it: the hatch's tyres leave their tread, the
bodies' feet the shape of their soles, and a body the hatch runs into falls and leaves a print of itself, lies a
while and gets up. Each imprint fills back in at its ground's own pace: snow in two minutes, sand in forty seconds,
mud in ten minutes.

The land is `assets/land.json`, written by `assets/land.mjs`: demo_grass3d's rolling hills, the cc0 Grass004
ground, and a ground layer each of snow, sand and mud, its `soft` saying how deep it is and how fast it fills in.

## Controls

w and s or the triggers are the pedal (s from a stop reverses), a and d or the stick steer, space brakes.

## Playing it

- `yarn dev`, then `localhost:5173/games/demo_imprint3d/index.html`.
- `yarn serve demo_imprint3d`, then `localhost:5173/games/demo_imprint3d/client.html`, drives it against the
  game's server.
- `dev.html` is where the imprints are judged: the ground is a checkerboard of 0.1 m squares and there are no shadows,
  so nothing but the imprints marks it. `?ground=own maps` and `?shadows` bring them back. It has imprint3d's panel,
  how soft each ground is, a button that lays the bodies down, a readout, and views that hold the camera: `feet in
  snow`, `feet in sand`, `feet in mud` (the newest footprint there), `tyre`, `over`, `far away` and more;
  `?view=<name>` starts in one.

## Remaking the art

`yarn bake demo_imprint3d`:

- cuts the ground's maps (grass, snow, sand, mud) from `assets/cc0-textures.json` into `assets/ground/`, from
  the library's cc0-textures sets;
- runs `assets/demo_imprint3d.bake.ts`, which bakes `assets/xbot.glb`, the library's Mixamo X Bot
  (`characters/xbot/xbot.fbx`) with the clips `assets/xbot.rig.json` names, and writes the rig's measures back
  into it.

`node games/demo_imprint3d/assets/land.mjs` writes the land.

## Credit

- The X Bot and its clips: Mixamo (Adobe).
- The ground maps: Grass004 (ambientCG), snow_02, coast_sand_03 and brown_mud (Poly Haven), all CC0, through
  cc0-textures.com.
