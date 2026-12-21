# demo_rpgroom

Every system of the rpg3d plugin (`plugins/rpg3d`) on one flat floor, each a short walk from the start, with a test for
each that takes seconds. demo_rpg3d is the same systems played as a story in a village; its bodies, icons and effects
are copied from there.

## Playing

`yarn dev`, then `localhost:5173/games/demo_rpgroom/index.html`. Pick a class. In front of you are the old woman (a
quest), the smith (a shop, and the forge) and the priest (enchanting, and a second quest). The dead are to the left, and
walking far enough behind you wakes the Barrow King.

W A S D moves, Shift runs, the right mouse button turns the view, F talks, 1 to 4 answer. J, K, Q and R fight and
Control blocks. B is the bag, C what you wear, G the forge, L the quests. All of them are the player's `keys` in
`assets/room/defs.json`.

## Testing

`yarn vitest run games/demo_rpgroom` runs them all, and one file runs alone:

| file | what it plays |
| --- | --- |
| `room.talk.test.ts` | what people say, and when they say something else |
| `room.quests.test.ts` | both quests, from the offer to the reward |
| `room.vendor.test.ts` | buying, selling, buying back, stock running out and returning |
| `room.crafting.test.ts` | learning a recipe and forging it |
| `room.enchanting.test.ts` | blessing a blade |
| `room.equipment.test.ts` | what each class starts with, wearing, holding, the quick bar |
| `room.fight.test.ts` | every way an ability lands, costs, cooldowns, wards, blocks, loot, dying and getting up |
| `room.place.test.ts` | who stands where, who comes back, what wakes the king |
| `room.boss.test.ts` | the Barrow King's phases, blows, servants and death |

They send the messages the page's keys send to the real game (`room.play.ts`) and read every number from the files in
`assets/room/`. A test named `KNOWN FAULT` fails because of a fault in rpg3d, and passes once that is fixed.

## Changing it

Who stands where is `assets/room/landmarks.json`; who they are, when they come back and what wakes the king is
`assets/room/place.json`. Everything else is the file of its system in `assets/room/`.
