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
// T20b: the head silhouette against a white background: the first non-white row over the centre columns (the hair tuft) and the last one (the chin; only meaningful on the sheet)
export function silhouette(img, R) {
  const { data, width } = img, x0 = R.x + Math.round(R.w * .3), x1 = R.x + Math.round(R.w * .7), cx0 = R.x + Math.round(R.w * .46), cx1 = R.x + Math.round(R.w * .54), nw = (x, y) => { const p = px(data, width, x, y); return Math.min(p[0], p[1], p[2]) < 200; };
  let top = null, bot = null;
  for (let y = R.y; y < R.y + R.h && !top; y++) { let sx = 0, n = 0; for (let x = x0; x < x1; x++) if (nw(x, y)) { sx += x; n++; } if (n >= 2) top = { x: sx / n, y }; }
  for (let y = R.y + R.h - 1; y >= R.y && !bot; y--) { let sx = 0, n = 0; for (let x = cx0; x < cx1; x++) if (nw(x, y)) { sx += x; n++; } if (n >= 2) bot = { x: sx / n, y }; }
  return { top, bot };
}
// least-squares 1-D line q = s * p + t over weighted pairs
export function fit1D(pairs) {
  let sw = 0, mp = 0, mq = 0; for (const { p, q, w } of pairs) { sw += w; mp += w * p; mq += w * q; } mp /= sw; mq /= sw;
  let num = 0, den = 0; for (const { p, q, w } of pairs) { num += w * (p - mp) * (q - mq); den += w * (p - mp) ** 2; }
  const s = num / den; return { s, t: mq - s * mp };
}
// 2x3 affine helpers: [[m00, m01, tx], [m10, m11, ty]]
export const axisAff = (fx, fy) => [[fx.s, 0, fx.t], [0, fy.s, fy.t]];
export const simAff = S => [[S.A, -S.B, S.tx], [S.B, S.A, S.ty]];
export const mulAff = (B, A) => [[B[0][0] * A[0][0] + B[0][1] * A[1][0], B[0][0] * A[0][1] + B[0][1] * A[1][1], B[0][0] * A[0][2] + B[0][1] * A[1][2] + B[0][2]], [B[1][0] * A[0][0] + B[1][1] * A[1][0], B[1][0] * A[0][1] + B[1][1] * A[1][1], B[1][0] * A[0][2] + B[1][1] * A[1][2] + B[1][2]]];
export const applyAff = (M, p) => [M[0][0] * p[0] + M[0][1] * p[1] + M[0][2], M[1][0] * p[0] + M[1][1] * p[1] + M[1][2]];
export const invAff = M => { const d = M[0][0] * M[1][1] - M[0][1] * M[1][0]; return [[M[1][1] / d, -M[0][1] / d, (M[0][1] * M[1][2] - M[1][1] * M[0][2]) / d], [-M[1][0] / d, M[0][0] / d, (M[1][0] * M[0][2] - M[0][0] * M[1][2]) / d]]; };
export { px, isLeaf as leafKey };
// least-squares similarity (rotation, uniform scale, translation) src -> dst over weighted point pairs: x' = A x - B y + tx, y' = B x + A y + ty
export function fitSimilarity(pairs) {
  let sw = 0, px_ = 0, py = 0, qx = 0, qy = 0; for (const { p, q, w } of pairs) { sw += w; px_ += w * p[0]; py += w * p[1]; qx += w * q[0]; qy += w * q[1]; }
  px_ /= sw; py /= sw; qx /= sw; qy /= sw; let num = [0, 0], den = 0;
  for (const { p, q, w } of pairs) { const a = p[0] - px_, b = p[1] - py, c = q[0] - qx, d = q[1] - qy; num[0] += w * (c * a + d * b); num[1] += w * (d * a - c * b); den += w * (a * a + b * b); }
  const A = num[0] / den, B = num[1] / den; return { A, B, tx: qx - (A * px_ - B * py), ty: qy - (B * px_ + A * py) };
}
export const apply = (S, p) => [S.A * p[0] - S.B * p[1] + S.tx, S.B * p[0] + S.A * p[1] + S.ty];
