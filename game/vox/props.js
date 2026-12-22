'use strict';
// Voxel props for the game: every static world asset (trees, bushes, rocks, grass, crops, buildings, props).
// Registers generators with VOX.reg(<original glb name>, fn) and exposes landmark builders on window.VOXP.
// Needs vox/vox.js (Vox grid helpers, VS, EM, matGlow...) loaded first.
(function () {
const TAU = Math.PI * 2;
const VOXP = window.VOXP = window.VOXP || {};
const CLS = 25;                         // voxel colour int bits 25..28 = material class index (0 = plain vertex-coloured)
const K = (cls, c) => c | (cls << CLS); // tag a colour with a class
const R3 = (x, y, z, s) => hash3(x, y, z + (s || 0) * 917);
const chA = (a, x, y, z, s) => a[Math.floor(R3(x, y, z, s) * a.length) % a.length];

// ---------------------------------------------------------------------------------------------
// Mesher: like meshVox but splits faces by material class so the game can recolour/tint by material name.
// classes[i] = {name, color (sRGB hex, default white), gain (vertex colour multiplier, default 1), emissive...}
// ---------------------------------------------------------------------------------------------
function meshC(v, o) {
  const jit = o.jit === undefined ? .08 : o.jit, useAO = o.ao !== false;
  const ox = o.ox === undefined ? v.w / 2 : o.ox, oy = o.oy === undefined ? 0 : o.oy, oz = o.oz === undefined ? v.d / 2 : o.oz;
  const classes = o.classes || [];
  const B = new Map();
  const bucket = k => { let b = B.get(k); if (!b) B.set(k, b = { p: [], n: [], c: [], i: [] }); return b; };
  const a = v.a, w = v.w, d = v.d, h = v.h;
  const occ = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d) ? 0 : (a[x + w * (z + d * y)] !== 0 ? 1 : 0);
  for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
    const c = a[x + w * (z + d * y)]; if (!c) continue;
    const em = (c & EM) !== 0, cls = (c >>> CLS) & 15, col = c & 0xFFFFFF;
    const gain = (!em && classes[cls] && classes[cls].gain) || 1;
    const Bk = bucket(em ? 'glow' : cls);
    const lc = lin(col), hj = hash3(x, y, z), hk = hash3(x + 91, y + 7, z + 13);
    const k = (em ? 1 : 1 + (hj - .5) * 2 * jit) * gain, dr = em ? 0 : (hk - .5) * .05;
    const r0 = lc[0] * k * (1 + dr), g0 = lc[1] * k, b0 = lc[2] * k * (1 - dr);
    for (let fi = 0; fi < 6; fi++) {
      const F = FACES[fi], n = F.n, u = F.u, vv = F.v, nx = x + n[0], ny = y + n[1], nz = z + n[2];
      if (occ(nx, ny, nz)) continue;
      const base = Bk.p.length / 3, ao = [3, 3, 3, 3];
      if (useAO && !em) for (let q = 0; q < 4; q++) {
        const su = SU[q], sv = SV[q];
        const s1 = occ(nx + u[0] * su, ny + u[1] * su, nz + u[2] * su), s2 = occ(nx + vv[0] * sv, ny + vv[1] * sv, nz + vv[2] * sv);
        const cc = occ(nx + u[0] * su + vv[0] * sv, ny + u[1] * su + vv[1] * sv, nz + u[2] * su + vv[2] * sv);
        ao[q] = (s1 && s2) ? 0 : 3 - (s1 + s2 + cc);
      }
      const cx = x + .5 + .5 * n[0] - ox, cy = y + .5 + .5 * n[1] - oy, cz = z + .5 + .5 * n[2] - oz;
      for (let q = 0; q < 4; q++) {
        const su = SU[q] * .5, sv = SV[q] * .5, f = AOF[ao[q]];
        Bk.p.push(cx + u[0] * su + vv[0] * sv, cy + u[1] * su + vv[1] * sv, cz + u[2] * su + vv[2] * sv);
        Bk.n.push(n[0], n[1], n[2]); Bk.c.push(r0 * f, g0 * f, b0 * f);
      }
      if (ao[0] + ao[2] > ao[1] + ao[3]) Bk.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
      else Bk.i.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
    }
  }
  const out = [];
  for (const [k, b] of B) {
    if (!b.i.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
    const idx = b.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1);
    g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
    out.push({ k, g });
  }
  return out;
}
// Build a Group from a grid.  o: classes, jit, ao, ox/oy/oz (pivot, voxel units), h (fit total height to metres) or vs (metres per voxel)
// merge n x n x n blocks into one coarser voxel (keeps a block when >= 35% filled); cuts triangles ~n^2
function downVox(v, n) {
  const W = Math.ceil(v.w / n), Hh = Math.ceil(v.h / n), D = Math.ceil(v.d / n), o = new Vox(W, Hh, D), thr = Math.max(1, Math.ceil(n * n * n * .35));
  for (let y = 0; y < Hh; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    let cnt = 0, pick = 0, best = -1;
    for (let dy = 0; dy < n; dy++) for (let dz = 0; dz < n; dz++) for (let dx = 0; dx < n; dx++) {
      const c = v.get(x * n + dx, y * n + dy, z * n + dz); if (!c) continue; cnt++;
      const sc = hash3(x * n + dx, y * n + dy, z * n + dz) + dy * .3; if (sc > best) { best = sc; pick = c; }
    }
    if (cnt >= thr) o.a[o.idx(x, y, z)] = pick;
  }
  return o;
}
function build(v, o) {
  if (window.__lod) o = Object.assign({}, o, { down: 2, soft: 0, fine: 0 });   // distance-LOD variant
  o = o || {};
  const v0 = v, o0 = o;
  if ((o.fine || window.__fineProp) && !(o.down > 1) && o.fine !== 0) { const w0 = v.w, d0 = v.d; v = refineVox(v); o = Object.assign({}, o, { fine: 0, ox: (o.ox === undefined ? w0 / 2 : o.ox) * 2, oy: (o.oy || 0) * 2, oz: (o.oz === undefined ? d0 / 2 : o.oz) * 2, vs: (o.vs || VS) / 2, h: o.h }); }
  if (o.soft) v = softVox(v, o.soft === 2);
  if (o.down > 1) { const n = o.down, w0 = v.w, d0 = v.d; v = downVox(v, n); o = Object.assign({}, o, { down: 0, ox: (o.ox === undefined ? w0 / 2 : o.ox) / n, oy: (o.oy || 0) / n, oz: (o.oz === undefined ? d0 / 2 : o.oz) / n, vs: (o.vs || VS) * n }); }
  const parts = meshC(v, o), grp = new THREE.Group(), classes = o.classes || [];
  // triangle budget: a big building refined 2x2x2 can reach 250k triangles; those stay at native resolution with rounded corners
  if (o.fine === 0 && v !== v0 && !o.down) { let tr = 0; for (const q of parts) tr += (q.g.index ? q.g.index.count : q.g.attributes.position.count) / 3; if (tr > 70000) { for (const q of parts) q.g.dispose(); return build(v0, Object.assign({}, o0, { fine: 0, soft: o0.soft || 2 })) } }
  let ymax = 0;
  for (const p of parts) { p.g.computeBoundingBox(); ymax = Math.max(ymax, p.g.boundingBox.max.y); }
  let s = o.vs || VS;
  if (o.h) s = o.h / (ymax || 1);
  // the scale is baked into the geometry so the Group stays at scale 1 (the game's model() overwrites group scale)
  for (const p of parts) {
    p.g.scale(s, s, s); p.g.computeBoundingBox(); p.g.computeBoundingSphere();
    let m;
    if (p.k === 'glow') { m = new THREE.Mesh(p.g, matGlow); m.name = 'Glow'; }
    else {
      const def = classes[p.k] || { name: 'Vox' };
      const mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0 });
      mt.name = def.name || 'Vox';
      if (def.color !== undefined) mt.color.set(def.color).convertSRGBToLinear();
      if (def.emissive !== undefined) { mt.emissive = new THREE.Color(def.emissive).convertSRGBToLinear(); mt.emissiveIntensity = def.ei || 1; }
      if (def.roughness !== undefined) mt.roughness = def.roughness;
      m = new THREE.Mesh(p.g, mt); m.castShadow = o.cast !== false; m.receiveShadow = true;
    }
    grp.add(m);
  }
  grp.userData.vs = s;
  return grp;
}
VOXP.build = build; VOXP.K = K;
const FINE_RE = /^(mv_|sv_|vx_(Scarecrow|Signpost|Board|Chest|Shelf|LampPost|Shrine|StandingStone|Ladder|Log|TorchPost|OreCopper|OreGold|Pallet|DigMound))/;
const reg = (name, fn) => VOX.reg(name, FINE_RE.test(name) ? () => { window.__fineProp = true; try { return fn(); } finally { window.__fineProp = false; } } : fn);

