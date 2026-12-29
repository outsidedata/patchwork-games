// The quest log of a role-playing design: the `rpgquests` panel, a modal the size of the canvas that the tabs and a
// conversation open, and Back, or `world.ui`'s `back`, closes. Every panel and button is the kit's
// (`plugins/rpgkit`), whose header says what each kind of button is for.
//
// The store's `rpg.quests` names the quests the hero has, the newest first, each one of the definition's `quests`: its
// `name`, its `place`, its `picture`, what is `told` of it, its `goals`, each `{ text, done }`, and the things it `pays`.
// Each is a `quest` button in the bank `list`, chosen while it is the one tracked; pressing one shows it, at the places
// `shown` gives. The `main` button, `track`, tracks the one showing, writing its name to the store's `rpg.tracked`, and
// says so while it is. The main button is shown before any other, so it has the focus first.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let held: string | undefined // the quest showing

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, rpgkit: kit } = plugins
  if (!ui.opened('rpgquests')) {
    held = undefined
    return
  }
  if (!kit.ready(plugins)) return
  const d = def(plugins.wire, row.kind), items = def(plugins.wire, 'rpgitems')
  const quests = store.get('rpg.quests') as string[]
  held ??= quests[0]
  const quest = d.quests[held], tracked = store.get('rpg.tracked') === held, s = d.shown

  kit.dress(plugins, 'rpgquests', d.dress)
  const picture = ui.show('rpgquests', 'picture', () => kit.picture(plugins, s.picture))
  picture.position.set(s.picture.at[0], s.picture.at[1])
  picture.set(quest.picture)
  kit.dress(plugins, 'rpgquests', d.over, 'over')

  const track = ui.show('rpgquests', 'track', () => kit.button(plugins, 'main').on('pointertap', () => store.set('rpg.tracked', held!)))
  track.position.set(d.track.at[0], d.track.at[1])
  track.set({ label: tracked ? d.track.done : d.track.text, chosen: tracked })
  quests.forEach((id, i) => {
    const q = d.quests[id]
    const b = ui.show('rpgquests', `quest.${id}`, () => kit.button(plugins, 'quest').on('pointertap', () => { held = id }))
    const [x, y] = kit.spot(d.list, i)
    b.position.set(x, y)
    b.set({ label: q.name, note: store.get('rpg.tracked') === id ? d.list.tracked : q.place, picture: q.picture, chosen: held === id })
  })
  kit.tabs(plugins, 'rpgquests')

  for (const part of ['name', 'told'] as const) {
    const t = ui.show('rpgquests', `shown.${part}`, () => kit.words(plugins, `quest.${part}`, s[part].anchor))
    t.position.set(s[part].at[0], s[part].at[1])
    t.text = quest[part]
  }
  quest.goals.forEach((g: { text: string; done: boolean }, i: number) => {
    const [x, y] = kit.spot(s.goals, i)
    const box = ui.show('rpgquests', `goal.${i}`, () => kit.check(plugins, 'goal'))
    box.position.set(x, y)
    box.set(g.done)
    const t = ui.show('rpgquests', `goal.${i}.${g.done}`, () => kit.words(plugins, g.done ? 'goal.done' : 'goal'))
    t.position.set(x + s.goals.words[0], y + s.goals.words[1])
    t.text = g.text
  })
  quest.pays.forEach((id: string, i: number) => {
    const [x, y] = kit.spot(s.pays, i)
    const it = ui.show('rpgquests', `pays.${held}.${i}`, () => kit.picture(plugins, { size: [0, s.pays.size] }))
    it.position.set(x, y)
    it.set(items[id].picture)
    const t = ui.show('rpgquests', `pays.${i}.name`, () => kit.words(plugins, 'pays'))
    t.position.set(x + s.pays.words[0], y + s.pays.words[1])
    t.text = items[id].name
  })
}

export function remove() {}
