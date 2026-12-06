#!/usr/bin/env node
// tools/tripo.cjs — the Tripo API steps used for the glb hero (T19), as one small no-dependency script (Node 18+).
// Key: TRIPO_API_KEY in the environment (never commit it). Outputs go to art/private/ (git-ignored, licensed — never commit).
// Commands that spend credits print the cost and need --yes.
//   node tools/tripo.cjs balance
//   node tools/tripo.cjs model <front.png> <left.png> <back.png> <right.png> [--faces 8000] --yes   (multiview H3.1 + texture + smart low poly ≈ 40 credits)
//   node tools/tripo.cjs rig <model_task_id> --yes                                                  (auto-rig, Mixamo bone names ≈ 25 credits)
//   node tools/tripo.cjs anim <rig_task_id> <preset:walk|preset:run|…> --yes                         (retarget one preset animation ≈ 10 credits)
//   node tools/tripo.cjs get <task_id> <out.glb>                                                     (wait for a task and download its model)
// The side views: tools/crop-sheet.py cuts a turnaround sheet into front / side / back and a mirrored side (left = mirror of the right).
const fs = require('fs'), path = require('path');
const API = 'https://api.tripo3d.ai/v2/openapi', KEY = process.env.TRIPO_API_KEY;
const args = process.argv.slice(2), yes = args.includes('--yes'), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && args[i - 1] !== '--yes'));
const die = m => { console.error(m); process.exit(1); };
if (!KEY) die('TRIPO_API_KEY is not set');
const H = { Authorization: 'Bearer ' + KEY };
async function api(p, body) {
  const r = await fetch(API + p, body ? { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { headers: H });
  const j = await r.json(); if (j.code !== 0) die(p + ': ' + JSON.stringify(j)); return j.data;
}
async function upload(file) {
  const fd = new FormData(); fd.append('file', new Blob([fs.readFileSync(file)], { type: 'image/png' }), path.basename(file));
  const r = await fetch(API + '/upload', { method: 'POST', headers: H, body: fd }); const j = await r.json(); if (j.code !== 0) die('upload: ' + JSON.stringify(j));
  return j.data.image_token;
}
async function wait(id) {
  for (;;) { const d = await api('/task/' + id); process.stdout.write(`\r${d.status} ${d.progress ?? ''}%   `);
    if (['success', 'failed', 'cancelled', 'banned', 'expired', 'unknown'].includes(d.status)) { console.log(''); if (d.status !== 'success') die('task ' + d.status); return d; }
    await new Promise(r => setTimeout(r, 8000)); }
}
async function download(d, out) {
  const url = d.output?.model || d.output?.pbr_model; if (!url) die('no model url in output');
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(await (await fetch(url)).arrayBuffer()));
  console.log('saved', out, 'credits used', d.consumed_credit);
}
const spend = (what, c) => { if (!yes) die(`${what} costs about ${c} credits. Re-run with --yes to spend them.`); };
(async () => {
  const [cmd, ...a] = pos;
  if (cmd === 'balance') return console.log(await api('/user/balance'));
  if (cmd === 'model') {
    if (a.length < 4) die('model <front> <left> <back> <right>'); spend('multiview model', 40);
    const tokens = []; for (const f of a.slice(0, 4)) tokens.push(await upload(f));
    const d = await api('/task', { type: 'multiview_to_model', files: tokens.map(t => ({ type: 'png', file_token: t })), model_version: 'v3.1-20260211',
      texture: true, pbr: false, smart_low_poly: true, face_limit: +(opt('--faces') || 8000) });
    console.log('model task', d.task_id); const done = await wait(d.task_id); return download(done, `art/private/model-${d.task_id.slice(0, 8)}.glb`);
  }
  if (cmd === 'rig') { spend('auto-rig', 25); const d = await api('/task', { type: 'animate_rig', original_model_task_id: a[0], out_format: 'glb', rig_type: 'biped', spec: 'mixamo' });
    console.log('rig task', d.task_id); const done = await wait(d.task_id); return download(done, `art/private/rig-${d.task_id.slice(0, 8)}.glb`); }
  if (cmd === 'anim') { spend('animation retarget', 10); const d = await api('/task', { type: 'animate_retarget', original_model_task_id: a[0], out_format: 'glb', animation: a[1] || 'preset:walk', bake_animation: true });
    console.log('anim task', d.task_id); const done = await wait(d.task_id); return download(done, `art/private/anim-${d.task_id.slice(0, 8)}.glb`); }
  if (cmd === 'get') return download(await wait(a[0]), a[1] || `art/private/${a[0].slice(0, 8)}.glb`);
  die('commands: balance | model | rig | anim | get   (see the header of tools/tripo.cjs)');
})();