// ---------------------------------------------------------------------------------------------
// Leaf tinting.  Leaves are tinted by the game's palette (instance colour / material.color), so their vertex colours
// are shade+hue multipliers (<=1, boosted by class gain), not final colours.
// ---------------------------------------------------------------------------------------------
const FAMS = [[1, 1, 1], [1, .9, .62], [.82, .96, .92], [.96, 1, .66], [1, .74, .8]];
function tintC(cls, br, fam) {
  const f = FAMS[fam % FAMS.length];
  return K(cls, pack(clamp(br, .5, 1) * f[0] * 255, clamp(br, .5, 1) * f[1] * 255, clamp(br, .5, 1) * f[2] * 255));
}
const LEAF = (name, gain) => ({ name, color: 0xFFFFFF, gain: gain || 1.75 });
// leaf voxel inside a blob b = {cx,cy,cz,rx,ry,rz}; fams = list of family ids, cls = class
function leafV(x, y, z, b, d, seed, cls, fams) {
  const n = fbm(x * .11 + y * .06, z * .11 + y * .05, seed), nf = fams.length;
  let i = Math.min(nf - 1, Math.floor(n * nf * 1.25));
  if (hash3(x, y, z + seed) < .22) i = Math.floor(hash3(z, x + seed, y) * nf);
  const t = clamp((y + .5 - b.cy) / b.ry, -1, 1);
  const cl = fbm(x * .3 + seed, z * .3 + y * .12, y * .3 + seed * 2);          // leaf clumps: lighter and darker patches
  let br = .7 + t * .15 + (cl - .5) * .36 + (x - b.cx) / b.rx * .05;
  if (d > .8 && t > -.2) br += .06;
  br *= .93 + hash3(x + 3, y, z) * .13;
  if (t < -.35) br -= .14;
  return tintC(cls, br, fams[i]);
}
// light pass for foliage: tips facing the sky catch the sun, leaves tucked under others fall dark, like layered leaf clusters
function litPass(v) {
  for (let y = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) {
    const c = v.get(x, y, z), cls = (c >>> CLS) & 15; if (!c || cls < 1) continue;
    const up = !v.get(x, y + 1, z), dn = !v.get(x, y - 1, z);
    let s = 0; for (const [a, b, e] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]) if (v.get(x + a, y + b, z + e)) s++;
    const f = up ? 1.22 : (dn ? .74 : (s >= 5 ? .8 : 1));
    if (f !== 1) v.set(x, y, z, K(cls, shadec(c & 0xFFFFFF, f)));
  }
}
function bark(x, y, z, base) {
  base = base || 0x5B4333;
  const s = hash3(x * 2, 0, z * 2);
  let c = mixc(base, 0x3A2A20, s * .6);
  if (hash3(x, y >> 1, z) < .12) c = shadec(c, .7);
  return c;
}

