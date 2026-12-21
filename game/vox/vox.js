'use strict';
// Voxel core: grid, helpers, mesher. Plain globals, no modules. Needs three.min.js loaded first.
// 1 voxel = VS world units. Colours are 0xRRGGBB ints; OR with EM (0x1000000) to make a voxel glow.
const VS = 0.1;
const EM = 0x1000000;

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash3(x, y, z) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y, s) { s = s || 0; const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash3(xi, yi, s), b = hash3(xi + 1, yi, s), c = hash3(xi, yi + 1, s), d = hash3(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s) { s = s || 0; return vnoise(x, y, s) * .55 + vnoise(x * 2.1, y * 2.1, s + 1) * .3 + vnoise(x * 4.3, y * 4.3, s + 2) * .15; }
function sm(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rgb = c => [c >> 16 & 255, c >> 8 & 255, c & 255];
const pack = (r, g, b) => (clamp(r | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(b | 0, 0, 255);
const mixc = (a, b, t) => { const A = rgb(a), B = rgb(b); return pack(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
const shadec = (c, f) => { const A = rgb(c); return pack(A[0] * f, A[1] * f, A[2] * f); };
const pick = (R, a) => a[Math.floor(R() * a.length) % a.length];

class Vox {
  constructor(w, h, d) { this.w = w; this.h = h; this.d = d; this.a = new Uint32Array(w * h * d); }
  idx(x, y, z) { return x + this.w * (z + this.d * y); }
  in(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.w && y < this.h && z < this.d; }
  set(x, y, z, c) { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); if (this.in(x, y, z)) this.a[this.idx(x, y, z)] = c === 0 ? 0x010101 : c; }
  get(x, y, z) { return this.in(x, y, z) ? this.a[this.idx(x, y, z)] : 0; }
  clear(x, y, z) { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); if (this.in(x, y, z)) this.a[this.idx(x, y, z)] = 0; }
  // box [x0,x1) x [y0,y1) x [z0,z1); c is a colour or fn(x,y,z)->colour (return 0 to skip)
  box(x0, y0, z0, x1, y1, z1, c) { for (let y = y0; y < y1; y++) for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const k = typeof c === 'function' ? c(x, y, z) : c; if (k) this.set(x, y, z, k); } }
  // ellipsoid; f(x,y,z,d) -> colour (0 skips); noise 0..1 roughens the surface
  blob(cx, cy, cz, rx, ry, rz, f, noise, seed) {
    noise = noise || 0; seed = seed || 0;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let z = Math.floor(cz - rz - 1); z <= cz + rz + 1; z++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 + ((z + .5 - cz) / rz) ** 2;
      if (d < 1 + (hash3(x + seed, y, z) - .5) * noise) { const k = f(x, y, z, d); if (k) this.set(x, y, z, k); }
    }
  }
  // vertical cylinder, y in [y0,y1)
  cyl(cx, cz, r, y0, y1, f) { for (let y = y0; y < y1; y++) for (let z = Math.floor(cz - r - 1); z <= cz + r + 1; z++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) { if (Math.hypot(x + .5 - cx, z + .5 - cz) <= r) { const k = typeof f === 'function' ? f(x, y, z) : f; if (k) this.set(x, y, z, k); } } }
  // 1-voxel-thick 3D line
  line(x0, y0, z0, x1, y1, z1, c) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))) || 1; for (let i = 0; i <= n; i++) { const t = i / n; this.set(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), Math.round(z0 + (z1 - z0) * t), typeof c === 'function' ? c(i, n) : c); } }
}

const FACES = [
  { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0] }];
const SU = [-1, 1, 1, -1], SV = [-1, -1, 1, 1], AOF = [.5, .68, .85, 1];
const _linC = new Map();
function lin(c) { let r = _linC.get(c); if (!r) { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; r = [f(c >> 16 & 255), f(c >> 8 & 255), f(c & 255)]; _linC.set(c, r); } return r; }

