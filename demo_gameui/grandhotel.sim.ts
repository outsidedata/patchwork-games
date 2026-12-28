// The kinds of grandhotel and the grandhotel.scene.json file next to this one: the interface of a mystery
// game set in old hotels, with no game behind it. Every word and place of it is a definition in
// `assets/demo_gameui.json`; its colours, its type and its buttons are the scene's `world.ui.styles`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { hotelmenu } from './hotelmenu.sim.ts'
import { hotelrooms } from './hotelrooms.sim.ts'
import file from './grandhotel.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, hotelmenu, hotelrooms }

export const scene = file as Scene