// ---------------------------------------------------------------------------------------------
// TREES
// ---------------------------------------------------------------------------------------------
// leafMode: 'G' -> class1 'Green'; 'O' -> 'Orange' (+ some 'Yellow' blobs); fams as FAMS indices
function oak(seed, P) {
  P = P || {};
  const fine = !!window.__hi, Q = fine ? .74 : P.Q || .54, q = n => n * Q;   // fine = the close-up variant
  const R = mulberry(seed * 977 + 13), v = new Vox(36, 44, 36), cx = 18, cz = 18;
  const th = Math.round(q((P.th || 15) + (R() * 4 | 0))), wob = R() * TAU, thick = P.thick || 1, bend = fine ? 2.3 : 1.1;
  const tp = y => [cx + Math.sin(y * .2 + wob) * bend, cz + Math.cos(y * .18 + wob) * bend];
  for (let y = 0; y <= th; y++) {
    const t = y / th, [tx, tz] = tp(y);
    const r = Math.max(1.6, q(4.3 - 1.7 * t + (y < 4 ? (4 - y) * .6 : 0)) * thick);
    v.cyl(tx, tz, r, y, y + 1, (x, yy, z) => bark(x, yy, z));
  }
  for (let k = 0; k < 4; k++) {
    const a = R() * TAU + k * 1.6, L = q(6 + R() * 3) * thick;
    v.line(cx, 2, cz, cx + Math.cos(a) * L, 0, cz + Math.sin(a) * L, (i, n) => bark(i, 0, n));
    v.line(cx, 3, cz, cx + Math.cos(a) * L * .7, 1, cz + Math.sin(a) * L * .7, (i, n) => bark(i, 1, n));
  }
  const nb = (P.nb || 6) + (R() * 3 | 0), blobs = [], sp = P.spread || 1, cr = P.cr || 1, tl = P.tall || 1;
  blobs.push({ cx, cy: th + q(9) * tl, cz, rx: q(11) * cr, ry: q(9) * cr * tl, rz: q(11) * cr });
  for (let i = 1; i < nb; i++) {
    const a = R() * TAU, dist = q(4 + R() * 10) * sp, r = q(6.5 + R() * 5) * cr;
    const cy = clamp(th + q(2 + R() * 13 * tl + (1 - dist / q(14)) * 4), q(17), q(38));
    blobs.push({ cx: cx + Math.cos(a) * dist, cy, cz: cz + Math.sin(a) * dist, rx: r, ry: r * (.72 + R() * .2) * tl, rz: r });
  }
  const [ttx, ttz] = tp(th);
  for (const b of blobs) {
    const my = th - 1 + R() * 2;
    v.line(ttx, th - 2, ttz, (ttx + b.cx) / 2, (my + b.cy) / 2, (ttz + b.cz) / 2, (i, n) => bark(i, 3, n));
    v.line((ttx + b.cx) / 2, (my + b.cy) / 2, (ttz + b.cz) / 2, b.cx, b.cy - b.ry * .4, b.cz, (i, n) => bark(i, 5, n));
  }
  const fams = P.fams || [0, 1, 2, 3], auto = !!P.autumn;
  blobs.forEach((b, i) => {
    const cls = auto && i % 3 === 2 ? 2 : 1;
    v.blob(b.cx, b.cy, b.cz, b.rx, b.ry, b.rz, (x, y, z, d) => {
      if (d > .7 && hash3(x * 3 + 1, y * 3, z * 3 + seed) < .1) return 0;
      if (fine && d > .45 && hash3(x, y, z + seed) < .2) return 0;   // a ragged, leafy edge
      return leafV(x, y, z, b, d, seed, cls, fams);
    }, .55, seed * 7 + i);
  });
  for (let k = 0; k < 36; k++) {
    const b = blobs[(R() * blobs.length) | 0], a = R() * TAU, e = (R() - .35) * 1.6;
    const px = b.cx + Math.cos(a) * Math.cos(e) * b.rx * 1.12, py = b.cy + Math.sin(e) * b.ry * 1.1, pz = b.cz + Math.sin(a) * Math.cos(e) * b.rz * 1.12;
    if (v.get(Math.floor(px), Math.floor(py), Math.floor(pz)) === 0) v.set(px, py, pz, leafV(Math.floor(px), Math.floor(py), Math.floor(pz), b, 1, seed, 1, fams));
  }
  const cl = [null, LEAF(auto ? 'Orange' : 'Green'), LEAF('Yellow')];
  litPass(v);
  return build(v, { jit: .07, classes: cl, h: P.h || 2.6, down: window.__treeDown === undefined ? 0 : window.__treeDown, soft: fine ? 0 : window.__treeSoft === undefined ? 2 : window.__treeSoft });
}
// glb heights: 2.48,3.12,3.46,2.78,2.53 ; autumn 2.48,3.12,3.46,2.78
const OAKV = [
  { th: 14, nb: 6, spread: 1, cr: 1.05, h: 2.5 },
  { th: 17, nb: 7, spread: .85, cr: .95, tall: 1.15, h: 3.1 },
  { th: 22, nb: 5, spread: .55, cr: .8, tall: 1.2, h: 3.4 },
  { th: 15, nb: 8, spread: 1.1, cr: 1.0, h: 2.8 },
  { th: 13, nb: 6, spread: .8, cr: .9, h: 2.5 }];
for (let i = 0; i < 5; i++) reg('CommonTree_' + (i + 1), () => oak(i + 1, Object.assign({ fams: [0, 0, 3, 2] }, OAKV[i])));
for (let i = 0; i < 4; i++) reg('CommonTree_Autumn_' + (i + 1), () => oak(i + 11, Object.assign({ fams: [0, 1, 4, 3], autumn: true }, OAKV[i])));

function pine(seed, P) {
  P = P || {};
  const Q = P.Q || .44, R = mulberry(seed * 131 + 7), v = new Vox(30, 52, 30), cx = 15, cz = 15;
  const cls = 1, top = Math.round(Q * (60 + (R() * 3 | 0)));
  const nB = P.nb || (5 + (R() * 3 | 0)), ph = R() * TAU;
  v.cyl(cx, cz, 2.2, 0, 3, (x, y, z) => bark(x, y, z, 0x4A362A));
  for (let i = 0; i < nB; i++) {
    const u = i / (nB - 1), y0 = 4 + Math.floor(u * (top - 19)), h = Math.round(Q * (9 + ((1 - u) * 3 | 0))), r = Q * 13 * Math.pow(1 - u, .85) * (P.wide || 1) + 2.8 + R() * 1;
    for (let y = y0; y < y0 + h; y++) {
      const f = (y - y0) / h, rr = r * (1 - f * .85) + (f < .2 ? 1 : 0);
      for (let z = 0; z < 30; z++) for (let x = 0; x < 30; x++) {
        const dx = x + .5 - cx, dz = z + .5 - cz, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
        const jag = 1 + .28 * Math.sin(a * 7 + ph + i * 2) * (1 - f * .6) + (hash3(x, y, z + seed) - .5) * .35;
        if (d > rr * jag) continue;
        if (f < .3 && d < rr * .35) continue;
        const edge = d / (rr * jag);
        let br = (f < .25 ? .6 : .76) + .3 * f - edge * .06 + (vnoise(x * .35 + y * .1, z * .35, seed) - .5) * .12;
        let fam = 0;
        if (edge > .78 && hash3(x + 9, y, z) < .55) { fam = 2; br += .14; }
        else if (f > .7 && hash3(x, y, z + 5) < .25) { fam = 2; br += .1; }
        else if (hash3(x, y + 1, z) < .18) fam = 3;
        v.set(x, y, z, tintC(cls, br, fam));
      }
    }
  }
  const ty = 4 + (top - 19) + 3;
  v.cyl(cx, cz, 1.4, 0, ty + 5, (x, y, z) => bark(x, y, z, 0x4A362A));
  for (let y = ty; y < ty + 11; y++) { const r = Math.max(.7, 2.8 - (y - ty) * .24); v.cyl(cx, cz, r, y, y + 1, (x, yy, z) => tintC(cls, .72 + (yy - ty) / 40 + hash3(x, yy, z) * .1, hash3(x, yy, z + 3) < .4 ? 2 : 0)); }
  litPass(v);
  return build(v, { jit: .07, classes: [null, LEAF(P.autumn ? 'Orange' : 'Green', 1.7)], h: P.h || 3, down: window.__treeDown === undefined ? 0 : window.__treeDown, soft: window.__treeSoft === undefined ? 2 : window.__treeSoft });
}
reg('PineTree_1', () => pine(1, { h: 2.7 }));
reg('PineTree_3', () => pine(3, { h: 3.3, nb: 7, wide: .92 }));
reg('PineTree_Autumn_2', () => pine(2, { h: 3.5, autumn: true, nb: 6 }));

