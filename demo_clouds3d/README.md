# demo_clouds3d

clouds3d's clouds over terrain3d's hills and mountains, under skydome3d's sky, with a small jet to fly through them and
the ground to look up at them from.

## Playing it

`yarn dev`, then `/games/demo_clouds3d/index.html`, or `dev.html` for a switch for each layer of clouds, a slider on every number of them, and
skydome3d's own panel for the hour of the day and the sky. Over its server: `yarn serve demo_clouds3d`, then
`/games/demo_clouds3d/client.html`.

| Key | Flying | On the ground |
| --- | --- | --- |
| W S, up and down | nose down, nose up | walk |
| A D, left and right | roll | step sideways |
| Q E | rudder | |
| Shift, Control | throttle up, down | Shift runs |
| F | down to the ground | back into the jet |
| R | start again | start again |
| left drag | | look round |

The clouds are `world.clouds3d` in `main.scene.json`, the land `assets/land.json`, the jet's shape `assets/jet.json`.

## Remaking the art

`yarn bake demo_clouds3d` cuts the ground's textures into `assets/ground/` from the sets `assets/cc0-textures.json`
names, which it reads from the library. The jet is drawn from `assets/jet.json` and needs no bake.

## Credit

The ground's textures are CC0, from cc0-textures.com.
