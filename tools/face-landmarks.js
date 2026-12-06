// tools/face-landmarks.js (T20) — landmark detector for the creator's expression sheet, pure functions on RGBA ImageData (browser, no dependency).
// Used by tools/face-landmarks.html, which runs it on the sheet's 12 cells and on a front render of the glb (the 13th "cell" with a known
// pixel -> head-plane map), fits each cell onto that render and writes the JSON that tools/pack-face.cjs embeds in the packed glb.
// Windows are fractions of the cell, so the same code reads a 300 px sheet cell and a 1024 px render.
export const CELLS = 12, COLS = 4, ROWS = 3;
export const cellRect = (W, H, n) => { const c = n % COLS, r = (n / COLS) | 0, w = W / COLS, h = H / ROWS; return { x: Math.round(c * w), y: Math.round(r * h), w: Math.round(w), h: Math.round(h) }; };
const px = (d, W, x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
// colour keys (measured on the sheet): thanaka leaf (225,190,130) vs skin (209,145,101) vs white vs hair
export const isLeaf = (r, g, b) => g > 168 && r > 205 && b > 100 && b < 152 && r - b > 55;
export const isSkin = (r, g, b) => r > 150 && r - b > 45 && g > 90 && r - g > 25 && Math.min(r, g, b) < 235 && (r + g + b) / 3 > 100;
export const isInk = (r, g, b) => (r + g + b) / 3 < 85;
const med = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; };
// the biggest 4-connected blob of a mask inside a window -> { cx, cy, n, bbox }
function blob(mask, w, h) {
  const lab = new Int32Array(w * h), st = []; let best = null, id = 0;
  for (let s = 0; s < w * h; s++) {
    if (!mask[s] || lab[s]) continue; id++; let n = 0, sx = 0, sy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; st.length = 0; st.push(s); lab[s] = id;
    while (st.length) { const p = st.pop(), x = p % w, y = (p / w) | 0; n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (q >= 0 && mask[q] && !lab[q]) { lab[q] = id; st.push(q); } }
    if (!best || n > best.n) best = { cx: sx / n, cy: sy / n, n, bbox: [x0, y0, x1, y1] };
  }
  return best;
}
function window_(img, R, f, test) { // f = [x0,y0,x1,y1] fractions of the cell; returns the blob of pixels passing `test`
  const { data, width } = img, x0 = R.x + Math.round(f[0] * R.w), x1 = R.x + Math.round(f[2] * R.w), y0 = R.y + Math.round(f[1] * R.h), y1 = R.y + Math.round(f[3] * R.h), w = x1 - x0, h = y1 - y0, m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = px(data, width, x0 + x, y0 + y); m[y * w + x] = test(r, g, b) ? 1 : 0; }
  const bl = blob(m, w, h); return bl && { x: x0 + bl.cx, y: y0 + bl.cy, n: bl.n, bbox: bl.bbox.map((v, i) => v + (i % 2 ? y0 : x0)) };
}
function skinMedian(img, R, f) {
  const { data, width } = img, x0 = R.x + Math.round(f[0] * R.w), x1 = R.x + Math.round(f[2] * R.w), y0 = R.y + Math.round(f[1] * R.h), y1 = R.y + Math.round(f[3] * R.h), C = [[], [], []];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const p = px(data, width, x, y); if (isSkin(...p)) for (let k = 0; k < 3; k++) C[k].push(p[k]); }
  return C[0].length > 20 ? C.map(med) : null;
}
// the outermost skin pixel from the left / right inside a row band: the ear tips
function earTip(img, R, band, side) {
  const { data, width } = img, y0 = R.y + Math.round(band[0] * R.h), y1 = R.y + Math.round(band[1] * R.h), rows = [];
  for (let y = y0; y < y1; y++) { let hit = -1; for (let i = 0; i < R.w / 2; i++) { const x = side < 0 ? R.x + i : R.x + R.w - 1 - i, p = px(data, width, x, y); if (isSkin(...p)) { hit = x; break; } } rows.push(hit); }
  const ok = rows.map((x, i) => [x, y0 + i]).filter(a => a[0] >= 0); if (ok.length < 8) return null;
  const ext = side < 0 ? Math.min(...ok.map(a => a[0])) : Math.max(...ok.map(a => a[0])), near = ok.filter(a => Math.abs(a[0] - ext) <= Math.max(2, R.w * .01));
  return { x: ext, y: near.reduce((s, a) => s + a[1], 0) / near.length, n: near.length };
}
// everything about one cell, in image pixels (sheet-absolute)
export function detectCell(img, R) {
  const W = { leafL: [.16, .58, .5, .9], leafR: [.52, .58, .9, .9], eyeL: [.24, .5, .5, .72], eyeR: [.5, .5, .78, .72], browL: [.22, .38, .5, .56], browR: [.5, .38, .8, .56] };
  const o = { rect: R };
  o.leafL = window_(img, R, W.leafL, isLeaf); o.leafR = window_(img, R, W.leafR, isLeaf);
  o.earL = earTip(img, R, [.45, .72], -1); o.earR = earTip(img, R, [.45, .72], 1);
  o.eyeL = window_(img, R, W.eyeL, isInk); o.eyeR = window_(img, R, W.eyeR, isInk);
  o.skin = skinMedian(img, R, [.46, .46, .54, .64]);
  if (o.earL) o.earColL = skinMedian(img, { x: Math.round(o.earL.x + R.w * .03), y: Math.round(o.earL.y - R.h * .03), w: Math.round(R.w * .05), h: Math.round(R.h * .06) }, [0, 0, 1, 1]);
  if (o.earR) o.earColR = skinMedian(img, { x: Math.round(o.earR.x - R.w * .08), y: Math.round(o.earR.y - R.h * .03), w: Math.round(R.w * .05), h: Math.round(R.h * .06) }, [0, 0, 1, 1]);
  return o;
}
export const ANCHORS = [['leafL', 1], ['leafR', 1], ['earL', .5], ['earR', .5]];
// least-squares similarity (rotation, uniform scale, translation) src -> dst over weighted point pairs: x' = A x - B y + tx, y' = B x + A y + ty
export function fitSimilarity(pairs) {
  let sw = 0, px_ = 0, py = 0, qx = 0, qy = 0; for (const { p, q, w } of pairs) { sw += w; px_ += w * p[0]; py += w * p[1]; qx += w * q[0]; qy += w * q[1]; }
  px_ /= sw; py /= sw; qx /= sw; qy /= sw; let num = [0, 0], den = 0;
  for (const { p, q, w } of pairs) { const a = p[0] - px_, b = p[1] - py, c = q[0] - qx, d = q[1] - qy; num[0] += w * (c * a + d * b); num[1] += w * (d * a - c * b); den += w * (a * a + b * b); }
  const A = num[0] / den, B = num[1] / den; return { A, B, tx: qx - (A * px_ - B * py), ty: qy - (B * px_ + A * py) };
}
export const apply = (S, p) => [S.A * p[0] - S.B * p[1] + S.tx, S.B * p[0] + S.A * p[1] + S.ty];