function birch(seed, P) {
  const R = mulberry(seed * 211 + 3), v = new Vox(32, 52, 32), cx = 16, cz = 16;
  const th = 28 + (R() * 4 | 0), wob = R() * TAU;
  for (let y = 0; y < th; y++) {
    const x = cx + Math.sin(y * .2 + wob) * 1.2, z = cz + Math.cos(y * .17 + wob) * 1.2, r = y < 3 ? 2.6 - y * .2 : 1.9 - y / th * .5;
    v.cyl(x, z, r, y, y + 1, (X, Y, Z) => {
      const m = hash3(X, Y, Z) < .16 || (Y % 5 === 0 && hash3(X, Y, Z + 3) < .5);
      return m ? pick(R, [0x2B2824, 0x3A332B]) : mixc(0xE9E5D8, 0xC9C4B4, hash3(X, 0, Z) * .7);
    });
  }
  const blobs = [];
  for (let i = 0; i < 6 + (R() * 2 | 0); i++) {
    const a = R() * TAU, d = i ? 2 + R() * 5.5 : 0, r = 4.5 + R() * 2.5;
    blobs.push({ cx: cx + Math.cos(a) * d, cy: th + 1 + R() * 10 - (i ? 0 : -1), cz: cz + Math.sin(a) * d, rx: r, ry: r * 1.05, rz: r });
  }
  const fams = [0, 3, 1, 0];
  blobs.forEach((b, i) => {
    v.line(cx + Math.sin((th - 2) * .2 + wob) * 1.2, th - 5, cz + Math.cos((th - 2) * .17 + wob) * 1.2, b.cx, b.cy - 3, b.cz, (k, n) => hash3(k, n, 1) < .3 ? 0x2B2824 : 0xD8D3C3);
    const cls = i % 2 ? 2 : 1;
    v.blob(b.cx, b.cy, b.cz, b.rx, b.ry, b.rz, (x, y, z, d) => {
      if (d > .7 && hash3(x * 3, y * 3, z * 3 + seed) < .14) return 0;
      return leafV(x, y, z, b, d, seed, cls, fams);
    }, .65, seed);
  });
  litPass(v);
  return build(v, { jit: .07, classes: [null, LEAF('Orange'), LEAF('Yellow')], h: 3.57, down: window.__treeDown === undefined ? 0 : window.__treeDown, soft: window.__treeSoft === undefined ? 2 : window.__treeSoft });
}
reg('BirchTree_Autumn_1', () => birch(1));

// ---------------------------------------------------------------------------------------------
// BUSHES, GRASS, PLANTS
// ---------------------------------------------------------------------------------------------
function bush(seed, berries) {
  const R = mulberry(seed * 53 + 5), v = new Vox(20, 14, 20), n = 3 + (R() * 2 | 0), fams = [0, 0, 2, 3];
  for (let i = 0; i < n; i++) {
    const b = { cx: 10 + (R() - .5) * 8, cy: 4.5 + R() * 1.5, cz: 10 + (R() - .5) * 8, rx: 4.2 + R() * 2.6, ry: 3.6 + R() * 1.6, rz: 4.2 + R() * 2.6 };
    v.blob(b.cx, b.cy, b.cz, b.rx, b.ry, b.rz, (x, y, z, d) => {
      if (d > .8 && hash3(x * 3, y * 3, z * 3 + seed) < .08) return 0;
      let c = leafV(x, y, z, b, d, seed, 1, fams); if (y < 2) c = tintC(1, .55, 0); return c;
    }, .55, seed);
  }
  if (berries) {
    for (let k = 0; k < 26; k++) {
      const a = R() * TAU, e = R() * 1.2, r = 5.4;
      const y = Math.floor(4.5 + Math.sin(e) * 4);
      for (let t = 0; t < 5; t++) {
        const px = Math.floor(10 + Math.cos(a) * Math.cos(e) * (r + 2 - t)), pz = Math.floor(10 + Math.sin(a) * Math.cos(e) * (r + 2 - t));
        const qx = Math.floor(10 + Math.cos(a) * Math.cos(e) * (r + 3 - t)), qz = Math.floor(10 + Math.sin(a) * Math.cos(e) * (r + 3 - t));
        if (v.get(px, y, pz) && !v.get(qx, y, qz)) { v.set(qx, y, qz, K(2, pick(R, [0xC2352A, 0xA82A34, 0xD8402E]))); break; }
      }
    }
  }
  litPass(v);
  return build(v, { jit: .07, classes: [null, LEAF('Green', 1.7), { name: 'Berry' }], h: berries ? 1.28 : (seed === 1 ? 1.24 : 1.11), down: 0, soft: 2 });
}
reg('Bush_1', () => bush(1)); reg('Bush_2', () => bush(2)); reg('BushBerries_1', () => bush(3, true));

