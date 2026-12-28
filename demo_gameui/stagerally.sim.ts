// The kinds of stagerally and the stagerally.scene.json file next to this one: the interface of a rally
// driving game, with no game behind it. Every word and place of it is a definition in
// `assets/demo_gameui.json`; its colours, its type and its buttons are the scene's `world.ui.styles`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { rallymenu } from './rallymenu.sim.ts'
import { rallystages } from './rallystages.sim.ts'
import file from './stagerally.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, rallymenu, rallystages }

export const scene = file as Scene
