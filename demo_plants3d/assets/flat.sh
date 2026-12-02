#!/bin/sh
# The test plants' pictures (README, The needs scene): plain coloured shapes, none of them a picture of any real plant,
# written where the bake reads every plant's pictures, the shared cache's `generated/flat/<set>_<letter>.png`. A leaf
# stands from the picture's foot to its top, as a card is drawn; a flower and a fruit are rounds. Run from anywhere,
# before `yarn bake demo_plants3d`.
set -e
out="${PATCHWORK_CACHE:-$HOME/patchwork-cache}/generated/flat"
mkdir -p "$out"
leaf() { # name letter colour
  magick -size 512x512 xc:none -fill "$3" -draw "ellipse 256,256 110,250 0,360" "$out/$1_$2.png"
}
round() { # name letter colour
  magick -size 512x512 xc:none -fill "$3" -draw "circle 256,256 256,40" "$out/$1_$2.png"
}
leaf leaf a '#3f8f3a'; leaf leaf b '#4a9a40'; leaf leaf c '#358534'
leaf pale a '#9fcf7a'; leaf pale b '#a8d684'; leaf pale c '#95c872'
leaf yellow a '#d9c23a'; leaf yellow b '#e0c845'; leaf yellow c '#cfb832'
leaf brown a '#7a5a33'; leaf brown b '#84633a'; leaf brown c '#70522e'
round flower a '#f2f2f2'; round flower b '#f6e8f0'; round flower c '#eeeeee'
round fruit a '#c8322a'; round fruit b '#d23a30'; round fruit c '#be2c26'
echo "flat pictures in $out"