// grass tuft: n blades of tint gradient
function blades(seed, n, hmin, hmax, spread, cls, W, D, bent) {
  const R = mulberry(seed * 37 + 1), v = new Vox(W, hmax + 3, D), cx = W / 2, cz = D / 2;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * spread, x0 = Math.floor(cx + Math.cos(a) * d), z0 = Math.floor(cz + Math.sin(a) * d);
    const h = Math.floor(hmin + R() * (hmax - hmin)), lean = (R() - .5) * (bent || 1.2), la = R() * TAU, fam = R() < .25 ? 3 : 0;
    for (let y = 0; y < h; y++) {
      const f = y / h, lf = f * f * lean * 3;
      const x = Math.round(x0 + Math.cos(la) * lf), z = Math.round(z0 + Math.sin(la) * lf);
      v.set(x, y, z, tintC(cls, .6 + f * .4 - (y === 0 ? .1 : 0), f > .75 ? 2 : fam));
    }
  }
  return v;
}
// grass/flowers: a handful of thin boxes (vertical gradient via vertex colours), ~100 triangles
function boxesGroup(boxes, classes, hFit) {
  const B = new Map();
  for (const b of boxes) {
    const o = B.get(b.cls) || { p: [], n: [], c: [], i: [] }; B.set(b.cls, o);
    const [x, y, z, w, h, d] = [b.x, b.y, b.z, b.w / 2, b.h, b.d / 2], lo = lin(b.lo), hi = lin(b.hi), g = (classes[b.cls] || {}).gain || 1;
    const quad = (pts, nm, cols) => { const k = o.p.length / 3; for (let q = 0; q < 4; q++) { o.p.push(...pts[q]); o.n.push(...nm); o.c.push(cols[q][0] * g, cols[q][1] * g, cols[q][2] * g); } o.i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const sh = f => [hi[0] * f, hi[1] * f, hi[2] * f], sl = f => [lo[0] * f, lo[1] * f, lo[2] * f], tp = b.dx || 0;
    const A = [x - w, y, z - d], Bq = [x + w, y, z - d], C = [x + w, y, z + d], D = [x - w, y, z + d], at = p => [p[0] + tp, p[1] + h, p[2]];
    quad([A, Bq, at(Bq), at(A)], [0, 0, -1], [sl(.8), sl(.8), sh(.8), sh(.8)]); quad([Bq, C, at(C), at(Bq)], [1, 0, 0], [sl(.9), sl(.9), sh(.9), sh(.9)]);
    quad([C, D, at(D), at(C)], [0, 0, 1], [sl(1), sl(1), sh(1), sh(1)]); quad([D, A, at(A), at(D)], [-1, 0, 0], [sl(.85), sl(.85), sh(.85), sh(.85)]);
    quad([at(A), at(Bq), at(C), at(D)].reverse(), [0, 1, 0], [sh(1.1), sh(1.1), sh(1.1), sh(1.1)]);
  }
  const grp = new THREE.Group();
  for (const [k, o] of B) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setIndex(o.i); g.computeBoundingBox(); g.computeBoundingSphere();
    const def = classes[k] || { name: 'Vox' }, mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0 }); mt.name = def.name; if (def.color !== undefined) mt.color.set(def.color).convertSRGBToLinear();
    const m = new THREE.Mesh(g, mt); m.castShadow = false; m.receiveShadow = true; grp.add(m);
  }
  if (hFit) { let ym = 0; grp.traverse(o => { if (o.isMesh) ym = Math.max(ym, o.geometry.boundingBox.max.y); }); const sc = hFit / (ym || 1); grp.traverse(o => { if (o.isMesh) { o.geometry.scale(sc, sc, sc); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); } }); }
  return grp;
}
function grass(seed, n, hmin, hmax, hm) {
  const R = mulberry(seed * 37 + 1), bx = [], lo = pack(70, 100, 50), hi = pack(255, 255, 200);
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * 3, x = Math.cos(a) * d * .1, z = Math.sin(a) * d * .1, h = (hmin + R() * (hmax - hmin)) * .1, lean = (R() - .5) * .12, w = .045 + R() * .02;
    const c1 = K(1, lo), c2 = K(1, hi);
    bx.push({ cls: 1, x, y: 0, z, w, d: w, h: h * .55, lo: 0x48643A, hi: 0xB0B890, dx: lean * .4 });
    bx.push({ cls: 1, x: x + lean * .4, y: h * .55, z, w: w * .8, d: w * .8, h: h * .45, lo: 0xB0B890, hi: 0xFFFFE0, dx: lean });
  }
  return boxesGroup(bx, [null, { name: 'Green', color: 0xFFFFFF, gain: 1.6 }], hm);
}
reg('Grass', () => grass(1, 5, 8, 14, 1.01)); reg('Grass_2', () => grass(2, 5, 9, 17, 1.2)); reg('Grass_Short', () => grass(3, 4, 3, 6, .4));
function grassFine(seed, n, hmin, hmax, hm) {
  const R = mulberry(seed * 37 + 1), bx = [], shade = [0x6A7A4A, 0xC8C49A, 0xFFF6D0];
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * 3.4, x = Math.cos(a) * d * .1, z = Math.sin(a) * d * .1, h = (hmin + R() * (hmax - hmin)) * .1, lx = (R() - .5) * .12, lz = (R() - .5) * .1, w = .05;
    for (let k = 0; k < 3; k++) bx.push({ cls: 1, x: x + lx * k, y: h * k / 3, z: z + lz * k, w, d: w, h: h / 3, lo: shade[k], hi: shade[k] });
  }
  return boxesGroup(bx, [null, { name: 'Green', color: 0xFFFFFF, gain: 1.6 }], hm);
}
reg('Grass_hi', () => grassFine(1, 9, 7, 15, 1.01)); reg('Grass_2_hi', () => grassFine(2, 9, 8, 18, 1.2)); reg('Grass_Short_hi', () => grassFine(3, 7, 3, 7, .4));
function flowers() {
  const R = mulberry(5), C = [0xE86C9A, 0xF2E3A5, 0xB59ADB, 0xF0A646, 0x6FB7E0], bx = [];
  for (let i = 0; i < 3; i++) {
    const x = (R() - .5) * .5, z = (R() - .5) * .5, h = .35 + R() * .4, c = pick(R, C);
    bx.push({ cls: 1, x, y: 0, z, w: .04, d: .04, h, lo: 0x48643A, hi: 0x9AB070 });
    bx.push({ cls: 2, x, y: h, z, w: .14, d: .14, h: .08, lo: c, hi: shadec(c, 1.15) });
    bx.push({ cls: 2, x, y: h + .08, z, w: .05, d: .05, h: .04, lo: 0xF0C84A, hi: 0xF0C84A });
  }
  bx.push({ cls: 1, x: 0, y: 0, z: 0, w: .1, d: .1, h: .12, lo: 0x48643A, hi: 0x8AA060 });
  return boxesGroup(bx, [null, { name: 'Green', color: 0xFFFFFF, gain: 1.6 }, { name: 'Petal' }], .83);
}
reg('Flowers', flowers);
// tall lupin / delphinium spike: a green stem with a column of tiny florets (petal colour comes from the instance palette)
function spike(seed) {
  const R = mulberry(seed * 31 + 7), v = new Vox(9, 26, 9), h = 17 + (R() * 7 | 0);
  for (let y = 0; y < h; y++) { const lean = Math.sin(y * .25 + seed) * .8; v.set(4 + Math.round(lean), y, 4, K(1, tintC(1, .55 + y / h * .35, 0) & 0xFFFFFF)); }
  for (let y = Math.floor(h * .35); y < h; y++) {
    const w = y > h - 3 ? 0 : (y > h * .75 ? 1 : 2), lean = Math.round(Math.sin(y * .25 + seed) * .8);
    for (let a = 0; a < 3; a++) { const ang = y * 1.9 + a * 2.1, dx = Math.round(Math.cos(ang) * w), dz = Math.round(Math.sin(ang) * w); if (w && hash3(dx + seed, y, dz) < .85) v.set(4 + lean + dx, y, 4 + dz, K(2, pack(255 * (.8 + hash3(y, dx, seed) * .25), 255 * (.8 + hash3(y, dz, seed) * .25), 255 * .95))); }
    v.set(4 + lean, y, 4, K(2, 0xF4F0F8));
  }
  return build(v, { jit: .06, classes: [null, { name: 'Green', color: 0xFFFFFF, gain: 1.6 }, { name: 'Petal' }], h: .55 + R() * .3, down: 0 });
}
reg('vx_Spike', () => spike(1)); reg('vx_Spike2', () => spike(2)); reg('vx_Spike3', () => spike(3));
function plant(seed, kind) {
  const R = mulberry(seed * 19 + 3), v = new Vox(18, 9, 18), cx = 9, cz = 9, nl = kind ? 9 : 7;
  for (let i = 0; i < nl; i++) {
    const a = i / nl * TAU + R() * .6, L = 5 + R() * 3.5, tilt = .7 + R() * .6, hw = kind ? 1 : 0;
    for (let s = 0; s <= L; s++) {
      const f = s / L, x = cx + Math.cos(a) * s, z = cz + Math.sin(a) * s, y = Math.min(7, Math.floor(1 + Math.sin(f * 2.2) * L * .35 * tilt));
      const c = tintC(1, .62 + f * .34, f > .8 ? 2 : 0);
      v.set(x, y, z, c);
      if (s > 1 && s < L - 1 && (kind || s % 2 === 0)) { v.set(x + Math.cos(a + 1.57) * 1, y, z + Math.sin(a + 1.57) * 1, tintC(1, .55 + f * .3, 0)); v.set(x - Math.cos(a + 1.57) * 1, y, z - Math.sin(a + 1.57) * 1, tintC(1, .55 + f * .3, 3)); }
    }
  }
  v.cyl(cx, cz, 1.2, 0, 2, tintC(1, .6, 0));
  return build(v, { jit: .08, classes: [null, LEAF('Green', 1.7)], h: kind ? .94 : .51, down: 2 });
}
reg('Plant_1', () => plant(1, 0)); reg('Plant_3', () => plant(3, 1));

