// docs/moving/tops.cjs — T36: how high each part of art/town.glb is, read from the file's JSON chunk (every POSITION accessor carries its min and max),
// so no Blender is needed. Prints each part's box in its own frame (the frame props.js place() puts down) and, last, the list yangon/plots.js keeps:
// the parts whose top is at most HOP metres over their origin (what a kid hops). Run: node docs/moving/tops.cjs [art/town.glb] [0.40]
const fs = require('fs'), path = require('path');
const file = process.argv[2] ?? path.join(__dirname, '../../art/town.glb'), HOP = +(process.argv[3] ?? .40);
const buf = fs.readFileSync(file); if (buf.readUInt32LE(0) !== 0x46546c67) throw Error('not a glb: ' + file);
const len = buf.readUInt32LE(12), gl = JSON.parse(buf.slice(20, 20 + len).toString('utf8'));
// 4x4 matrices, column-major like glTF
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const local = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = n.scale ?? [1, 1, 1], [tx, ty, tz] = n.translation ?? [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1]; };
const at = (m, [x, y, z]) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
const boxes = {};
for (const r of gl.scenes[gl.scene ?? 0].nodes) { const root = gl.nodes[r], b = boxes[root.name] = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
  (function walk(i, m) { const n = gl.nodes[i]; /* props.js table(): everything in the root's own frame (the root's own transform is undone) */
    if (n.mesh !== undefined) for (const p of gl.meshes[n.mesh].primitives) { const a = gl.accessors[p.attributes.POSITION], q = a.normalized ? 1 / ({ 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 })[a.componentType] : 1;
      for (let k = 0; k < 8; k++) { const v = at(m, [0, 1, 2].map(j => (k >> j & 1 ? a.max : a.min)[j] * q)); for (let j = 0; j < 3; j++) { b.min[j] = Math.min(b.min[j], v[j]); b.max[j] = Math.max(b.max[j], v[j]); } } }
    for (const c of n.children ?? []) walk(c, mul(m, local(gl.nodes[c]))); })(r, I()); }
const f = v => v.toFixed(2).padStart(6), names = Object.keys(boxes).sort((a, b) => boxes[a].max[1] - boxes[b].max[1]);
if (process.argv.includes('--json')) { console.log(JSON.stringify(Object.fromEntries(names.map(n => [n, { top: +boxes[n].max[1].toFixed(3), w: +(boxes[n].max[0] - boxes[n].min[0]).toFixed(3), d: +(boxes[n].max[2] - boxes[n].min[2]).toFixed(3) }])))); return; }
console.log('part'.padEnd(22), '   top      w      d   (metres, scale 1)');
for (const n of names) { const b = boxes[n]; console.log(n.padEnd(22), f(b.max[1]), f(b.max[0] - b.min[0]), f(b.max[2] - b.min[2])); }
console.log(`\n// top <= ${HOP} m:\n` + JSON.stringify(names.filter(n => boxes[n].max[1] <= HOP + 1e-6)));
