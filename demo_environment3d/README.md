# demo_environment3d

Five balls and a knot standing in a field, lit by a photograph of the field. The scene's light, its
reflections and what is behind everything are one HDRI, Poly Haven's `kloofendal_48d_partly_cloudy`
(CC0), handed to environment3d as `world.environment3d.hdri`. A `sun` pointed where the photograph's
sun is casts the shadows, onto a ground that shows only shadows. The camera goes slowly round.

The balls, left to right: a mirror, brushed steel, gold, red gloss and white chalk. The knot is chrome.

## Files

- `main.scene.json`: environment3d's `hdri` and `sun`, the catalogue entry of the `.hdr`, render3d's
  camera.
- `assets/demo_environment3d.json`: the stage: its ground, its things and the camera's orbit.
- `stage.client.ts`: draws the stage and moves the camera.
- `assets/demo_environment3d.bake.ts`: brings the HDRI in from Poly Haven (`yarn bake demo_environment3d`).
- `dev.html`: `index.html` with the page on `window.__page`, so a driver can take the camera
  (`render3d.claim`) and look from anywhere.

## Another place

Pick a panorama on polyhaven.com/hdris, put its id in the bake, bake, point the catalogue entry at
the new file, and turn the `sun` toward its sun.
