// docs/map/literals.cjs — T27 P0: the world positions still written as numbers, per file (outside yangon/layout.js). It looks for the shapes a place is written in:
// V(3, 4) · [3, 4] · x: 3 / z: 4 / x0: … · p.x > 3 · put(c, 3, 4) and the other calls that take a place · ['id', 3, 4]. Not places, and left out: what is measured from somebody
// (OWN below, each with its reason), a mesh's own frame (box … { parent }) and the rooms. set.js draws every district on the sheet (layout.js), so there only what stands
// outside a block() counts.   node docs/map/literals.cjs [git-ref] [-v]     (a ref: that commit's files)
const { execSync } = require('child_process'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
const ref = process.argv.slice(2).find(a => a !== '-v'), V = process.argv.includes('-v'), N = '-?(?:\\d+\\.?\\d*|\\.\\d+)';
const read = f => ref ? execSync(`git show ${ref}:"${f}"`, { cwd: ROOT, maxBuffer: 1e8 }).toString() : fs.readFileSync(path.join(ROOT, f), 'utf8');
const SHAPES = [`\\bV\\(${N}, ?${N}\\b`, `(?<![\\w\\])])\\[(?:'\\w+'|\\w+), ?${N}, ?${N}[,\\]]`, `(?<![\\w\\])])\\[${N}, ?${N}(?:, ?true)?\\]`, `\\b[xz][01]?: ?${N}\\b(?! ?[*/])`, `\\b\\w*\\.[xz] ?[<>]=? ?${N}\\b`, `\\b(?:put|person|addPet|standingKnot|solid|padauk|palm|trishaw)\\((?:'?\\w+'?, ?)*${N}, ?${N}\\b`, `position\\.set\\(${N}, ?[^,()]+, ?${N}\\)`].map(s => new RegExp(s, 'g'));
const OWN = { // file → text of a line whose numbers are not places in the world
  'main.js': [/^const JOURNAL|createRadialGradient|cueCss/, /hang\(cart/, /homeLamp/, /x > 100/, /gap = p\.x - h\.x|CHASE\.man\.x - h\.x|const LEVEL|\[3, 0\]/, /Math\.sin\(i|TorusGeometry|SphereGeometry/, /\[\[1, '#6f8f9c'/, /steer\?\.x/, /v2|\bcp\.[xyz]/, /pails\.position|k: 1/, /\[ngazwe, \.75, \.95\]/, /\[maythu, -2\.0, -\.7\]/],
  'life.js': [/createRadial|setFrom/, /const H = new/, /\[\.6, \.47\]|\[\.45, -Math/, /look = \(\)/, /new THREE\.(?!Vector3\((?:[2-9]|1\d))/], 'm2.js': [/q4\.z < 1/, /^const (CALL_EVERY|HEEL|HINT) /, /tag\.scale|position\.set\(0,/], /* (T34: the lens' clip test · a chip's sizes, the levels' numbers, the hint's seconds) */ 'm3.js': [/v\.z > 1/, /\[maythu, -\.8/], 'padauk.js': [/\[maythu, \.7, 1\.05\]/], 'm1.js': [/\[\.07, \.05/, /lay\(/],
  'crew.js': [/const SLOT/, /\?\? \[0, -2\]/], 'talk.js': [/./], 'pulley.js': [/./], 'mandat.js': [/solid\(SX, SZ/, /\[-1\.5, -\.9\]/] };
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).split('\n').map(l => l.replace(/(^|[\s;,{}()])\/\/ ?.*$/, '$1')).join('\n');
let sum = 0;
for (const f of ['set.js', 'main.js', 'life.js', 'm1.js', 'm2.js', 'm3.js', 'padauk.js', 'pulley.js', 'mandat.js', 'crew.js', 'talk.js', 'marbles.js']) {
  let n = 0, inBlock = false; const out = [];
  strip(read('yangon/' + f)).split('\n').forEach((l, i) => {
    if (f === 'set.js') { const m = /^\s*block\((null)?/.exec(l); if (m) inBlock = !m[1]; if (/^export function buildSet/.test(l)) out.length = out.length; if (inBlock || /^export function (shwedagon|frondGeo|backs|glbTrishaw)/.test(l)) return; }
    if (OWN[f]?.some(r => r.test(l))) return; const hits = new Set(); for (const r of SHAPES) for (const m of l.matchAll(r)) if (!/^\[-?(\.?\d[\d.]*), ?-?\1\]$|^\[0, 1[,\]]|^\[-\.07, \.08\]|V\(0, |(?:put|person)\('?\w+'?, 0, 0|position\.set\(-?(?:0|\.\d+), |\b[xz]: 0\b|[<>]=? ?-?(?:0|\.\d+|1e-\d)$/.test(m[0])) hits.add(m.index + ' ' + m[0]);
    if (hits.size) { n += hits.size; out.push(`   ${i + 1}: ${[...hits].map(h => h.slice(h.indexOf(' ') + 1)).join('  ')}`); } });
  sum += n; console.log(f.padEnd(11), n); if (V) console.log(out.join('\n'));
}
console.log('all'.padEnd(11), sum);
