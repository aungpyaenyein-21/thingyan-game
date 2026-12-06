#!/usr/bin/env python3
"""tools/crop-sheet.py — cut an image-AI turnaround sheet (three views in one row on white) into square view images for Tripo.

    python3 tools/crop-sheet.py sheet.png art/private/maungmaung front side back
    -> art/private/maungmaung-front.png, -side.png, -back.png, -left.png (= the side view mirrored)

The order words name the views left to right as they appear in the sheet (e.g. "side front back").
A side view that faces the viewer's right shows the character's RIGHT side: pass it to Tripo as "right" and the mirrored copy as "left".
Needs Pillow (pip3 install pillow). The sheets and the outputs are the creator's private files: keep them in art/private/.
"""
import sys
from PIL import Image, ImageOps

src, prefix, *order = sys.argv[1:]
im = Image.open(src).convert('RGB'); W, H = im.size
mask = ImageOps.invert(im.convert('L')).point(lambda v: 255 if v > 25 else 0)
cols = [any(mask.getpixel((x, y)) for y in range(0, H, 3)) for x in range(W)]
segs, s = [], None
for x, c in enumerate(cols + [False]):
    if c and s is None: s = x
    if not c and s is not None:
        if x - s > 40: segs.append((s, x))
        s = None
if len(segs) != len(order): sys.exit(f'found {len(segs)} figures {segs}, expected {len(order)}')
for (a, b), name in zip(segs, order):
    crop = im.crop((a, 0, b, H)); bb = ImageOps.invert(crop.convert('L')).point(lambda v: 255 if v > 25 else 0).getbbox(); crop = crop.crop(bb)
    side = int(max(crop.size) * 1.15); sq = Image.new('RGB', (side, side), 'white'); sq.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
    sq = sq.resize((1024, 1024), Image.LANCZOS); sq.save(f'{prefix}-{name}.png'); print('saved', f'{prefix}-{name}.png')
    if name == 'side': ImageOps.mirror(sq).save(f'{prefix}-left.png'); print('saved', f'{prefix}-left.png (mirrored side)')
