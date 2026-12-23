# demo_archer3d

archer3d's demo: an archery range. An X Bot draws, aims and shoots the library's compound bow at three straw bales, 10,
25 and 50 metres off. A longer draw shoots a faster arrow that does more damage. Arrows fall as they fly, so the far bale
is hit by aiming above it, and they stand where they hit.

| input | does |
|---|---|
| click | takes the mouse |
| left button, held then let go | draws, then shoots |
| mouse, wheel | looks, moves the camera in and out |
| W A S D | moves |
| Shift | runs |
| Space | dodges the way it moves, or dives running |
| B | puts the bow away, or takes it out |

The stand to the left has steps up one end and a drop at the other.

- `assets/archery.json`: the bow, its draws, its grip and its string (archer3d).
- `assets/flights.json`: how each draw's arrow flies (volley3d).
- `assets/xbot.motion3d.json`: every move, from the Pro Longbow Pack (motion3d).
- `assets/demo_archer3d.items.json`: the bow, `modern/archery/compound_bow`. `yarn bake demo_archer3d` builds it, the
  arrow and the archer.
- `plugins/range`: the bales.
