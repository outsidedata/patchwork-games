// The tipper's mod for pbd2d: `pours(plugins)` is every load on every seat's row (`player.sim.ts`), which pbd2d fills once each by its id.
import type { Plugins } from '#engine/browser.ts'
import type { Pour } from '#plugins/pbd2d/pbd2d.sim.ts'

export const pours = ({ wire }: Plugins): Pour[] => wire.rows.filter(r => r.kind === 'player').flatMap(r => (r.data.loads ?? []) as Pour[])
