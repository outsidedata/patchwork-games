// The kinds of hearthguard and the hearthguard.scene.json file next to this one: the interface of
// a classic fantasy role-playing game, with no game behind it. Its screens are the four role-playing designs' own, the
// same in each; every word and place of this one is a definition in `assets/hearthguard.json`, and its colours, its type
// and its buttons are the scene's `world.ui.styles`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { rpggear } from './rpggear.sim.ts'
import { rpghero } from './rpghero.sim.ts'
import { rpgquests } from './rpgquests.sim.ts'
import { rpgtalk } from './rpgtalk.sim.ts'
import { rpgtitle } from './rpgtitle.sim.ts'
import file from './hearthguard.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, rpgtitle, rpggear, rpghero, rpgtalk, rpgquests }

export const scene = file as Scene
