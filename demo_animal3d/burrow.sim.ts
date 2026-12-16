// The kinds of "The burrows" and the burrow.scene.json file next to this one: the library's stronghold solver
// `animals/burrow` baked into the place `burrow.art` (`assets/demo_animal3d.bake.ts`, `assets/burrow/`), spawned and
// played by world3d on npc3d. Each animal is animal3d's `animal`, its definition in `assets/burrow.json`: world3d's
// `den` and `prowl` on its chain, and off it the behaviours of the game's `hunger` and `instinct` plugins.
// Two hunters to the west, three small animals at their burrows to the east and a tortoise in the middle; the coyote ranges as far as the burrows. The lynx runs down whatever small animal it sees; the coyote comes on the rabbit's trail, follows it nose down and howls at the rabbit; the rabbit hops off; the sand mouse digs in, the hamster rolls up and the tortoise pulls into its shell until the hunters have gone.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { npc3d } from '#plugins/npc3d/npc3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { animal } from '#plugins/animal3d/animal3d.sim.ts'
import { tracked } from './plugins/instinct/instinct.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './burrow.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, npc3d, world3d, player, start, lynx: animal, coyote_stylized: animal, rabbit: tracked(animal), sand_mouse_stylized: animal, hamster_stylized: animal, tortoise_stylized: animal }

export const scene = file as Scene
