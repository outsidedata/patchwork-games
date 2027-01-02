// A thing a tank drives flat or a round knocks to bits, a length of fence, a bale or a tree that stands alone: its `effect`, and it is gone. It stands on the ground where the scene puts it.
import type { Kind, Row, W } from '#engine/engine.ts'
import { emit } from '#plugins/particle2d/particle2d.sim.ts'
import { heightAt } from '#plugins/terrain2d/terrain2d.sim.ts'
import type { Blow, Crushed } from '#plugins/tanks2d/tanks2d.sim.ts'

function gone(me: Row, w: W, [x, y]: readonly number[]) {
  emit(w, me.data.effect, [me.data.pos[0], me.data.pos[1], me.data.pos[2] + 0.4], { dir: [x, y, 0.8] })
  w.end(me)
}

export const crush: Kind = {
  tick(me, _dt, w) {
    const [x, y, h] = me.data.pos, on = heightAt(w, x, y) ?? 0
    if (h !== on) me.data.pos = [x, y, on]
  },
  acts: { hit(me, w, _seat, { way }: Blow) { gone(me, w, way) }, crush(me, w, _seat, { way }: Crushed) { gone(me, w, way) } },
}

// A tree, the same but for how big it is to a round and how much it slows a tank (`world.tanks2d`).
export const tree: Kind = crush
