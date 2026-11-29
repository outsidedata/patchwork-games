// The metamer plugin's browser half. It draws nothing of its own: plants3d draws every plant its form lays out
// (`metamer.plants3d.ts`). `shipped` loads a browser half for every plugin `world.shipped.plugins` lists, which is how
// the scenemanager finds this plugin's mod for plants3d, so it has this one.
export function metamer() {
  return {}
}
