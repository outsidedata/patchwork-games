// The fighter's sword with its arcade taken out of the weapons file, and nothing else changed: a stick as long as its
// `length`, that hits what it touches. Played in the room and in the arena.
import { expect, test } from 'vitest'
import { written } from '#plugins/loader/loader.sim.ts'
import { play } from './room.play.ts'
import { weapons as room } from './assets/room/weapons.json' with { type: 'json' }
import { weapons as arena } from './assets/arena/weapons.json' with { type: 'json' }

for (const [place, weapons] of [['room', room], ['arena', arena]] as const) {
  test(`in the ${place}, a slash hits a zombie the sword touches, and misses one it does not`, async () => {
    const { arcade: _, ...sword } = weapons.sword
    written(`/games/demo_rpgroom/assets/${place}/weapons.json`, JSON.stringify({ weapons: { ...weapons, sword } }))
    for (const [far, hit] of [[1, true], [3.5, false]] as const) {
      const p = await play('fighter', place)
      p.wait('the sword is out', 5, () => p.me().data.activity === 'swordshield')
      const z = p.living('zombie')[0], was = p.val(z, 'health')
      p.send('press', 'light')
      for (let i = 0; i < 90; i++) {
        const { pos, yaw } = p.me().data
        if (p.val(z, 'health') === was) z.data.pos = [pos[0] + Math.sin(yaw) * far, pos[1], pos[2] + Math.cos(yaw) * far]
        p.pass(1 / 60)
      }
      expect(p.val(z, 'health') < was).toBe(hit)
    }
  })
}
