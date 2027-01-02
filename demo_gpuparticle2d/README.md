# demo_gpuparticle2d

The demo of gpuparticle2d (`plugins/gpuparticle2d`): particle2d's effects with every particle on the GPU. Every scene plays itself.

- `storm`, isometric: a snowstorm over a stone floor, snow lying on all that stands there, a bonfire in the wind, and an explosion every second and a half: sparks and debris that bounce,
  smoke that is torn away, streamers, and a scorch. Some seventy thousand particles.
- `main`, side-on, `isometric` and `topdown`: the three scenes of demo_particle2d, from the same effects files. Open both demos beside each other to see that they are the same.

## Keys

Tab, or Back on a gamepad, goes to the next scene. A click throws an explosion where it is.

## Files

- `assets/storm.effects.json`, `assets/storm.shapes2d.json`, `assets/storm.json`: the storm.
- `assets/effects.json`, `assets/court.effects.json` and the rest: demo_particle2d's own.

It has no art: every picture is a shape of the plugin's own.

## Playing it

`yarn dev`, then `localhost:5173/games/demo_gpuparticle2d/index.html`, or `dev.html` for the testbed. With a server: `yarn serve demo_gpuparticle2d`, then `client.html`.
