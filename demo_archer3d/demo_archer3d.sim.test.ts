// demo_archer3d played in node on its own page, as index.html opens it: an error in any look or plugin fails it with its
// file and line. One seat draws and shoots the near bale, and its arrow is drawn on the string, in the air and standing.
// Then two seats on the rules alone.
import { expect, test } from 'vitest'
import { boot, type Arg, type Row, type Scene } from '#engine/engine.ts'
import { accept, connection, link, load, manager, view, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { sim } from './demo_archer3d.sim.ts'
import file from './demo_archer3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}

async function room() {
  const truth = boot(file as Scene, sim)
  const main = (await load(truth, import.meta.url)).get('main')!
  const all = (kind: string) => main.rows.filter((r: Row) => r.kind === kind)
  // A seat and what it presses.
  const join = () => {
    const heard: Down[] = []
    const seat = connection(manager(truth), d => heard.push(d))
    let seq = 0
    const me = () => all('player').find((r: Row) => r.id === possessed(heard.at(-1)!.packet.rows)!.id)!
    const press = (action: string, ...args: Arg[]) => {
      const last = heard.at(-1)!
      seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me().id, action, args } })
    }
    return { me, press }
  }
  const steps = (seconds: number) => { for (let i = 0; i < Math.round(seconds / DT); i++) truth.step(DT) }
  return { truth, all, join, steps }
}
type Seat = Awaited<ReturnType<typeof room>>['join'] extends () => infer S ? S : never

// The seat's look turned until the middle of its screen is on a point.
function look(seat: Seat, at: number[], steps: (s: number) => void) {
  for (let i = 0; i < 6; i++) {
    const { pos, lift, look: { yaw, pitch, dist, side } } = seat.me().data
    const eye = [pos[0] - Math.cos(yaw) * side - Math.sin(yaw) * Math.cos(pitch) * dist, pos[1] + lift + Math.sin(pitch) * dist, pos[2] + Math.sin(yaw) * side - Math.cos(yaw) * Math.cos(pitch) * dist]
    const to = at.map((v, k) => v - eye[k])
    seat.press('look', Math.atan2(to[0], to[2]) - yaw, -Math.atan2(to[1], Math.hypot(to[0], to[2])) - pitch)
    steps(DT)
  }
}

test('two seats shoot in one step: each arrow hits its own bale once, with its draw\'s damage; a short press shoots nothing', async () => {
  const { all, join, steps } = await room()
  const one = join(), two = join()
  steps(1.5)
  expect(one.me().data.bow.state).toBe('ready')
  const [near, mid] = all('bale')
  look(one, [near.data.pos[0], 1.1, near.data.pos[2]], steps)
  look(two, [mid.data.pos[0], 2, mid.data.pos[2]], steps)

  one.press('draw', 1); steps(0.3); one.press('draw', 0); steps(1)
  expect(all('volley3d')[0].data.next).toBe(1)

  one.press('draw', 1); two.press('draw', 1); steps(2.5)
  expect(one.me().data.bow.state).toBe('drawn')
  one.press('draw', 0); two.press('draw', 0); steps(1.2)
  expect(near.data).toMatchObject({ hits: 1, taken: 50 })
  expect(mid.data).toMatchObject({ hits: 1, taken: 50 })
  expect(all('volley3d')[0].data.next).toBe(3)
})

test('aimed at the far bale the arrow falls to the ground short of it; aimed above, it hits', async () => {
  const { all, join, steps } = await room()
  const seat = join()
  steps(1.5)
  const { pos, hits } = all('bale')[2].data
  expect(hits).toBe(0)
  for (const [up, hit] of [[0.75, 0], [4.6, 1]]) {
    look(seat, [pos[0], up, pos[2]], steps)
    seat.press('draw', 1); steps(2.5); seat.press('draw', 0)
    const flown = () => all('volley3d')[0].data.live[0]?.hit
    for (let i = 0; i < 180 && !flown(); i++) steps(DT)
    const met = flown()
    expect(met.what).toBe(hit ? 'body' : 'ground')
    if (!hit) expect(met.point[2]).toBeLessThan(pos[2] - 1)
    steps(1)
    expect(all('bale').map((r: Row) => r.data.hits)).toEqual([0, 0, hit])
  }
})

