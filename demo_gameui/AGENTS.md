# demo_gameui — the UI reference

This game is not a game. It is the living reference for drawing a HUD and menus with core's `ui`
plugin (`plugins/ui/ui.plugin.ts`). Every file here shows one convention, done the way core wants
it done. When you build UI for a game, find the convention below, open its file, and copy its
shape.

Open it: `yarn dev`, then `localhost:5173/games/demo_gameui/index.html`. That is the scene `main`, a card to a
convention. Two more scenes, `stagerally` and `grandhotel`, are finished designs to copy a look from (The two
designs), four more are whole role-playing interfaces (The four role-playing designs), and `dev.html?scene=<scene>` opens each.

## What you are looking at

- **The scene is not the UI.** A 3D scene draws on render3d's canvas: a DNA helix turning slowly,
  drawn by the game's own `helix` plugin, which knows nothing of the UI. The UI is a second,
  transparent canvas of PixiJS laid over it. Everything on the cards is the UI.
- **PixiJS draws all of it.** Text is `PIXI.Text` (the browser's fonts) or `PIXI.BitmapText` (a
  bitmap font from the loader). Shapes are `PIXI.Graphics`. There is no HTML and no CSS.

## Where each convention lives

| Convention | File | Panel |
| --- | --- | --- |
| Text styles and a palette from `world.ui.styles` | `specimen.client.ts` | `specimen` |
| `ui.button` in four styles, each tap doing something | `buttons.client.ts` | `buttons` |
| A picture on the HUD (`"for": "ui"`), a bitmap font, a bitmap button | `badge.client.ts` | `badge` |
| `ui.bar`, segments and a ring drawn with `Graphics` | `meters.client.ts` | `meters` |
| A score, a timer and lives in a corner | `hud.client.ts` | `hud` |
| Notifications that slide in, stack and fade | `toasts.client.ts` | `toasts` |
| `ui.iris`, the circle a scene change closes on | `iris.client.ts` | `iris` |
| A nameplate and health bar over a thing in the world (`ui.pin`) | `player.client.ts` | `names` |
| An arrow at the edge pointing at a thing off screen (`ui.project`) | `beacon.client.ts` | `edge` |
| A panel drawn on a screen in the 3D world (`ui.surface`) | `monitor.client.ts` | `monitor` |
| A menu the player opens (`key`, `modal`, `group`, `ui.opened`) | `menu.client.ts` | `menu` |
| A second menu in the same group | `help.client.ts` | `help` |
| A screen the game puts up (a pause the server holds) | `pause.client.ts`, `pause.sim.ts` | `pause` |
| Keyboard and gamepad through `control`, so a pad works the menus, bound only for the row that is `mine` | `player.client.ts` | — |
| One look shared by every panel (a plugin of the game's own) | `plugins/cards/cards.plugin.ts` | all |
| Scenery under the UI that knows nothing of it | `plugins/helix/helix.plugin.ts` | — |

The panels, keys and styles of `main` are `world.ui` in `main.scene.json`. Every place, word and number a
look uses is that kind's entry in `assets/demo_gameui.json`. The gem and the pixel font are made
by `assets/art.py`, the photographs by `assets/photos.py`, the role-playing designs' pictures by `assets/rpgart.py` and every design's
typefaces by `assets/fonts.py`.

## The two designs

`main` shows how each convention is done. `stagerally` and `grandhotel` show what a finished interface looks like:
each is the menu a game opens on and the screen where a map is picked, in a design of its own, with no game
behind it. When a game's menus need a look, start from one of these.

| | `stagerally` | `grandhotel` |
| --- | --- | --- |
| Open it | `/games/demo_gameui/dev.html?scene=stagerally` | `/games/demo_gameui/dev.html?scene=grandhotel` |
| What it is | a rally driving game | a mystery game set in old hotels |
| Skin | flat plates, all leaning the same way | tags with cut corners, arches, a green panelled band |
| Colour | yellow, black, white, and blue for the main button alone | pink wall, bottle green, brass, blush for what is chosen |
| Type | Archivo, its widest and heaviest italic, and its narrow cut for facts | Bodoni Moda, a cut for large sizes, an italic and a cut for small sizes |
| Photographs | landscapes that fill the screen | buildings and rooms in arched frames |

Where each part is:

| Part | `stagerally` | `grandhotel` |
| --- | --- | --- |
| Colours, type and button kinds | `world.ui.styles` in `stagerally.scene.json` | `world.ui.styles` in `grandhotel.scene.json` |
| Drawing a button, with its looks at rest, on it, pressed and chosen | `button` in `plugins/rallykit/rallykit.plugin.ts` | `button` in `plugins/hotelkit/hotelkit.plugin.ts` |
| A bank of buttons | `bank` in the same file; the cars in `rallymenu.client.ts`, the stages in `rallystages.client.ts` | `bank` in the same file; the guests in `hotelmenu.client.ts` |
| The menu, with the game's name as the picture | `rallymenu.client.ts` | `hotelmenu.client.ts` |
| Picking a map | `rallystages.client.ts`: one fills the screen, a bank changes it | `hotelrooms.client.ts`: three side by side, the middle one in hand |
| The button that picks the map | `drive` in `rallystages.client.ts` | `checkin` in `hotelrooms.client.ts` |
| A picture with one button that names it | `last` in `rallymenu.client.ts` | `plaque` in `hotelrooms.client.ts` |
| A picture with two buttons | `drive` and `notes` in `rallystages.client.ts` | `checkin` and `look` in `hotelrooms.client.ts` |
| A panel behind words | `plate` in the kit | `room` in the kit |
| A photograph in a shape, and one changing into the next | `photo` and `backdrop` in the kit | `arch` in the kit |
| A mark on the thing that was picked | `ticked` on a button of the kit | `tag` in the kit |
| Every word and place | `rallymenu` and `rallystages` in `assets/demo_gameui.json` | `hotelmenu` and `hotelrooms` in `assets/demo_gameui.json` |

### The buttons

Every button on a screen is one of its design's kinds, a `<design>.button.<kind>` style. A screen never makes a
size, a colour or a typeface of its own.

| Kind | For | `stagerally` | `grandhotel` |
| --- | --- | --- | --- |
| `main` | the one thing the screen is for | 400 x 64, blue | 280 x 60, brass |
| `second` | the other thing to do here | 260 x 64, black | 220 x 60, green with a brass line |
| `choice` | one of a few, in a row | 150 x 52, black | 140 x 48, green with a brass line |
| `stage` | one map in a bank of them | 300 x 60, black, with its number | |
| `plaque` | the name under a picture | | 220 x 48, green with a brass line |
| `quiet` | going back | 120 x 44, white | 120 x 44, words alone |

| Look | `stagerally` | `grandhotel` |
| --- | --- | --- |
| At rest | its own colour | its own colour |
| The player is on it | stands up, in a white edge, over a black plate | brighter, with a diamond either side of the words; `quiet` is underlined |
| Pressed | goes down onto the plate | darker, and a little smaller |
| Chosen | yellow, or white on the yellow slab, with a tick on what was picked | blush |

- **One `main` to a screen**, in a colour nothing else on the screen has. It is shown first, so it has the
  focus when the screen comes up.
- **A button says what it does or names its thing**: "Drive Frost Fjord", "Check in", "Harbour House". It
  never says "OK" or "Select".
- **A bank is buttons of one kind with one gap**, placed by the kit's `bank`, so the gap is written once.
- **Nothing in a bank moves** when the player goes through it. A button changes its look, never its place.
- **The arrows reach every button.** The ui moves the focus to the nearest button within 45 degrees of the
  arrow, so a long bank stands across the screen from the main button, never in a row far under it.

### Copying a design into a game

1. Copy the kit's folder into the game's `plugins/`, list it in `world.shipped.plugins`, and list `shipped`
   after `ui` in `plugins`.
2. Copy the design's styles, `rally.*` or `hotel.*`, into the game's `world.ui.styles`.
3. Copy the design's fonts from `assets/fonts/`, with their `OFL-` licence, and give each its `font` entry in
   the catalogue under the same name, since the styles name them.
4. Copy the `<kind>.client.ts` and `<kind>.sim.ts` of the screen wanted, its definition, its panel and the
   `store` keys it reads. A screen's words and places are all in its definition.
5. Change the colours, the photographs and the words to the game's. Keep the kinds of button and what each
   is for.
6. Where the look writes the picked map to the store, call the game's own act or
   `plugins.scenemanager.go` as well.

## The four role-playing designs

Each is a whole interface for a role-playing game: a title menu with saved games, the bag and what is worn, the hero and
their skills, a conversation, and the quest log. When a game needs any of these screens, start from one of them.

| | `hearthguard` | `ashenvigil` | `azurepromise` | `perihelion` |
| --- | --- | --- | --- | --- |
| What it is | classic fantasy | dark fantasy | a Japanese role-playing game | science fiction |
| Skin | leather, parchment, gilded corners | nothing but thin lines on black | white rounded cards over the sky | dark plates with cut corners |
| Colour | brown, cream, gold, and wax red for the main button | bone and ash, and ember for the main button | white, cobalt, navy, and coral for the main button | blue-black, ice, cyan, and orange for the main button |
| Type | Almendra and Alegreya | Cinzel and EB Garamond | M PLUS 1, heavy and plain | Saira, wide, plain and narrow |
| The bag | a grid beside the hero, a parchment card | a grid, the thing itself large in the middle | a list in two columns, the hero large, a bar along the foot | a grid, lines from each slot to the hero's body |
| The skills | three columns | a ring round the first vow | a branching board | a web from the middle |
| The conversation | on parchment, at the lower left | words alone, in the middle | a wide card, the replies over it | the replies round a wheel |

Open one with `dev.html?scene=<name>`.

**The code is the same in all four.** Five kinds draw the five screens and one kit draws everything on them, and none of
them names a design. A design is only its settings and its pictures:

| Part | Where |
| --- | --- |
| The screens | `rpgtitle`, `rpggear`, `rpghero`, `rpgtalk` and `rpgquests`, each `<kind>.client.ts` |
| Drawing a panel, a button, a bar, a picture | `plugins/rpgkit/rpgkit.plugin.ts`, whose header lists every setting |
| Colours, type, panels and button kinds | the `rpg.` styles, `world.ui.styles` in `<design>.scene.json` |
| Every place, word, thing, skill, line and quest | `assets/<design>.json` |
| The pictures | `assets/rpg/<design>/`, from the prompts in `assets/rpgart.json` |
| What the page keeps: the bag, what is worn, what is learned | the `rpg.` keys of the `store` prefab in `<design>.scene.json` |

To copy one into a game: the kit's folder, the five kinds, the design's `rpg.` styles, panels, `store` keys, fonts and
definitions. Then change its pictures and words. Where a look writes to the store, call the game's own act
instead: in a game, what is worn and learned is the seat's `player` row's.

## The rules every file here follows

1. **Show it every frame, in `tick`.** `ui.show(panel, key, make)` puts a thing on a panel. `make`
   runs once; every later frame hands back the same object. A thing not shown in a frame is
   destroyed at the end of it. Never show in `setup` (it throws `ui has not ticked yet`), never add
   a child to a panel any other way, and never tear UI down in `remove`.
2. **Show, then place, then write.** Each thing is three lines in this order: `const x =
   ui.show(...)`, `x.position.set(...)`, then this frame's value (`x.text = ...`, `bar.set(...)`).
   No local helper hides `ui.show`.
3. **Something shown only sometimes is behind an `if`.** A menu behind `if (!ui.opened('menu'))
   return`, a game screen behind `if (!row.data.on) return`, a picture behind `if
   (loader.get(name))`.
4. **No number and no word in a look.** Where a panel sits is `world.ui.panels`. How a thing looks
   is a named style in `world.ui.styles`, fetched with `ui.style(name)`. Every place inside a panel,
   every label, every period and count is the kind's definition, read with `def(plugins.wire,
   row.kind)`. A line built from values is written whole on the definition with `{fields}` the look
   fills in (`"{minutes}:{seconds}"`).
5. **Nothing measures text.** Node cannot, so no layout here does. Every column is a number on the
   definition. Centre a text by its `anchor` (on the definition too), never by its width.
6. **What the HUD shows comes off a row.** Every animation here runs off the `clock` row's `t`, so
   it holds while the game is paused. A value of the whole scene the HUD shows (the clock, the
   pause) is a field of the row that holds it. A value of the seat's own (its health, its score,
   its ammo) is a field of its `player` row, which is the thing the seat plays as, read with
   `possessed(plugins.wire.rows)`: a page running the scene ahead draws that row from its copy, so
   the HUD shows the seat's own value on the frame after the key.
7. **A menu the player opens is the page's alone.** Its row holds no field saying it is up; the
   server never hears of it, and the game plays on under it. A pause that must stop the game is a
   screen the game puts up: a row (`pause.on`) the rules honour, toggled by an act.
8. **The back key backs out of both.** `world.ui.keys.back` closes a menu the player opened. On a
   screen the game put up the UI leaves `back` to the game, so the pause action is bound to the
   same key and takes the screen down again.
9. **Focus the right thing first.** When a modal takes the input, the focus goes to the first
   interactive thing it showed, so show that button first.
10. **A HUD picture is its own catalogue entry.** `"for": "ui"`, preloaded, drawn as a `Sprite`.
    The game renderer's texture of the same file cannot be drawn by the UI.
11. **Wait for a bitmap font.** Show a `BitmapText` or a `bitmap` button only once
    `loader.get(font)` has it, or it lays out in a fallback face and a button keeps that face.
12. **Code several kinds share is a plugin of the game's own**, in `plugins/<name>/`, listed in
    `world.shipped.plugins`, with `shipped` after `ui` in `plugins` when it shows things in `tick`.
    One look never imports another.

## The ui API, all of it

Drawing: `show(panel, key, make)`, `PIXI` (the whole PixiJS module), `button({ size, radius, fill,
focus, text, label, bitmap? })` with `.on('pointertap', fn)`, `bar({ size, edge?, frame?, track })`
with `.set(0..1, fill)`, `iris({ size, fill? })` with `.set(x, y, r)`, `style(name)`.

Panels and the world: `panel(name)` (a `Container`; `.boundsArea` is its size), `project(point)` →
`{ x, y, behind }`, `pin(thing, point)`, `surface(name)` → `{ canvas, box } | undefined`.

Menus: `open(name)`, `dismiss(name)`, `opened(name)`, `modal()`.

Input: `hit(x, y)`, `took(event)`, `keyDown(key)`, `keyUp(key)`, `focused(thing)`. There is no
setter for the focus: the pointer, the focus keys and a modal coming up move it.

`world.ui.panels.<name>`: `anchor` (`top-left`, `top`, `top-right`, `left`, `center`, `right`,
`bottom-left`, `bottom`, `bottom-right`), `at`, `size`, `clip`, `layer`, `scale`, `modal`,
`backdrop`, `key`, `group`, `screen`. `world.ui.keys`: `up`, `down`, `left`, `right`, `press`,
`back`, each a key or a list, gamepad keys (`Pad0`…) among them.

Not there yet: text entry, sliders, toggles, scroll lists, tooltips, a layout engine, and a pressed, chosen or
disabled look of `ui.button`. The designs' kits draw buttons with a pressed and a chosen look, and `rpgkit` with one for what can't be used yet. Build the rest from `Graphics` and `Text` in a look, or add them to
`plugins/ui` in core with its tests.
