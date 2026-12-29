# demo_gameui: the UI reference

Not a game: every way of drawing a HUD and menus with core's `ui` plugin, each on a card of its own
over a slowly turning DNA helix. Text styles and a palette, buttons in four styles, a picture and a
bitmap font on the HUD, bars, segments and a ring, a score, a timer and lives in a corner, toasts
that slide in and fade, the iris a scene change closes on, a nameplate and health bar over each
player, an arrow at the screen's edge pointing at a thing off screen, a panel drawn on a screen in
the 3D world, two menus the player opens, and a pause screen the game puts up.

Two more scenes are finished designs for a game to copy, each the menu a game opens on and the screen
where a map is picked, with no game behind it:

- **Stage Rally** (`stagerally`): a rally game's. Yellow, black and blue plates, all leaning the same way,
  heavy italic lettering, and landscapes that fill the screen.
- **Grand Hotel** (`grandhotel`): a mystery game's. A pink wall, green panelling and brass, fine serif
  lettering, and old hotels in arched frames.

Four more are whole interfaces for a role-playing game, each a title menu with saved games, the bag and what is worn,
the hero and their skills, a conversation, and the quest log:

- **Hearthguard** (`hearthguard`): classic fantasy. Leather, parchment and gilded corners.
- **Ashen Vigil** (`ashenvigil`): dark fantasy. Black, bone-coloured lettering and one ember.
- **Azure Promise** (`azurepromise`): a Japanese role-playing game's. White, cobalt and coral, with the hero large.
- **Perihelion** (`perihelion`): science fiction. Thin lines and cut corners over a dark ship.

In `main`, arrows or WASD walk your cube, or a gamepad's stick or d-pad. M opens the menu and H the help;
the arrows move the focus, Enter or Space presses, and Escape backs out. Escape, or a pad's Start,
pauses the game; Escape again, or the pause screen's Resume button, resumes it.

In the designs, the arrows or the pointer move, Enter, Space or a click presses, and Escape goes back.

`AGENTS.md` says which file shows each convention, where each part of the designs is and how to copy
one, and the rules every file follows.

## Playing it

```
yarn dev                                                          # then /games/demo_gameui/index.html
                                                                  # or /games/demo_gameui/dev.html?scene=stagerally
                                                                  # or /games/demo_gameui/dev.html?scene=grandhotel
                                                                  # or hearthguard, ashenvigil, azurepromise or perihelion
node --experimental-strip-types games/demo_gameui/demo_gameui.server.ts   # then /games/demo_gameui/client.html
```

## Remaking the art

```
python3 games/demo_gameui/assets/art.py                           # gem.png, and the pixel font: pixel.png and pixel.fnt
python3 games/demo_gameui/assets/photos.py                        # photos/*.webp, from Wikimedia Commons
uv run games/demo_gameui/assets/rpgart.py                         # rpg/<design>/*.webp, from the library's picture generator
uv run games/demo_gameui/assets/fonts.py                          # fonts/*.ttf and their licences, from Google Fonts
```

`art.py` draws its pictures from the dots written in it, with Pillow. `photos.py` and `fonts.py` fetch what
they cut, each source named in the script. `rpgart.py` has the library's generator
draw what `rpgart.json` asks for, and cuts it. The other three read nothing from the library.

## Credit

- The photographs of `grandhotel` are by Carol M. Highsmith, from the Carol M. Highsmith Archive, Library of
  Congress, Prints and Photographs Division, and are in the public domain. They are of real hotels; the hotels'
  names in the scene are made up.
- The photographs of `stagerally` were published on Unsplash and are CC0, from Wikimedia Commons.
  `assets/photos.py` has each one's file name there.
- The pictures of the four role-playing designs were generated for them by Qwen Image, from the prompts in
  `assets/rpgart.json`.
- Every typeface is under the SIL Open Font License, from Google Fonts, its authors named in its family's `OFL-`
  file in `assets/fonts/`.
