# Makes the two clips of the ladder that Mixamo has not got, in the clip collection (`PATCHWORK_CLIPS`, else
# ~/troupe-collection), from the two it has. Run once, by hand, then `yarn bake demo_motion3d`:
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P games/demo_motion3d/assets/ladderclips.py
#   Climbing Down Ladder.fbx     Climbing Ladder.fbx with every curve's keys in the other order: climbed down
#   Climbing Ladder To Top.fbx   Climbing To Top.fbx as it is, for a body already on the ladder: the sidecar of
#                                Climbing To Top lowers its start onto the ground, for a body that stands there
# Each one's sidecars are written beside it. The FBXs they are made from are never changed.
import addon_utils, array, importlib, json, os, shutil

addon_utils.enable('io_scene_fbx')
parse_fbx = importlib.import_module('io_scene_fbx.parse_fbx')
encode_bin = importlib.import_module('io_scene_fbx.encode_bin')
data_types = importlib.import_module('io_scene_fbx.data_types')

FOLDER = os.path.join(os.path.expanduser(os.environ.get('PATCHWORK_CLIPS') or '~/troupe-collection'), 'packs', 'mixamo-motions')
at = lambda name: os.path.join(FOLDER, name)

ADD = {
    data_types.BOOL: 'add_bool', data_types.CHAR: 'add_char', data_types.INT8: 'add_int8', data_types.INT16: 'add_int16', data_types.INT32: 'add_int32',
    data_types.INT64: 'add_int64', data_types.FLOAT32: 'add_float32', data_types.FLOAT64: 'add_float64',
    data_types.BYTES: 'add_bytes', data_types.STRING: 'add_string', data_types.INT32_ARRAY: 'add_int32_array',
    data_types.INT64_ARRAY: 'add_int64_array', data_types.FLOAT32_ARRAY: 'add_float32_array',
    data_types.FLOAT64_ARRAY: 'add_float64_array', data_types.BOOL_ARRAY: 'add_bool_array', data_types.BYTE_ARRAY: 'add_byte_array',
}


def curves(e):
    if e.id == b'AnimationCurve':
        yield e
    for c in e.elems:
        if c is not None:
            yield from curves(c)


def child(e, name):
    return next(c for c in e.elems if c is not None and c.id == name)


def rebuilt(e, changed):
    out = encode_bin.FBXElem(e.id)
    for i, (value, kind) in enumerate(zip(e.props, e.props_type)):
        getattr(out, ADD[kind])(changed.get((id(e), i), value))
    for c in e.elems:
        if c is not None:
            out.elems.append(rebuilt(c, changed))
    return out


def backwards(src, dst):
    root, version = parse_fbx.parse(src)
    every = list(curves(root))
    times = [child(c, b'KeyTime') for c in every]
    first, last = min(t.props[0][0] for t in times), max(t.props[0][-1] for t in times)
    changed = {}
    for c, t in zip(every, times):
        v = child(c, b'KeyValueFloat')
        changed[(id(t), 0)] = array.array(t.props[0].typecode, [first + last - x for x in reversed(t.props[0])])
        changed[(id(v), 0)] = array.array(v.props[0].typecode, reversed(v.props[0]))
    encode_bin.write(dst, rebuilt(root, changed), version)
    print(f'wrote {dst}: {len(every)} curves')


def write(name, value):
    with open(at(name), 'w') as f:
        f.write(json.dumps(value, indent=1) + '\n')


backwards(at('Climbing Ladder.fbx'), at('Climbing Down Ladder.fbx'))
# Turned to face ahead as Climbing Ladder's sidecar turns it, and lowered a lap (0.498 m) more, starting where that ends.
write('Climbing Down Ladder.json', {'offset': {'position': [[0, 0.079, -0.968, 0]], 'rotation': [[0, 180]]}})
write('Climbing Down Ladder.motion3d.json', {'spot': ['LeftHand', 'RightHand', 'LeftFoot', 'RightFoot'], 'on': 'both'})

shutil.copyfile(at('Climbing To Top.fbx'), at('Climbing Ladder To Top.fbx'))
write('Climbing Ladder To Top.motion3d.json', {'on': 'begin'})
