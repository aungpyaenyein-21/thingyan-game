// wind.js — T33: one wind for the whole ward (docs/plans/T33-street-life.md §2, §11 L2, L3, L7). Mostly a shimmer; now and then a gust that crosses the ward as a front.
//   createWind({ bounds, calm }) → { dir, at(x, z) 0…1, step(dt, T), hook(shader), depth, … }   (world.js makes it: W.wind; ?calm: `at` is 0 everywhere, always)
// Dice of its own, and only the game's clock: a frozen clock repeats it. What sways in the shader reads the same numbers as at(): the uniforms below.
// aSway, four numbers to a corner (lean.js weld writes them): [how much: metres at full wind / 2, below 0: cloth, how far it hangs under its cord / 2 · its phase 0…1 · an axis x, z]
//   a plant's axis: the wall it grows on (it moves along that only); none (0, 0): the way the wind goes · a cloth's axis: across its line
import * as THREE from 'three';

export const WIND = { from: 225, spread: 20, speed: 9, every: [25, 50], long: [4, 6], shimmer: .12, rise: 7 }; // from: where it comes from, degrees clockwise of north (225: south-west) · m/s · seconds between two gusts at one place, how long one lasts · how many metres behind the front it is at full strength
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createWind({ bounds: B, calm = false }) {
  let seed = 33331; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
  const dir = new THREE.Vector2(), gust = new THREE.Vector4(-1e4, 1, 0, calm ? 0 : WIND.shimmer), U = { uGust: { value: gust }, uWindDir: { value: dir }, uWindT: { value: 0 } }; // gust: how far the front has come along dir, its length (m), its strength, the shimmer
  const aim = a => { a *= Math.PI / 180; dir.set(-Math.sin(a), Math.cos(a)); }; aim(WIND.from); // (z runs south)
  const ends = () => { const l = [[B.x0, B.z0], [B.x1, B.z0], [B.x0, B.z1], [B.x1, B.z1]].map(([x, z]) => x * dir.x + z * dir.y); return [Math.min(...l), Math.max(...l)]; };
  let wait = rr(8, 20), end = 0;
  const wind = { dir, calm, uniforms: U, mood: 1 /* longer or shorter pauses: main.js, by the hour of the day */, gusts: 0, get blowing() { return gust.z > 0; }, get front() { return gust.x; },
    at(x, z) { if (calm) return 0; const b = gust.x - x * dir.x - z * dir.y; return gust.w + (gust.z ? gust.z * smooth(0, WIND.rise, b) * (1 - smooth(gust.y * .55, gust.y, b)) : 0); },
    behind: (x, z) => gust.z ? gust.x - x * dir.x - z * dir.y : -1, // how far behind the front that is (m); < 0: not there yet, or no gust
    blow() { if (calm) return; aim(WIND.from + rr(-1, 1) * WIND.spread); const [a, b] = ends(); gust.set(a, WIND.speed * rr(...WIND.long), rr(.8, 1) - WIND.shimmer, WIND.shimmer); end = b; wait = rr(...WIND.every) * wind.mood; wind.gusts++; },
    step(dt, T) { U.uWindT.value = T; if (calm) return; wait -= dt; if (gust.z) { gust.x += WIND.speed * dt; if (gust.x - gust.y > end) gust.z = 0; } if (wait < 0 && !gust.z) wind.blow(); },
    hook(sh) { Object.assign(sh.uniforms, U); sh.vertexShader = GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = swayed(transformed);'); } };
  wind.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); wind.depth.onBeforeCompile = wind.hook; wind.depth.customProgramCacheKey = () => 'sway1'; // L7: the shadow goes with it
  return wind;
}
// (the meshes that sway are merged ones: they lie at the world's origin, position is the place in the world)
const GLSL = `attribute vec4 aSway; uniform vec4 uGust; uniform vec2 uWindDir; uniform float uWindT;
vec3 swayed(vec3 p) {
  float w = aSway.x * 2.; if (w == 0.) return p;
  float b = uGust.x - dot(p.xz, uWindDir), a = uGust.w + uGust.z * smoothstep(0., ${WIND.rise.toFixed(1)}, b) * (1. - smoothstep(uGust.y * .55, uGust.y, b)); if (a <= 0.) return p;
  float ph = aSway.y * 6.2832, s = sqrt(a), wall = step(.25, dot(aSway.zw, aSway.zw));
  if (w > 0.) {
    vec2 d = mix(uWindDir, aSway.zw * dot(aSway.zw, uWindDir), wall);
    p.xz += w * (d * (.6 * a + .4 * s * sin(uWindT * 3.4 + ph)) + (1. - wall) * vec2(-d.y, d.x) * .14 * s * sin(uWindT * 2.3 + ph * 1.7));
  } else {
    float t = clamp(dot(aSway.zw, uWindDir) * 1.4, -1., 1.) * .61 * a + .14 * s * sin(uWindT * 4.6 + ph);
    p.xz -= aSway.zw * sin(t) * w; p.y -= (1. - cos(t)) * w;
  }
  return p;
}
`;
