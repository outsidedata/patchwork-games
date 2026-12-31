// The drivers' page: debug lines over drive3d's, in render3d's scene, for every row of the kind `cpu`, in the colours of its
// definition's `draw`:
//   the racing line      round the whole track, one for each `line` sheet in use, in `line`
//   who a car minds      a line to the car ahead of it, `over` metres up: in `pass` while it is passing it, in `follow` while
//                        that car is holding it up
//   a car in another     a box round each of the two, `swell` times its body, in `touch`
// The racing line is `lift` metres over the road.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { build } from '#plugins/drive3d/drive3d.sim.ts'
import { sheets } from '#plugins/drive3d/drive3d.sheets.ts'
import { add, type V } from '#plugins/drive3d/drive3d.track.ts'
import { courseOf, driverOf } from './driver.sim.ts'

type Draw = { lift: number; line: string; over: number; pass: string; follow: string; touch: string; swell: number }

export function driver() {
  const lines = new Map<string, THREE.Line>(), minds = new Map<number, THREE.Line>(), boxes = new Map<number, THREE.LineSegments>()

  function drop(plugins: Plugins, it: THREE.Line) {
    plugins.render3d.scene.remove(it)
    it.geometry.dispose()
    ;(it.material as THREE.Material).dispose()
  }
  // What `kept` holds for a key, made the first time, and everything it holds for a key not given dropped.
  function keep<K, T extends THREE.Line>(plugins: Plugins, kept: Map<K, T>, keys: Map<K, () => T>) {
    for (const [key, it] of kept) if (!keys.has(key)) { drop(plugins, it); kept.delete(key) }
    for (const [key, make] of keys) if (!kept.has(key)) {
      const it = make()
      kept.set(key, it)
      plugins.render3d.scene.add(it)
    }
  }
  const through = (plugins: Plugins, points: V[], colour: string) => {
    const { THREE: T } = plugins.render3d
    const line = new T.Line(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3)), new T.LineBasicMaterial({ color: colour }))
    line.frustumCulled = false
    return line
  }

  return {
    tick(plugins: Plugins) {
      const { wire } = plugins, { THREE: T } = plugins.render3d, world = wire.scene.world!, all = sheets(world)
      const cars = wire.rows.filter((r: Row) => r.kind === 'cpu' && r.data.wheels.length)
      if (!cars.length) {
        for (const kept of [lines, minds, boxes] as Map<unknown, THREE.Line>[]) keep(plugins, kept, new Map())
        return
      }
      const draw = def(wire, 'cpu').draw as Draw

      keep(plugins, lines, new Map(cars.map((r: Row) => [JSON.stringify([r.data.track, r.data.car, driverOf(r, wire).line]), () => {
        const { at, up } = courseOf(r, wire)
        return through(plugins, [...at, at[0]].map((p, i) => add(p, up[i % at.length], draw.lift)), draw.line)
      }])))

      const other = (r: Row) => wire.rows.find((o: Row) => o.id === (r.data.pass || r.data.yields))
      const minding = cars.filter(other)
      keep(plugins, minds, new Map(minding.map((r: Row) => [r.id, () => through(plugins, [[0, 0, 0], [0, 0, 0]], draw.pass)])))
      for (const r of minding) {
        const { geometry, material } = minds.get(r.id)!, ends = geometry.getAttribute('position') as THREE.BufferAttribute
        ends.set([r, other(r)!].flatMap(o => add(o.data.pos, [0, 1, 0], draw.over)))
        ends.needsUpdate = true
        ;(material as THREE.LineBasicMaterial).color.set(r.data.pass ? draw.pass : draw.follow)
      }

      const touching = new Set(cars.flatMap((r: Row) => (r.data.touching.length ? [r.id, ...r.data.touching] : [])))
      const hit = wire.rows.filter((r: Row) => touching.has(r.id))
      keep(plugins, boxes, new Map(hit.map((r: Row) => [r.id, () => {
        const sheet = all.cars[r.data.car], [long, tall, wide] = sheet.body.size, box = new T.BoxGeometry(long, tall, wide).translate(...build(sheet, all.gravity).middle)
        const edges = new T.LineSegments(new T.EdgesGeometry(box.scale(draw.swell, draw.swell, draw.swell)), new T.LineBasicMaterial({ color: draw.touch }))
        box.dispose()
        return edges
      }])))
      for (const r of hit) {
        boxes.get(r.id)!.position.set(...(r.data.pos as V))
        boxes.get(r.id)!.quaternion.set(...(r.data.rot as [number, number, number, number]))
      }
    },
    close(plugins: Plugins) {
      for (const kept of [lines, minds, boxes] as Map<unknown, THREE.Line>[]) keep(plugins, kept, new Map())
    },
  }
}
