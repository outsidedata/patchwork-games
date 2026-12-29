// The hero and their skills, of a role-playing design: the `rpghero` panel, a modal the size of the canvas that the
// tabs open, and Back, or `world.ui`'s `back`, closes. Every panel and button is the kit's (`plugins/rpgkit`), whose
// header says what each kind of button is for.
//
// The skills are the definition's `skills`, each a `name`, a `picture`, what is `told` of it, its place `at` and the
// skills it `needs`, a line drawn from each of those. The store's `rpg.learned` names the ones learned and `rpg.points`
// is how many more may be. A `node` is chosen when it is learned, and off while one it needs is not. Pressing one tells
// about it on the `card`, its emblem, its name and what it does, and the `main` button, `learn`, learns it for a point when it can be; pressing it again does
// the same. Beside them are the hero's `stats`, the definition `rpgstats`' `base` and all that is worn, each with a bar
// as far as `most`. The main button is shown before any other, so it has the focus first.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Skill = { id: string; name: string; picture: string; told: string; at: [number, number]; needs: string[] }

let held: string | undefined // the skill being told about

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, rpgkit: kit } = plugins
  if (!ui.opened('rpghero')) {
    held = undefined
    return
  }
  if (!kit.ready(plugins)) return
  const d = def(plugins.wire, row.kind)
  const skills: Skill[] = d.skills.list
  const learned = store.get('rpg.learned') as string[], points = store.get('rpg.points') as number
  const open = (s: Skill) => s.needs.every(n => learned.includes(n))
  held ??= (skills.find(s => !learned.includes(s.id) && open(s)) ?? skills[0]).id
  const skill = skills.find(s => s.id === held)!, has = learned.includes(held)
  const learn = () => {
    const now = store.get('rpg.learned') as string[], left = store.get('rpg.points') as number, s = skills.find(k => k.id === held)!
    if (now.includes(s.id) || !left || !s.needs.every(n => now.includes(n))) return
    store.set('rpg.learned', [...now, s.id])
    store.set('rpg.points', left - 1)
  }

  kit.dress(plugins, 'rpghero', d.dress)
  const [w, h] = ui.style('rpg.button.node').size, { on, off } = ui.style('rpg.link')
  const links = ui.show('rpghero', 'links', () => new ui.PIXI.Graphics())
  links.clear()
  for (const s of skills) for (const n of s.needs) {
    const from = skills.find(k => k.id === n)!
    links.moveTo(from.at[0] + w / 2, from.at[1] + h / 2).lineTo(s.at[0] + w / 2, s.at[1] + h / 2).stroke(learned.includes(n) ? on : off)
  }
  const main = ui.show('rpghero', 'learn', () => kit.button(plugins, 'main').on('pointertap', learn))
  main.position.set(d.learn.at[0], d.learn.at[1])
  main.set({ label: has ? d.learn.done : !open(skill) ? d.learn.shut : points ? d.learn.text : d.learn.none, chosen: has, off: !has && (!open(skill) || !points) })
  for (const s of skills) {
    const node = ui.show('rpghero', `skill.${s.id}`, () => kit.button(plugins, 'node').on('pointertap', () => { if (held === s.id) learn(); else held = s.id }))
    node.position.set(s.at[0], s.at[1])
    node.set({ picture: s.picture, chosen: learned.includes(s.id), off: !learned.includes(s.id) && !open(s), held: held === s.id })
  }
  kit.tabs(plugins, 'rpghero')

  const left = ui.show('rpghero', 'points', () => kit.words(plugins, 'points', d.points.anchor))
  left.position.set(d.points.at[0], d.points.at[1])
  left.text = d.points.text.replace('{points}', `${points}`)
  const emblem = ui.show('rpghero', 'card.picture', () => kit.picture(plugins, d.card.picture))
  emblem.position.set(d.card.picture.at[0], d.card.picture.at[1])
  emblem.set(skill.picture)
  for (const part of ['name', 'told'] as const) {
    const t = ui.show('rpghero', `card.${part}`, () => kit.words(plugins, part === 'told' ? 'skill.told' : 'card.name', d.card[part].anchor))
    t.position.set(d.card[part].at[0], d.card[part].at[1])
    t.text = skill[part]
  }

  const { list, base, most } = def(plugins.wire, 'rpgstats'), items = def(plugins.wire, 'rpgitems')
  const worn = Object.values(store.get('rpg.worn') as Record<string, string | null>)
  list.forEach((s: { id: string; name: string }, i: number) => {
    const [x, y] = kit.spot(d.stats, i), n = worn.reduce((a, id) => a + ((id && items[id].stats?.[s.id]) || 0), base[s.id])
    const name = ui.show('rpghero', `stat.${s.id}`, () => kit.words(plugins, 'stat'))
    name.position.set(x, y)
    name.text = s.name
    const value = ui.show('rpghero', `stat.${s.id}.value`, () => kit.words(plugins, 'value', [1, 0]))
    value.position.set(x + d.stats.bar.size[0], y)
    value.text = `${n}`
    const bar = ui.show('rpghero', `stat.${s.id}.bar`, () => kit.bar(plugins, 'stat', d.stats.bar.size))
    bar.position.set(x, y + d.stats.bar.down)
    bar.set(n / most)
  })
  const xp = ui.show('rpghero', 'xp', () => kit.bar(plugins, 'xp', d.xp.size))
  xp.position.set(d.xp.at[0], d.xp.at[1])
  xp.set(d.xp.full)
}

export function remove() {}