// ---------------------------------------------------------------------------------------------
// ROCKS
// ---------------------------------------------------------------------------------------------
function rock(seed, w, o) {
  o = o || {};
  const R = mulberry(seed * 77 + 1), W = w + 4, H = Math.round(w * .7) + 3, v = new Vox(W, H, W), c = W / 2;
  const g = [0x938F85, 0x8A877E, 0x9E9A8E, 0x7E7B73, 0xA39E90];
  const nl = 2 + (R() * 3 | 0), el = o.long || 1;
  for (let i = 0; i < nl; i++) {
    const r = w * (i ? .22 + R() * .12 : .38), ox = i ? (R() - .5) * w * .5 : 0, oz = i ? (R() - .5) * w * .5 * el : 0;
    v.blob(c + ox, r * .55 + (i ? R() * 2 : 0) + .5, c + oz, r, r * .72, r * (.8 + R() * .3) * (i ? 1 : el), (x, y, z, d) => {
      let k = pick(R, g); k = shadec(k, .86 + fbm(x * .16 + seed, z * .16, y * .16) * .26 + (y / H) * .1 + (hash3(x, y, z) - .5) * .05); if (y < 2) k = shadec(k, .88); return k;
    }, .35, seed + i);
  }
  const moss = o.moss;
  for (let y = H - 2; y >= 0; y--) for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    if (!v.get(x, y, z) || v.get(x, y + 1, z)) continue;
    const n = fbm(x * .25, z * .25, seed);
    if (moss && n > .5) {
      v.set(x, y, z, tintC(1, .78 + n * .2, hash3(x, y, z) < .3 ? 3 : 0));
      if (hash3(x, y, z) < .5 && !v.get(x, y + 1, z) && n > .55) v.set(x, y + 1, z, tintC(1, .95, 0));
    } else if (hash3(x, y, z + 9) < .12) v.set(x, y, z, pick(R, [0xC9C27A, 0xB5B070, 0xD8D090]));
  }
  const cl = [null, { name: 'Green', color: 0x7FA24A, gain: 1.4 }];
  const grp = build(v, { jit: .08, classes: cl, h: o.h, down: 0, soft: 2 });
  return grp;
}
// natives: Rock_3 .74x.68x.8 ; Rock_5 .66x.65x.92 ; Moss_4 .74x.78x1.25 ; Moss_6 .91x.71x1.14
reg('Rock_3', () => rock(3, 14, { h: .68 }));
reg('Rock_5', () => rock(5, 16, { h: .65, long: 1.25 }));
reg('Rock_Moss_4', () => rock(4, 18, { h: .78, moss: true, long: 1.5 }));
reg('Rock_Moss_6', () => rock(6, 20, { h: .71, moss: true, long: 1.2 }));

