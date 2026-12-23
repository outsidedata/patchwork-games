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

## The arena

`localhost:5173/games/demo_rpgroom/dev.html?scene=arena` is the same floor with three more classes on it, the brawler,
the gunfighter and the archer. The brawler fights bare-handed: a hit lands where the fist or the shin touches, freezes you both, and shoves, bends and bloodies the
one struck (`plugins/fight3d`). To the right of the start stands a practice zombie that never fights back and walks back
to its spot; the dead and the Barrow King are where they are in the room, with more health.

| key | the brawler |
| --- | --- |
| J, three times | jab, cross, hook |
| K | roundhouse kick; after a J, an uppercut, and again a hurricane kick |
| Q | MMA kick standing, flying kick moving |
| R | taunt: more power for a while |
| Control | guard, and strafe |
| E | roll; dive running; side step or step back in guard |

A hit that takes enough health knocks them down (`knockdown.from`). What a punch or kick takes is
`assets/arena/gas3d.json`; how it feels when it lands is `world.fight3d` in `arena.scene.json`.

The gunfighter carries a pistol (`plugins/guns3d`) and always faces where the camera looks, which sits over the
shoulder. A round goes where the reticle in the middle of the screen points, and takes what its ability says from
whoever it hits.

| key | the gunfighter |
| --- | --- |
| J, or the left mouse button | a shot |
| K | fan: three rounds, each thrown wider than the last; then it cools |
| Q | a heavy round: takes more, costs mana, then it cools |
| R | steady: more power for a while |
| Control | the pistol up to the sights: the view goes down them, and the rounds group tighter |
| T | reload; the trigger on an empty pistol reloads too |
| E | roll; dive running; side step or step back with Control held |
| right mouse button, dragged | turn the look |

The class and its pistol are `gunfighter` in `assets/arena/classes.json` (`gun`), what each ability's round takes is
`assets/arena/gas3d.json` (`delivery: { gun: { rounds } }`), and the pistol itself, its magazine, cone, kick, sights and
moves, is `assets/arena/guns.json`. Its flash, smoke, dirt, case and magazine are in `assets/arena.effects.json`, the
arena's copy of `assets/effects.json`.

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
| `arena.fight.test.ts` | the brawler's punches and kicks, and what they do to the one they touch |
| `arena.class.test.ts` | the brawler as a class: keys, costs, guard, dodges, gear, people, a quest, dying |
| `arena.gun.test.ts` | the gunfighter: the pistol in hand, the shot, the fan, the heavy round, steadying, the sights, the reload |
| `room.move.test.ts` | a fighter with the sword put away turning to run straight back from a stand |

They send the messages the page's keys send to the real game (`room.play.ts`) and read every number from the files in
`assets/room/` and `assets/arena/`.

## Changing it

Who stands where is `assets/room/landmarks.json`; who they are, when they come back and what wakes the king is
`assets/room/place.json`. Everything else is the file of its system in `assets/room/`.
The arena reads its own copy of the files that differ, in `assets/arena/`, and the room's for the rest. Its two enemy
bodies, with the clips that throw them down and get them up, are baked by `yarn bake demo_rpgroom`, and so are the
pistol, its case and its magazine (`assets/arena/items.json`), the looks they are drawn in (`assets/arena/arena.looks.json`)
and the pistol held on the class screen. The gunfighter's four icons are drawn by `assets/icons/gunfighter.icons.py`.

The archer shoots a compound bow (`plugins/archer3d`) and always faces where the camera looks. One press takes an arrow,
draws, holds as long as the ability says and lets go; a roll before then lets the bow down and costs nothing.

| key | the archer |
| --- | --- |
| J | a quick arrow |
| K | a full draw: hits harder, then cools |
| Q | a broadhead: hits hardest, and costs mana |
| R | steady: more power for a while |
| E | dodge the way the stick is held; dive running |

The bow is `assets/arena/archery.json`.

## The sword

The fighter's sword is arcade (`plugins/melee3d`): whoever is in front and in reach is hit. Its reach is `weapons.json`,
in `assets/room/` and `assets/arena/`. In the arena the hit freezes and shoves as a punch does.

## The spells

The wizard's are `spells.json` in the same two folders (`plugins/spell3d`). What each costs and does is `gas3d.json`.
