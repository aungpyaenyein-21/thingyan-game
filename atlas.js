// atlas.js — T27 P1: the town's painted boards, awnings and small pictures on a few shared pages (2048²), so that a sign is not a texture, a material and a draw of its own.
// world.js bake() asks for every still mesh with a map: fits(texture, uv) → may it move (its uv stay inside the picture: no tiling), add(texture, set) → where it goes, finish() → the pages.
// A picture keeps its own pixels one for one (letters stay as sharp as they were); round each goes a border of 16 of its edge pixels, so four mip levels never see a neighbour.
// The little nearest-pixel stripes (32 px) are blown up four times without smoothing: hard edges, as they were.
import * as THREE from 'three';
const SIZE = 2048, EDGE = 16, v = new THREE.Vector2();
export function createAtlas() {
  const cells = new Map(), pages = [];
  function fits(t, U) { // every corner's uv, after the texture's own turn and repeat, inside the picture
    const c = t.image; if (!(c instanceof HTMLCanvasElement) || c.width > SIZE - 2 * EDGE || c.height > SIZE - 2 * EDGE || !t.flipY || t.format !== THREE.RGBAFormat) return false; if (t.matrixAutoUpdate) t.updateMatrix();
    for (let i = 0; i < U.count; i++) { v.fromBufferAttribute(U, i).applyMatrix3(t.matrix); if (v.x < -.001 || v.x > 1.001 || v.y < -.001 || v.y > 1.001) return false; } return true; }
  function add(t, set) { const k = t.source.uuid + '|' + set; if (cells.has(k)) return cells.get(k); const c = t.image, s = t.magFilter === THREE.NearestFilter ? Math.max(1, Math.min(4, Math.floor(256 / Math.max(c.width, c.height)))) : 1; const cell = { c, set, w: c.width * s, h: c.height * s }; cells.set(k, cell); return cell; }
  function finish() { // a set (the boards of one building) at a time, on one page if it fits: tallest first, in rows
    let x = 0, y = 0, row = 0, g = null; const up = n => Math.ceil(n / EDGE) * EDGE;
    const sets = new Map(); for (const q of cells.values()) sets.set(q.set, [...sets.get(q.set) ?? [], q]);
    const tall = l => { let x = 0, y = 0, row = 0; for (const q of l) { const W = up(q.w) + 2 * EDGE; if (x + W > SIZE) { x = 0; y += row; row = 0; } x += W; row = Math.max(row, up(q.h) + 2 * EDGE); } return y + row; };
    const list = [...sets.values()].map(l => (l.sort((a, b) => b.h - a.h || b.w - a.w), { l, H: tall(l) })).sort((a, b) => b.H - a.H);
    for (const { l, H: need } of list) { if (g && y + row + need > SIZE) { x = 0; y = SIZE; row = 0; }
    for (const q of l) { const W = up(q.w) + 2 * EDGE, H = up(q.h) + 2 * EDGE;
      if (g && x + W > SIZE) { x = 0; y += row; row = 0; } if (!g || y + H > SIZE) { const c = document.createElement('canvas'); c.width = c.height = SIZE; g = c.getContext('2d'); g.imageSmoothingEnabled = false; pages.push({ c, used: 0 }); x = y = row = 0; }
      const X = x + EDGE, Y = y + EDGE, { c, w, h } = q, R = W - EDGE - w, D = H - EDGE - h; // (right and below the border takes up the rounding too)
      g.drawImage(c, 0, 0, 1, c.height, x, Y, EDGE, h); g.drawImage(c, c.width - 1, 0, 1, c.height, X + w, Y, R, h); g.drawImage(c, 0, 0, c.width, 1, X, y, w, EDGE); g.drawImage(c, 0, c.height - 1, c.width, 1, X, Y + h, w, D);
      for (const [sx, dx, dw] of [[0, x, EDGE], [c.width - 1, X + w, R]]) for (const [sy, dy, dh] of [[0, y, EDGE], [c.height - 1, Y + h, D]]) g.drawImage(c, sx, sy, 1, 1, dx, dy, dw, dh);
      g.drawImage(c, X, Y, w, h); x += W; row = Math.max(row, H); const p = pages.at(-1); p.used = y + row;
      q.page = pages.length - 1; q.m = [X, Y]; } }
    pages.forEach(p => { if (p.used <= SIZE / 2) { const c = document.createElement('canvas'); c.width = SIZE; c.height = p.used <= SIZE / 4 ? SIZE / 4 : SIZE / 2; c.getContext('2d').drawImage(p.c, 0, 0); p.c = c; } // a half-empty page is cut
      p.t = new THREE.CanvasTexture(p.c); p.t.colorSpace = THREE.SRGBColorSpace; p.t.anisotropy = 4; });
    for (const q of cells.values()) { const { width: PW, height: PH } = pages[q.page].c, [X, Y] = q.m; q.uv = new THREE.Matrix3().set(q.w / PW, 0, X / PW, 0, q.h / PH, 1 - (Y + q.h) / PH, 0, 0, 1); }
    return pages.map(p => p.t);
  }
  return { fits, add, finish, cells };
}