// logs
function logAlong(v, x0, x1, cy, cz, r, seed, mossy) {
  for (let x = x0; x < x1; x++) {
    const rr = r + (hash3(x, 0, seed) < .2 ? .4 : 0);
    for (let y = Math.floor(cy - rr - 1); y <= cy + rr + 1; y++) for (let z = Math.floor(cz - rr - 1); z <= cz + rr + 1; z++) {
      const d = Math.hypot(y + .5 - cy, z + .5 - cz); if (d > rr) continue;
      let c = bark(x, y, z, 0x5A4636);
      if (x < x0 + 1 || x >= x1 - 1) { const ring = Math.floor(d * 1.6) % 2; c = ring ? 0xC9A672 : 0xB08B55; }
      else if (mossy && y + .5 > cy + rr * .25 && fbm(x * .2, z * .4, seed) > .38) c = chA([0x5E8A3A, 0x6E9A40, 0x4C7A34], x, y, z, 1);
      v.set(x, y, z, c);
    }
  }
}
VOXP.logAlong = logAlong;
// WoodLog: long axis = z (native .63 x .75 x 2.67)
function woodLog() {
  const v = new Vox(14, 14, 30);
  // build along x then transpose into z
  const t = new Vox(30, 14, 14); logAlong(t, 1, 29, 5.5, 7, 4.6, 7, true);
  for (let y = 0; y < 14; y++) for (let z = 0; z < 14; z++) for (let x = 0; x < 30; x++) { const c = t.get(x, y, z); if (c) v.set(z, y, x, c); }
  for (let i = 0; i < 4; i++) v.set(6 + (i % 3), 10, 8 + i * 5, 0xD08A4A);
  return build(v, { jit: .08, h: .75 * .75 });
}
reg('WoodLog', woodLog);
function stump() {
  const v = new Vox(26, 12, 22), cx = 13, cz = 11;
  for (let y = 0; y < 6; y++) {
    const r = 6.4 + (y < 2 ? (2 - y) * 1.1 : 0) - (y > 4 ? .3 : 0);
    v.cyl(cx, cz, r, y, y + 1, (x, yy, z) => {
      if (yy === 5) { const d = Math.hypot(x + .5 - cx, z + .5 - cz); let c = (Math.floor(d * .9) % 2) ? 0xB8955E : 0xC9A56A; if (d > 5.4) c = 0x7A5C38; if (d < 1) c = 0x8A6A3F; return c; }
      const a = Math.atan2(z + .5 - cz, x + .5 - cx); let c = mixc(0x4F3A2A, 0x6A5340, R3(Math.floor(a * 6), yy >> 1, 0, 2));
      if (R3(x, yy, z, 3) < .1) c = 0x3A2A1E; if (yy < 2 && R3(x, 0, z, 4) < .3) c = 0x56702F; return c;
    });
  }
  for (let k = 0; k < 4; k++) { const a = k * 1.7 + .5, L = 9 + (k % 2) * 2; v.line(cx + Math.cos(a) * 5, 2, cz + Math.sin(a) * 5, cx + Math.cos(a) * L, 0, cz + Math.sin(a) * L, (i, n) => bark(i, 1, n)); }
  for (const [x, z] of [[8, 7], [17, 14]]) { v.set(x, 6, z, 0x5E8A3A); v.set(x + 1, 6, z, 0x6E9A40); }
  return build(v, { jit: .08, h: .62 });
}
reg('TreeStump', stump);

