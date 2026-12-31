// yangon/boot.js — the one page's entry: load the save, wait for the font, start the ward.
import { load } from './save.js?v=31';

load(); /* the save is read in main.js; a stale S.at from an old save is ignored */
// T2: the sign boards are drawn onto canvases while the town is built, so let the self-hosted Myanmar font arrive first
// (at most 1.5 s — offline it comes from the PWA cache at once; if it never does, the system font is used as before)
await Promise.race([document.fonts?.load('700 40px "Noto Sans Myanmar"', 'က').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);

// T26 A8: if the game can't load (a file missing offline, a module that throws, no WebGL), say so on a card with one way on, not a blank page
import('./main.js?v=73').catch(e => {
  console.error(e); if (document.getElementById('fail')) return;
  const c = document.createElement('div'); c.id = 'fail'; c.className = 'panel'; c.setAttribute('role', 'alertdialog');
  c.innerHTML = '<b>🏮</b><h3>ဂိမ်း မဖွင့်နိုင်ဘူး</h3><p>အင်တာနက် စစ်ပြီး ပြန်ဖွင့်ကြည့်ပါ</p><button type="button">ပြန်ဖွင့်မယ်</button>';
  c.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99;width:min(320px,calc(100% - 32px));padding:18px 20px;text-align:center';
  c.querySelector('b').style.cssText = 'display:block;font-size:34px'; c.querySelector('h3').style.margin = '4px 0'; c.querySelector('p').style.cssText = 'margin:0 0 12px;font-size:14px;opacity:.8';
  c.querySelector('button').style.cssText = 'width:100%;padding:10px;border:0;border-radius:10px;font:inherit;font-size:16px;cursor:pointer;background:var(--ink,#5a3550);color:#fff6ea';
  c.querySelector('button').onclick = () => location.reload();
  document.body.append(c);
});