// Mesh a grid into {lit, glow} BufferGeometries in voxel units, origin shifted by (ox,oy,oz).
// o: jit (per-voxel brightness jitter, default .08), ao (default true), ox/oy/oz (default: centre-bottom),
//    x0,x1,y0,y1,z0,z1 (sub-region, for chunking)
function meshVox(v, o) {
  o = o || {};
  const jit = o.jit === undefined ? .08 : o.jit, useAO = o.ao !== false;
  const ox = o.ox === undefined ? v.w / 2 : o.ox, oy = o.oy === undefined ? 0 : o.oy, oz = o.oz === undefined ? v.d / 2 : o.oz;
  const X0 = o.x0 || 0, X1 = o.x1 === undefined ? v.w : o.x1, Y0 = o.y0 || 0, Y1 = o.y1 === undefined ? v.h : o.y1, Z0 = o.z0 || 0, Z1 = o.z1 === undefined ? v.d : o.z1;
  const L = { p: [], n: [], c: [], i: [] }, G = { p: [], n: [], c: [], i: [] };
  const a = v.a, w = v.w, d = v.d, h = v.h;
  const occ = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d) ? 0 : (a[x + w * (z + d * y)] !== 0 ? 1 : 0);
  for (let y = Y0; y < Y1; y++) for (let z = Z0; z < Z1; z++) for (let x = X0; x < X1; x++) {
    const c = a[x + w * (z + d * y)]; if (!c) continue;
    const em = (c & EM) !== 0, col = c & 0xFFFFFF, B = em ? G : L;
    const lc = lin(col); const hj = hash3(x, y, z), hk = hash3(x + 91, y + 7, z + 13);
    const k = em ? 1 : 1 + (hj - .5) * 2 * jit, dr = em ? 0 : (hk - .5) * .05;
    const r0 = lc[0] * k * (1 + dr), g0 = lc[1] * k, b0 = lc[2] * k * (1 - dr);
    for (let fi = 0; fi < 6; fi++) {
      const F = FACES[fi], n = F.n, u = F.u, vv = F.v, nx = x + n[0], ny = y + n[1], nz = z + n[2];
      if (occ(nx, ny, nz)) continue;
      const base = B.p.length / 3, ao = [3, 3, 3, 3];
      if (useAO && !em) for (let q = 0; q < 4; q++) {
        const su = SU[q], sv = SV[q];
        const s1 = occ(nx + u[0] * su, ny + u[1] * su, nz + u[2] * su), s2 = occ(nx + vv[0] * sv, ny + vv[1] * sv, nz + vv[2] * sv);
        const cc = occ(nx + u[0] * su + vv[0] * sv, ny + u[1] * su + vv[1] * sv, nz + u[2] * su + vv[2] * sv);
        ao[q] = (s1 && s2) ? 0 : 3 - (s1 + s2 + cc);
      }
      const cx = x + .5 + .5 * n[0] - ox, cy = y + .5 + .5 * n[1] - oy, cz = z + .5 + .5 * n[2] - oz;
      for (let q = 0; q < 4; q++) {
        const su = SU[q] * .5, sv = SV[q] * .5, f = AOF[ao[q]];
        B.p.push(cx + u[0] * su + vv[0] * sv, cy + u[1] * su + vv[1] * sv, cz + u[2] * su + vv[2] * sv);
        B.n.push(n[0], n[1], n[2]); B.c.push(r0 * f, g0 * f, b0 * f);
      }
      if (ao[0] + ao[2] > ao[1] + ao[3]) B.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
      else B.i.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
    }
  }
  const mk = B => { if (!B.i.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); g.setIndex(new THREE.Uint32BufferAttribute(B.i, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; };
  return { lit: mk(L), glow: mk(G) };
}

// ---- shared materials (viewer and main page both use these) ----
const uTime = { value: 0 }, uWin = { value: 1 };
function makeLit(sway) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0 });
  if (sway) {
    m.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         vec3 wo=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; float swh=max(position.y-4.,0.);
         float ph=wo.x*.7+wo.z*.5;
         transformed.x+=sin(uTime*1.4+ph+position.x*.09+position.y*.02)*swh*.012;
         transformed.z+=cos(uTime*1.1+ph+position.z*.09)*swh*.008;`);
    };
    m.customProgramCacheKey = () => 'sway';
  }
  return m;
}
const matLit = makeLit(false), matSway = makeLit(true);
const matGlow = new THREE.MeshBasicMaterial({ vertexColors: true });
matGlow.onBeforeCompile = sh => { sh.uniforms.uWin = uWin; sh.fragmentShader = 'uniform float uWin;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=uWin;'); };

// Build a THREE.Group from a grid. o: jit, ao, sway (bool), ox/oy/oz pivot (voxel units). Group is scaled by VS.
function makeObject(v, o) {
  o = o || {};
  const g = meshVox(v, o), grp = new THREE.Group();
  if (g.lit) { const m = new THREE.Mesh(g.lit, o.sway ? matSway : matLit); m.castShadow = o.cast !== false; m.receiveShadow = true; grp.add(m); }
  if (g.glow) { const m = new THREE.Mesh(g.glow, matGlow); grp.add(m); }
  grp.scale.setScalar(VS);
  return grp;
}

// ---- registry: voxel generators standing in for the glb models the game asks for by name ----
// VOXGEN[name] = () => Object3D | {scene, anims}. assets.js uses these before falling back to the .glb.
window.VOXGEN = window.VOXGEN || {};
const VOX = {
  reg(name, fn) { window.VOXGEN[name] = () => { const r = fn(); return r && r.scene ? { scene: r.scene, anims: r.anims || [] } : { scene: r.group || r, anims: [] }; }; },
};
// Uniform white base so per-instance colour jitter in the game keeps the baked voxel colours
function voxMat() { return matLit; }

// Finer voxels: every voxel becomes 2x2x2 and sub-voxels on convex edges/corners are shaved, so a model keeps its size but looks rounder.
function refineVox(v) {
  const o = new Vox(v.w * 2, v.h * 2, v.d * 2), S = (x, y, z) => v.get(x, y, z) !== 0;
  for (let y = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) {
    const c = v.get(x, y, z); if (!c) continue;
    const ex = [S(x + 1, y, z), S(x - 1, y, z), S(x, y + 1, z), S(x, y - 1, z), S(x, y, z + 1), S(x, y, z - 1)];
    for (let sy = 0; sy < 2; sy++) for (let sz = 0; sz < 2; sz++) for (let sx = 0; sx < 2; sx++) {
      const rx = !ex[sx ? 0 : 1] && ex[sx ? 1 : 0], ry = !ex[2 + (sy ? 0 : 1)] && ex[2 + (sy ? 1 : 0)], rz = !ex[4 + (sz ? 0 : 1)] && ex[4 + (sz ? 1 : 0)];
      if (rx + ry + rz >= 2) continue;
      o.a[o.idx(x * 2 + sx, y * 2 + sy, z * 2 + sz)] = c;
    }
  }
  return o;
}

// Softer silhouettes without more voxels: shave voxels that stick out as corners (exposed on all three axes, solid behind each).
function softVox(v, edges) {
  const o = new Vox(v.w, v.h, v.d), S = (x, y, z) => v.get(x, y, z) !== 0;
  for (let y = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) {
    const c = v.get(x, y, z); if (!c) continue;
    const ax = !S(x + 1, y, z) !== !S(x - 1, y, z), ay = !S(x, y + 1, z) !== !S(x, y - 1, z), az = !S(x, y, z + 1) !== !S(x, y, z - 1);
    const n = ax + ay + az;
    if (n >= 3 || (edges && n >= 2 && hash3(x, y, z) < .6)) continue;
    o.a[o.idx(x, y, z)] = c;
  }
  return o;
}