// ---------------------------------------------------------------------------------------------
// CROPS (cr_Beet = turnip/onion/garlic, cr_Carrot = parsnip/leek/pea, cr_Pumpkin = cabbage/kale/golden, mushroom)
// The game recolours by material name: DarkRed/DarkGreen, LightOrange/Green/DarkGreen2, Green/DarkGreen/Orange.
// ---------------------------------------------------------------------------------------------
const CM = (name, color, gain) => ({ name, color, gain: gain || 1.5 });
function beet(stage) {
  const R = mulberry(stage * 9 + 3), v = new Vox(14, 14, 14), cx = 7, cz = 7;
  const root = (y, x, z, br) => K(1, pack(br * 255, br * 255, br * 255));
  const lf = (x, y, z, f) => tintC(2, .6 + f * .38, hash3(x, y, z) < .3 ? 3 : 0);
  if (stage >= 1) {
    const rr = stage === 1 ? 2.2 : 3.1;
    v.blob(cx, rr * .8, cz, rr, rr * .85, rr, (x, y, z, d) => K(1, pack(...[1, 1, 1].map(() => (.78 + (y < 1 ? -.1 : (1 - d) * .15) + hash3(x, y, z) * .08) * 255))), .1, stage);
    v.set(cx, 0, cz, K(1, pack(190, 190, 190)));
  }
  const nl = stage === 0 ? 3 : stage === 1 ? 5 : 7, base = stage >= 1 ? (stage === 1 ? 3 : 5) : 1;
  for (let i = 0; i < nl; i++) {
    const a = i / nl * TAU + R(), L = stage === 0 ? 2 : stage === 1 ? 3.5 : 5.5, H = stage === 0 ? 2 : stage === 1 ? 4 : 6;
    for (let s = 0; s <= H; s++) {
      const f = s / H, rad = Math.sin(f * 1.4) * L * .7;
      v.set(cx + Math.cos(a) * rad * (s > 1 ? 1 : .3), base - 1 + s + (s > 2 ? 0 : 0), cz + Math.sin(a) * rad * (s > 1 ? 1 : .3), lf(s, i, 0, f));
      if (s >= H - 2 && stage > 0) v.set(cx + Math.cos(a + .4) * (rad + .6), base - 1 + s, cz + Math.sin(a + .4) * (rad + .6), lf(s, i, 5, f));
    }
  }
  return build(v, { jit: .06, classes: [null, CM('DarkRed', 0xD8B8DC, 1), CM('DarkGreen', 0x6FAA48, 1.55)], h: [.86, .87, 1.1][stage] });
}
reg('cr_Beet_2', () => beet(0)); reg('cr_Beet_3', () => beet(1)); reg('cr_Beet_4', () => beet(2));
function carrot(stage) {
  const R = mulberry(stage * 13 + 5), v = new Vox(14, 16, 14), cx = 7, cz = 7;
  if (stage >= 1) {
    const L = stage === 1 ? 3 : 5;
    for (let y = 0; y < L; y++) { const r = Math.max(.6, (1 - y / L) * (stage === 1 ? 1.6 : 2.1) + .3); v.cyl(cx, cz, r, 0, 1, 0); }
    for (let y = 0; y < L; y++) { const r = stage === 1 ? 1.5 : 2.2; const rr = Math.max(.5, r * (1 - y / (L + 1))); v.cyl(cx, cz, rr, L - y, L - y + 1, (x, yy, z) => K(1, pack(...[1, 1, 1].map(() => (.8 + y / L * .12 + hash3(x, yy, z) * .1) * 255)))); }
  }
  const base = stage === 0 ? 0 : stage === 1 ? 4 : 6, nl = stage === 0 ? 3 : stage === 1 ? 5 : 8;
  for (let i = 0; i < nl; i++) {
    const a = i / nl * TAU + R() * .8, H = stage === 0 ? 3 : stage === 1 ? 5 : 8;
    for (let s = 0; s < H; s++) {
      const f = s / H, rad = f * f * (stage === 0 ? 2 : 3.5);
      v.set(cx + Math.cos(a) * rad, base + s, cz + Math.sin(a) * rad, tintC(2, .62 + f * .36, stage === 2 && i % 3 === 0 ? 3 : 0));
    }
  }
  return build(v, { jit: .06, classes: [null, CM('LightOrange', 0xEE8A2C, 1), CM('Green', 0x6FAA48, 1.55)], h: [.31, .52, 1.28][stage] * .7 });
}
reg('cr_Carrot_2', () => carrot(0)); reg('cr_Carrot_3', () => carrot(1)); reg('cr_Carrot_4', () => carrot(2));
function cabbage(stage) {
  const R = mulberry(stage * 29 + 1), v = new Vox(16, 12, 16), cx = 8, cz = 8;
  const green = (dd, k) => tintC(1, .62 + (k || 0) * .08 + hash3(dd, k || 0, stage) * .12, hash3(dd, 2, stage) < .3 ? 3 : 0);
  if (stage === 0) { v.set(cx, 0, cz, green(1, 3)); v.set(cx, 1, cz, green(2, 4)); v.set(cx + 1, 0, cz, green(3, 1)); v.set(cx - 1, 0, cz + 1, green(4, 1)); v.set(cx, 0, cz - 1, green(5, 2)); }
  else if (stage === 1) {
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dz); if (d > 2.5) continue;
      const h = d < 1 ? 3 : d < 1.8 ? 2 : 1;
      for (let k = 0; k < h; k++) { const top = k === h - 1; v.set(cx + dx, k, cz + dz, d < 1.1 && top ? K(3, pack(236, 240, 220)) : green(dx * 7 + dz, k + (top ? 2 : 0))); }
    }
  } else {
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dz); if (d > 4.3) continue; if (d > 3.7 && R() < .4) continue;
      const h = d < 1.4 ? 6 : d < 2.4 ? 5 : d < 3.2 ? 3 : 2, rim = d > 3 && R() < .5 ? 1 : 0;
      for (let k = 0; k < h + rim; k++) {
        const top = k === h + rim - 1; let c;
        if (d < 2.6 && (k >= 2)) c = K(3, pack(...[1, 1, 1].map(() => (.7 + k * .05 + (d < 1.5 ? .1 : 0) + hash3(dx, k, dz) * .1) * 255)));
        else c = green(dx * 9 + dz * 3, k + (top ? 3 : 0));
        if (k === 0) c = shadec(c, .8);
        v.set(cx + dx, k, cz + dz, c);
      }
    }
  }
  return build(v, { jit: .07, classes: [null, CM('Green', 0x5FA03E, 1.5), CM('DarkGreen', 0x3E7A32, 1.5), CM('Orange', 0xB8D888, 1.15)], h: [.25, .39, .59][stage] * 1.15 });
}
reg('cr_Pumpkin_2', () => cabbage(0)); reg('cr_Pumpkin_3', () => cabbage(1)); reg('cr_Pumpkin_4', () => cabbage(2));
function mushroom() {
  const R = mulberry(41), v = new Vox(12, 10, 12);
  const one = (x, z, h, rad) => {
    for (let i = 0; i < h; i++) v.set(x, i, z, 0xE8E0C8);
    for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) { if (dx * dx + dz * dz > rad * rad + .5) continue; v.set(x + dx, h, z + dz, 0xC2352A); }
    v.set(x, h + 1, z, 0xD8402E); if (rad > 1) { v.set(x + 1, h, z, 0xF4EEE0); v.set(x - 1, h, z - 1, 0xF4EEE0); v.set(x, h + 1, z, 0xF4EEE0); }
  };
  one(6, 6, 4, 2); one(2, 3, 2, 1); one(9, 3, 2, 1);
  return build(v, { jit: .07, h: .22 });
}
reg('cr_Mushroom_2', mushroom);

// distance LOD: the same models merged 2x2x2 and unshaved, drawn beyond the near ring (about a fifth of the triangles)
['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_4','CommonTree_5','CommonTree_Autumn_1','CommonTree_Autumn_2','CommonTree_Autumn_3','CommonTree_Autumn_4','BirchTree_Autumn_1','PineTree_1','PineTree_3','PineTree_Autumn_2','Bush_1','Bush_2','BushBerries_1','Rock_3','Rock_5','Rock_Moss_4','Rock_Moss_6'].forEach(n => {
  const f = VOXGEN[n]; if (!f) return;
  VOX.reg(n + '_lo', () => { window.__lod = 1; try { return f() } finally { window.__lod = 0 } });
});
// the close-up trees: finer cubes, a bending trunk and a ragged crown
['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_4','CommonTree_5','CommonTree_Autumn_1','CommonTree_Autumn_2','CommonTree_Autumn_3','CommonTree_Autumn_4'].forEach(n => {
  const f = VOXGEN[n]; if (!f) return;
  VOX.reg(n + '_hi', () => { window.__hi = 1; try { return f() } finally { window.__hi = 0 } });
});
VOXP.R3 = R3; VOXP.chA = chA; VOXP.tintC = tintC; VOXP.LEAF = LEAF; VOXP.leafV = leafV; VOXP.bark = bark; VOXP.reg = reg; VOXP.CM = CM; VOXP.meshC = meshC;
})();
