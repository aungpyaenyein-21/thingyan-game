// docs/map/sheet.cjs — T27 R: pictures put on one sheet, in the page (no image library).   await sheet(page, [[label, dataUrl], …], { cols, w, file })
const fs = require('fs');
module.exports = async (page, cells, { cols = 4, w = 420, file, q = .82 }) => {
  const url = await page.evaluate(async ([cells, cols, w, q]) => { const im = await Promise.all(cells.map(([, u]) => u ? new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = u; }) : null)), a = im.find(Boolean), h = Math.round(w * a.height / a.width), T = 18, c = document.createElement('canvas');
    c.width = cols * w; c.height = Math.ceil(cells.length / cols) * (h + T); const g = c.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, c.width, c.height); g.font = '12px sans-serif'; g.textBaseline = 'middle';
    cells.forEach(([t], i) => { const x = i % cols * w, y = (i / cols | 0) * (h + T); g.fillStyle = '#fff'; g.fillText(t, x + 4, y + T / 2); if (im[i]) g.drawImage(im[i], x, y + T, w - 2, h - 2); }); return c.toDataURL('image/jpeg', q); }, [cells, cols, w, q]);
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
};
