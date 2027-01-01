// The kinds of makehuman and the makehuman.scene.json file next to this one: main's course, the seat's body a person made
// by MakeHuman and the wanderers still X Bots. Its rig, `assets/makehuman.rig.json`, names that body as the library's kit
// item `makehuman/default` and its keys, which anim's bake makes, and is the X Bot's clips on it. The ladder is not here: its clip was turned round since main's X Bot was baked.
import type { Scene, Sim } from '#engine/engine.ts'
import { sim as main } from './main.sim.ts'
import file from './makehuman.scene.json' with { type: 'json' }

export const sim: Sim = main

export const scene = file as Scene