test('each way it goes plays its own clip, walking, running and drawn; the draw is kept walking and dropped by a dodge', async () => {
  const { all, join, steps } = await room()
  const { me, press } = join()
  steps(1.5)
  const WAYS = { '': [0, -1], left: [-1, 0], right: [1, 0], back: [0, 1] }
  const clips = async (fast: number) => {
    const out: string[] = []
    press('fast', fast)
    for (const [x, y] of Object.values(WAYS)) { press('stick', x, y); steps(1); out.push(me().data.clip) }
    press('stick', 0, 0); press('fast', 0); steps(1.5)
    return out
  }
  const named = (clip: string) => Object.keys(WAYS).map(w => clip + w)
  expect(await clips(0)).toEqual(named('bwwalk'))
  expect(await clips(1)).toEqual(named('bwrun'))
  press('fast', 1); press('stick', 0, -1); steps(1); press('stick', 0, 0); steps(0.1)
  expect(me().data.clip).toBe('bwrunstop')
  press('fast', 0); steps(2)
  press('draw', 1); steps(1.5)
  expect(await clips(0)).toEqual(named('bwaimwalk'))
  expect(me().data.bow.state).toBe('drawn')

  const from = [...me().data.pos]
  press('stick', -1, 0); press('dodge'); steps(0.3)
  expect(me().data).toMatchObject({ motion: 'dodge', clip: 'bwdodgeleft', bow: { state: 'ready' } })
  press('draw', 0); press('stick', 0, 0); steps(1.5)
  expect(Math.hypot(me().data.pos[0] - from[0], me().data.pos[2] - from[2])).toBeGreaterThan(1)
  expect(all('volley3d')[0].data.next).toBe(1)
  for (const [i, [x, y]] of Object.values(WAYS).entries()) {
    press('stick', x, y); press('dodge'); steps(0.3)
    expect(me().data.clip).toBe(['bwdodgeforward', 'bwdodgeleft', 'bwdodgeright', 'bwdodgeback'][i])
    press('stick', 0, 0); steps(1.5)
  }
})

test('it dives running, climbs the stand, and falls off it to land standing, or running on', async () => {
  const { join, steps } = await room()
  const { me, press } = join()
  steps(1.5)
  let clips: string[] = []
  const play = (seconds: number) => { for (let i = 0; i < seconds / DT; i++) { steps(DT); clips.push(me().data.clip) } }
  // Runs until it is by a point, its look turned at it.
  const go = (x: number, z: number) => {
    press('fast', 1); press('stick', 0, -1)
    for (let i = 0; i < 900; i++) {
      const { pos, look } = me().data
      if (Math.hypot(x - pos[0], z - pos[2]) < 0.3) return
      press('look', Math.atan2(x - pos[0], z - pos[2]) - look.yaw, 0)
      play(DT)
    }
    throw new Error(`it is at ${me().data.pos}, and never came to ${x}, ${z}`)
  }
  press('fast', 1); press('stick', 0, -1); play(0.5); press('dodge'); play(1)
  expect(clips).toContain('bwdive')
  for (const [on, land] of [[0, 'bwland'], [-1, 'bwlandrun']] as const) {
    go(4, 6); go(4, -4); go(7, -4); go(7, 0)
    expect(me().data.pos[1]).toBeCloseTo(1.2)
    clips = []
    for (let i = 0; i < 200 && !clips.includes('bwfall'); i++) play(DT)
    expect(clips).toContain('bwfall')
    press('stick', 0, on); play(1.5)
    expect(clips).toContain(land)
  }
})

test('the page draws the shot: an arrow on the string, then in the air, then standing in the bale', async () => {
  const truth = boot(file as Scene, sim)
  const main = (await load(truth, import.meta.url)).get('main')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, () => {})
  const run = async (seconds: number) => {
    for (let i = 0; i < Math.round(seconds / DT); i++) { page.input(); truth.step(DT); await page.frame() }
  }
  await run(1.5)
  const { player, archer3d, item3d, loader, motion3d } = page.client!.plugins
  // the bow and the arrow are unpacked off the page's own clock, so they are waited for
  const id = main.rows.find((r: Row) => r.kind === 'player')!.id
  for (let i = 0; i < 200 && !(item3d.ready('bow') && loader.ready('arrow') && motion3d.props(id).length); i++) { await new Promise(r => setTimeout(r, 10)); await run(DT) }
  expect(main.rows.find((r: Row) => r.kind === 'player')!.data.bow.state).toBe('ready')
  player.draw(1); await run(2.2)
  expect(archer3d.arrows()).toMatchObject({ nocked: [{}], flying: [] })
  player.draw(0); await run(0.1)
  expect(archer3d.arrows()).toMatchObject({ nocked: [], flying: [{}] })
  await run(1.5)
  expect(archer3d.arrows()).toMatchObject({ flying: [], standing: [{}] })
  page.close()
})
