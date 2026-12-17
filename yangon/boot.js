// yangon/boot.js — the one page's entry: load the save, wait for the font, start the ward.
import { load } from './save.js?v=20';

load(); /* the save is read in main.js; a stale S.at from an old save is ignored */
// T2: the sign boards are drawn onto canvases while the town is built, so let the self-hosted Myanmar font arrive first
// (at most 1.5 s — offline it comes from the PWA cache at once; if it never does, the system font is used as before)
await Promise.race([document.fonts?.load('700 40px "Noto Sans Myanmar"', 'က').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);

import('./main.js?v=49');
