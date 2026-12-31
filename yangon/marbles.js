// yangon/marbles.js — T26 A6: glass marbles (ဂေါ်လီ), five a little off day 1's long walks (home → Auntie Sein → U Ba Tin → the school →
// the market → the grocer) and seven on the new ground (T27 D5). Walk over one: a clink, a glint and 「ဂေါ်လီ ၁/၁၂」 for 1.5 s (how many there are: the list's length). Kept in the save (S.marbles). Not a goal, no marker;
// they glint now and then so an eye that wanders finds them, the one under the padauk's shade never does.
// createMarbles({ W, S, save, hud, sound, hero }) → { left(), at, found(), total }
import { MM } from './set.js?v=50';
import { MARBLES as AT } from './layout.js?v=5'; // where they lie

const COL = ['#5fb3e0', '#e0574f', '#5fe08a', '#f2c14e', '#b48ad8'];

export function createMarbles({ W, S, save, hud, sound, hero }) {
  const { THREE, scene } = W, found = new Set(S.marbles ?? []);
  const glint = new THREE.SpriteMaterial({ map: star(), transparent: true, depthWrite: false, opacity: 0 });
  const M = AT.map(([id, x, z, hidden], i) => {
    const g = W.keep(new THREE.Group()); g.position.set(x, W.ground(x, z) + .055, z); scene.add(g); g.visible = !found.has(id) && S.day === 1;
    g.add(new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 8), new THREE.MeshStandardMaterial({ color: COL[i % COL.length], roughness: .08, metalness: .1, transparent: true, opacity: .88, emissive: COL[i % COL.length], emissiveIntensity: hidden ? .05 : .25 })));
    const s = new THREE.Sprite(glint.clone()); s.scale.setScalar(.001); s.position.y = .09; g.add(s);
    return { id, g, s, hidden, t: Math.random() * 3 };
  });
  function star() { // a small four-pointed white glint, drawn once
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 30);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,250,220,.7)'); r.addColorStop(1, 'rgba(255,250,220,0)'); x.fillStyle = r;
    x.beginPath(); x.moveTo(32, 0); x.quadraticCurveTo(36, 28, 64, 32); x.quadraticCurveTo(36, 36, 32, 64); x.quadraticCurveTo(28, 36, 0, 32); x.quadraticCurveTo(28, 28, 32, 0); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  let pop = null, toastAt = 0;
  W.tick(dt => {
    const h = hero.g.position;
    if (toastAt && performance.now() - toastAt > 1500) { toastAt = 0; if (document.getElementById('toast').textContent.startsWith('ဂေါ်လီ')) document.getElementById('toast').hidden = true; } // 1.5 s (real time), not the toast's own 2.6
    for (const m of M) {
      if (!m.g.visible || pop?.g === m.g) continue;
      if (Math.hypot(h.x - m.g.position.x, h.z - m.g.position.z) < .45 && Math.abs(h.y - m.g.position.y) < .6) { // walked over it
        found.add(m.id); S.marbles = [...found]; save(); sound.fx('clink', m.g.position);
        hud.toast(`ဂေါ်လီ ${MM(found.size)}/${MM(AT.length)}`); toastAt = performance.now(); pop = { s: m.s, g: m.g, t: 0 }; continue;
      }
      if (m.hidden) continue;
      m.t += dt; const k = m.t % 3.4, a = k < .5 ? Math.sin(k / .5 * Math.PI) : 0; // a glint every 3.4 s
      m.s.scale.setScalar(.001 + a * .32); m.s.material.opacity = a; m.s.material.rotation = m.t;
    }
    if (pop) { pop.t += dt; const a = Math.sin(Math.min(1, pop.t / .6) * Math.PI); pop.s.material.opacity = a; pop.s.scale.setScalar(.001 + a * .7); pop.g.children[0].scale.setScalar(Math.max(.001, 1 - pop.t / .3)); if (pop.t >= .6) { pop.g.visible = false; pop = null; } }
  });
  return { left: () => M.filter(m => m.g.visible && !found.has(m.id)).length, at: AT.map(([id, x, z]) => ({ id, x, z })), found: () => [...found], total: AT.length };
}
