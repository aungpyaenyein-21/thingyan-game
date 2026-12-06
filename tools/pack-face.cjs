// tools/pack-face.cjs (T20) — embed the creator's expression sheet (+ the landmark JSON) into a copy of the hero glb. No dependencies, no image decoding.
//   node tools/pack-face.cjs <maungmaung-blank-rig.glb | hero-rig.glb> <sheet.jpg> <face-landmarks.json> <out.glb>
//   (landmarks: node tools/face-landmarks.cjs  ->  art/private/face-landmarks.json)
// The JPEG is appended to the BIN chunk as one extra bufferView + an image that no texture references (valid glTF; stock viewers and GLTFLoader ignore it).
// The landmark JSON goes to the root `extras.thingyanFace` ({ v, image, bufferView, ... }); gltfface.js reads both back at runtime.
// The output must live under art/private/ (licensed model + private sheet: never committed, never uploaded, never in the site's precache).
const fs = require('fs'), path = require('path');
const [, , glbP, jpgP, lmP, outP] = process.argv;
if (!glbP || !jpgP || !lmP || !outP) { console.error('usage: node tools/pack-face.cjs <hero-rig.glb> <sheet.jpg> <face-landmarks.json> <out.glb>'); process.exit(2); }
const priv = path.resolve(__dirname, '../art/private') + path.sep;
if (!path.resolve(outP).startsWith(priv)) { console.error('refusing: the output must be under art/private/'); process.exit(2); }
const glb = fs.readFileSync(glbP), jpg = fs.readFileSync(jpgP), lm = JSON.parse(fs.readFileSync(lmP, 'utf8'));
if (glb.readUInt32LE(0) !== 0x46546c67 || glb.readUInt32LE(4) !== 2) throw new Error('not a glb 2.0');
if (jpg[0] !== 0xff || jpg[1] !== 0xd8) throw new Error('the sheet is not a JPEG');
let off = 12, json = null, bin = null;
while (off < glb.length) { const len = glb.readUInt32LE(off), type = glb.readUInt32LE(off + 4), data = glb.subarray(off + 8, off + 8 + len);
  if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8')); else if (type === 0x004e4942) bin = data; off += 8 + len; }
if (!json || !bin) throw new Error('missing JSON or BIN chunk');
if (json.extras?.thingyanFace) throw new Error('already packed');
if (!lm.nose || !lm.thanaka || !lm.cells?.every(c => c.gainUp && c.gainMo)) throw new Error('the landmark JSON is from the old (T20) tool: run tools/face-landmarks.cjs on the blank-face glb first (nose, thanaka, per-zone gains)');
const pad4 = (n, f = 0) => Buffer.alloc((4 - (n % 4)) % 4, f);
const binLen = bin.length + pad4(bin.length).length; /* the existing BIN chunk length is already a multiple of 4, but be safe */
const start = binLen;
json.bufferViews.push({ buffer: 0, byteOffset: start, byteLength: jpg.length, name: 'thingyan-face-sheet' });
json.images = json.images || []; json.images.push({ bufferView: json.bufferViews.length - 1, mimeType: 'image/jpeg', name: 'thingyan-face-sheet' });
json.buffers[0].byteLength = start + jpg.length + pad4(jpg.length).length;
json.extras = { ...(json.extras || {}), thingyanFace: { ...lm, image: json.images.length - 1, bufferView: json.bufferViews.length - 1 } };
const binOut = Buffer.concat([bin, pad4(bin.length), jpg, pad4(jpg.length)]);
const jb = Buffer.from(JSON.stringify(json), 'utf8'), jbp = Buffer.concat([jb, pad4(jb.length, 0x20)]);
const head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + jbp.length + 8 + binOut.length, 8);
const ch = (t, d) => { const h = Buffer.alloc(8); h.writeUInt32LE(d.length, 0); h.writeUInt32LE(t, 4); return Buffer.concat([h, d]); };
fs.writeFileSync(outP, Buffer.concat([head, ch(0x4e4f534a, jbp), ch(0x004e4942, binOut)]));
console.log(`nose ${JSON.stringify(lm.nose.c)} r ${JSON.stringify(lm.nose.r)} · thanaka cell ${lm.thanaka.cell} · ref ${JSON.stringify(lm.ref)}`);
console.log(`wrote ${outP}: ${(glb.length / 1e6).toFixed(2)} MB + sheet ${(jpg.length / 1e3).toFixed(0)} kB -> ${(fs.statSync(outP).size / 1e6).toFixed(2)} MB, ${lm.cells.length} cells`);
