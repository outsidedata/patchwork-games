// The manager. One row, naming main, which every connection enters, and the scenes that are each a design of
// their own, which `dev.html?scene=<scene>` enters.
import type { Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'

export const sim: Sim = { scenemanager }
