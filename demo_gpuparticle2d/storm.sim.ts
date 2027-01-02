// The kinds of storm and the storm.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { gpuparticle2d } from '#plugins/gpuparticle2d/gpuparticle2d.sim.ts'
import { player } from './player.sim.ts'
import { squall } from './squall.sim.ts'
import file from './storm.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, gpuparticle2d, player, squall }

export const scene = file as unknown as Scene
