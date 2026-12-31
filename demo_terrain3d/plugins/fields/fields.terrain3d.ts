// fields' mod for terrain3d (`addons/scenemanager`'s mods), the page's: the word `fields` for a ground layer. A scene
// with `world.terrain3d.mods: { behaviors: ['fields'] }` may give a ground layer `{ name, fields: {…}, warp }`
// (`fields.plugin.ts` says what it holds). It names other layers of the same ground, `map` layers listed before it,
// and draws the one each point's field is, with the hedge's over the edges: it calls the read terrain3d writes for
// that layer, so their pictures are terrain3d's to load and sample. It covers those layers, so none is drawn alone.
import type { Plugins } from '#engine/browser.ts'
import type { Behaviors, LayerWord } from '#plugins/terrain3d/terrain3d.plugin.ts'
import { glsl, type Fields } from './fields.plugin.ts'

const f = (v: number) => v.toFixed(6)

export function behaviors(plugins: Plugins): ReturnType<Behaviors> {
  const fields: LayerWord = layers => {
    const names = plugins.terrain3d.land.field.ground.layers.map((l: { name: string }) => l.name)
    return {
      pars: glsl,
      read(k) {
        const { seed, size, jitter, hedge, crops } = layers.find(l => l.k === k)!.layer.fields as Fields
        const read = (name: string, out: string) => `tdRead${names.indexOf(name)}(p, n, dpx, dpy, wv, wt, ${out});`
        return `
  ivec2 cell; float d; vec2 across;
  ffField((p + wv).xz / ${f(size)}, ${seed}u, ${f(jitter)}, cell, d, across);
  // how fast the distance grows over the ground, the warp's stretch taken in
  vec2 gx = vec2(1.0, 0.0) + (twWarp${k}(p + vec3(4.0, 0.0, 0.0)) - wv).xz / 4.0;
  vec2 gz = vec2(0.0, 1.0) + (twWarp${k}(p + vec3(0.0, 0.0, 4.0)) - wv).xz / 4.0;
  vec2 grow = vec2(dot(across, gx), dot(across, gz));
  float metres = d * ${f(size)} / length(grow);
  grow = normalize(grow);
  // how much of the pixel the hedge covers
  float px = max(abs(dot(grow, dpx.xz)) + abs(dot(grow, dpy.xz)), 0.3), wide = ${f(hedge.width / 2)};
  float green = max(0.0, min(metres + px * 0.5, wide) - max(metres - px * 0.5, -wide)) / px;
  int crop = int(twHash(ivec3(cell.x, 2, cell.y), ${seed}u) * ${f(crops.length)});
  ${crops.map((c, i) => `${i ? 'else ' : ''}${i < crops.length - 1 ? `if (crop == ${i}) ` : ''}${read(c, 'alb, nrm, rough, ao')}`).join('\n  ')}
  if (green > 0.0) {
    vec3 ha, hn; float hr, ho;
    ${read(hedge.layer, 'ha, hn, hr, ho')}
    alb = mix(alb, ha, green); nrm = normalize(mix(nrm, hn, green)); rough = mix(rough, hr, green); ao = mix(ao, ho, green);
  }`
      },
      uniforms: {},
      ready: () => true,
    }
  }
  return { fields }
}
