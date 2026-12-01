#!/bin/sh
# Grows every plant of each bench scene offline (`yarn grow-plant`) to the age its actor is set at, into the file its
# actor names as `grown`, `assets/grown/<plant>_<age>.json`: run from core's root, after changing a plant's rules,
# `sh games/demo_plants3d/assets/bench.grow.sh`.
set -e
for scene in bench_young bench_grown bench_old; do
  node -e '
    const s = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))
    for (const a of s.actors) if (a.is === "plant") console.log(a.plant, a.age, a.grown)
  ' games/demo_plants3d/$scene.scene.json | while read plant age grown; do
    yarn -s grow-plant games/demo_plants3d/$scene.scene.json $plant $age games/demo_plants3d/assets/grown/$grown.json
  done
done
