'use strict';
// Voxel landmarks part 3: mine entrance bits, old-tales stones, chest/shelf/ladder, lamp post, flat-coloured voxel geometries for effects.
(function () {
const P = window.VOXP, H = P.h, build = P.build, R3 = P.R3, chA = P.chA, reg = P.reg;
const STONE = H.STONE, OAKL = H.OAKL, WOODW = H.WOODW;
const plank = (x, y, z, k) => { let c = chA(WOODW, x, y >> 1, z, k || 1); if (R3(x, y, z, 5) < .08) c = shadec(c, .72); return c; };
const stn = (x, y, z, s) => shadec(chA(STONE, x >> 1, y >> 1, z >> 1, s || 1), .85 + R3(x, y, z, 4) * .25);

// ---- flat-coloured voxel geometries for effect meshes (materials supply the colour). Centred on the origin. ----
function geoOf(v, sx, sy, sz) {
  const parts = P.meshC(v, { ao: false, jit: 0 }), pos = [], nor = [], idx = []; let o = 0;
  for (const p of parts) { const a = p.g.attributes.position, n = p.g.attributes.normal, ix = p.g.index; for (let i = 0; i < a.count; i++) { pos.push(a.getX(i) * sx, a.getY(i) * sy, a.getZ(i) * sz); nor.push(n.getX(i), n.getY(i), n.getZ(i)); } for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + o); o += a.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}
const GEO = P.geo = {};
// flame: unit width wU (diameter), height hU, origin at its centre
GEO.flame = (wU, hU) => { const v = new Vox(5, 7, 5); for (let y = 0; y < 7; y++) { const r = y === 6 ? .4 : 2.3 * Math.pow(1 - y / 7, .8) + (y === 0 ? .2 : 0); v.cyl(2.5, 2.5, r, y, y + 1, 0xFFFFFF); } return geoOf(v, wU / 5, hU / 7, wU / 5); };
// ring in the XY plane (like TorusGeometry): outer radius r, voxel t
GEO.ring = (r, t) => { const N = 9, v = new Vox(N, N, 1); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + .5 - N / 2, y + .5 - N / 2); if (d <= N / 2 && d > N / 2 - 1.6) v.set(x, y, 0, 0xFFFFFF); } return geoOf(v, 2 * r / N, 2 * r / N, t * 2); };
// disc with axis y, unit radius, unit height (like a CylinderGeometry(1,1,1))
GEO.disc = () => { const v = new Vox(7, 2, 7); v.cyl(3.5, 3.5, 3.4, 0, 2, 0xFFFFFF); return geoOf(v, 2 / 7, .5, 2 / 7); };
// spiral engraving in the XY plane, outer radius r
GEO.spiral = (r, turns) => { const N = 15, v = new Vox(N, N, 1); for (let i = 0; i < 200; i++) { const t = i / 200, a = t * turns * Math.PI * 2, d = 1 + t * (N / 2 - 2); v.set(Math.floor(N / 2 + Math.cos(a) * d), Math.floor(N / 2 + Math.sin(a) * d), 0, 0xFFFFFF); } return geoOf(v, 2 * r / N, 2 * r / N, .04); };
// small faceted gem/crystal (replaces the icosahedron)
GEO.crystal = () => { const v = new Vox(3, 6, 3); v.box(0, 0, 0, 3, 3, 3, 0xFFFFFF); v.box(1, 3, 1, 2, 6, 2, 0xFFFFFF); return geoOf(v, 2 / 3, 2 / 6, 2 / 3); };

// ---- mine ----
reg('vx_MineFrame', () => { // 3.5 wide, 3.2 tall, ~.5 deep; opening 2.4 x 2.6
  const v = new Vox(36, 33, 8);
  for (const x of [0, 33]) v.box(x, 0, 1, x + 3, 29, 6, (a, y, z) => shadec(chA(OAKL, a, y >> 1, z, 3), y < 3 ? .8 : 1));
  v.box(0, 29, 0, 36, 33, 7, (x, y, z) => plank(x, y, z, 2));
  for (const x of [3, 30]) v.box(x, 24, 1, x + 3, 29, 6, 0x4A3626);
  for (let i = 0; i < 4; i++) { v.set(5 + i, 25 + i, 2, 0x4A3626); v.set(30 - i, 25 + i, 2, 0x4A3626); }
  return build(v, { jit: .08, vs: .1, ox: 18, oz: 4 });
});
reg('vx_Sleeper', () => { // one rail tie, .7 long (z), 1.5 wide (x), rails along z
  const v = new Vox(30, 3, 14);
  v.box(0, 0, 4, 30, 2, 9, (x, y, z) => plank(x, y, z, 6));
  for (const x of [8, 20]) v.box(x, 2, 0, x + 2, 3, 14, (a, y, z) => mixc(0x5A5A60, 0x7A7A82, R3(a, y, z)));
  return build(v, { jit: .06, vs: .05, ox: 15, oz: 7 });
});
reg('vx_TorchPost', () => { // 1.6 post with an iron cup on top
  const v = new Vox(6, 17, 6);
  v.box(2, 0, 2, 4, 14, 4, (x, y, z) => mixc(0x5A4430, 0x7A5E40, R3(x, y, z)));
  v.box(1, 14, 1, 5, 16, 5, 0x2A2A30); v.box(2, 15, 2, 4, 16, 4, 0x1A1A1E);
  return build(v, { jit: .08, vs: .1, ox: 3, oz: 3 });
});
reg('vx_Ladder', () => { // hole ring in the ground + ladder tilted up out of it. pivot at hole centre
  const v = new Vox(24, 24, 24);
  v.cyl(12, 12, 7.5, 0, 1, (x, y, z) => Math.hypot(x + .5 - 12, z + .5 - 12) < 5.8 ? 0x120C0A : stn(x, y, z, 3));
  for (const sx of [9, 14]) for (let i = 0; i < 20; i++) v.set(sx, 1 + i, Math.round(10 + i * .25), plank(sx, i, 0, 2));
  for (let i = 0; i < 5; i++) { const y = 3 + i * 3.6, z = Math.round(10 + y * .25); v.box(9, Math.floor(y), z, 15, Math.floor(y) + 1, z + 1, 0x7A5A3A); }
  return build(v, { jit: .06, vs: .075, ox: 12, oz: 12 });
});

// ---- cottage yard ----
reg('vx_Chest', () => { // 1.04 x .66 x .68
  const v = new Vox(21, 14, 14);
  v.box(0, 0, 0, 21, 10, 14, (x, y, z) => plank(x, y, z, 8));
  v.box(0, 10, 0, 21, 13, 14, (x, y, z) => shadec(plank(x, y, z, 9), 1.08));
  for (const x of [3, 17]) v.box(x, 0, 0, x + 2, 13, 14, (a, y, z) => IRONC(a, y, z));
  v.box(9, 6, 13, 12, 10, 14, 0x2A2A30); v.set(10, 7, 14 > 13 ? 13 : 13, 0xC9A84A);
  for (let x = 0; x < 21; x++) v.set(x, 13, 7, 0x4A3A28);
  return build(v, { jit: .08, vs: .05, ox: 10.5, oz: 7 });
});
const IRONC = (x, y, z) => mixc(0x2A2A30, 0x3A3A42, R3(x, y, z));
reg('vx_Shelf', () => { // 1.8 wide, 1.5 high, .38 deep; shelves at y .32/.78/1.24, sign above
  const v = new Vox(36, 36, 8);
  for (const x of [1, 33]) v.box(x, 0, 2, x + 2, 30, 5, (a, y, z) => chA(OAKL, a, y >> 1, z, 4));
  for (const y of [6, 15, 24]) v.box(1, y, 0, 35, y + 1, 8, (x, yy, z) => plank(x, yy, z, 3));
  v.box(0, 30, 0, 36, 32, 8, (x, y, z) => plank(x, y, z, 5));
  v.box(12, 32, 3, 24, 36, 4, (x, y, z) => ((x + y) % 5 === 0 ? 0xC9B58A : 0xE8D2A8));
  v.box(1, 6, 6, 35, 30, 7, 0);
  return build(v, { jit: .08, vs: .05, ox: 18, oz: 4 });
});
reg('vx_LampPost', () => { const g = P.M.lamppost(); return g; });

// ---- old tales ----
reg('vx_StandingStone', () => { // monolith .95 x 2.9 x .7 + capstone, rubble; front (+z) flat for the rune
  const v = new Vox(36, 66, 30), cx = 18, cz = 13;
  for (let y = 0; y < 58; y++) { const w = 9.5 - y * .04 + Math.sin(y * .3) * .6, d = 7 - y * .015; for (let z = 0; z < 30; z++) for (let x = 0; x < 36; x++) { if (Math.abs(x + .5 - cx - Math.sin(y * .1) * .8) < w && Math.abs(z + .5 - cz) < d) v.set(x, y, z, stn(x, y, z, 2)); } }
  v.blob(cx + 1, 59, cz, 7.5, 4.5, 5.5, (x, y, z) => stn(x, y, z, 6), .4, 3);
  for (const [a, r, s] of [[.6, 22, 7], [2.4, 24, 5], [4.1, 20, 4]]) v.blob(cx + Math.cos(a) * r * .6 + 2, 2, cz + Math.sin(a) * r * .6 * 1.3 + 2, s, s * .6, s, (x, y, z) => shadec(stn(x, y, z, 8), .8), .35, a * 9);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 36; x++) if (R3(x, y, 0, 2) < .35 && v.get(x, y, cz - 5 | 0) === 0 && Math.abs(x - cx) < 10) v.set(x, y, cz - 6, 0x56702F);
  return build(v, { jit: .08, vs: .05, ox: cx, oz: cz });
});
reg('vx_Shrine', () => { // base 1.0x.55x.8, back slab, two pillars, gabled plank roof (to 2.15), candle at (.15,.72,-.05)
  const v = new Vox(30, 56, 24), cx = 15, cz = 12;
  v.box(5, 0, 2, 25, 14, 22, (x, y, z) => stn(x, y, z, 3));
  v.box(6, 14, 2, 24, 44, 5, (x, y, z) => stn(x, y, z, 4));
  for (const x of [6, 22]) v.box(x, 14, 5, x + 3, 44, 17, (a, y, z) => stn(a, y, z, 5));
  for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const x = cx + s * (1 + Math.floor(i * .55)), y = 48 - Math.floor(i * .75) - (i === 0 ? 0 : 0); v.box(x, y - 1, 1, x + 1, y + 1, 23, (a, yy, z) => plank(a, yy, z, 6)); }
  v.box(14, 44, 1, 17, 52, 23, (x, y, z) => plank(x, y, z, 7));
  v.box(17, 14, 11, 19, 21, 13, 0xF2E8D0); // candle
  return build(v, { jit: .08, vs: .04, ox: cx, oz: cz });
});
reg('vx_BarrowFrame', () => { // mound behind, two pillars, lintel, dark doorway; front (+z) at z=0
  const v = new Vox(70, 30, 52), cx = 35, zf = 41;
  v.blob(cx, -2, zf - 18, 32, 21, 23, (x, y, z, d) => { if (y < 0) return 0; return mixc(0x7FA848, 0x5E8A38, R3(x, y, z) * .8 + (y > 14 ? .2 : 0)); }, .25, 5);
  for (const sx of [-1, 1]) v.box(cx + sx * 10.5 - 3, 0, zf - 4, cx + sx * 10.5 + 3, 24, zf + 3, (x, y, z) => stn(x, y, z, 7));
  v.box(cx - 14, 22, zf - 4, cx + 14, 28, zf + 4, (x, y, z) => stn(x, y, z, 8));
  v.box(cx - 7, 0, zf - 5, cx + 8, 20, zf - 2, 0x140E0A);
  return build(v, { jit: .08, vs: .1, ox: cx, oz: zf });
});
reg('vx_BarrowSlab', () => { // 1.5 x 2.0 x .25, pivot at its centre (y centre 0)
  const v = new Vox(30, 40, 5);
  v.box(0, 0, 0, 30, 40, 5, (x, y, z) => { let c = shadec(chA([0xC2B8A6, 0xB2A896, 0xCFC5B2], x >> 2, y >> 2, z, 9), .9 + R3(x, y, z) * .15); if (x < 2 || x > 27 || y < 2 || y > 37) c = shadec(c, .8); return c; });
  for (let y = 22; y < 26; y++) v.box(3, y, 4, 27, y + 1, 5, 0x8A8070);
  return build(v, { jit: .07, vs: .05, ox: 15, oy: 20, oz: 2.5 });
});
reg('vx_DigMound', () => {
  const v = new Vox(20, 6, 20);
  v.blob(10, 0, 10, 8.4, 2.6, 8.4, (x, y, z) => y < 0 ? 0 : mixc(0x6A5238, 0x8A6E4E, R3(x, y, z)), .3, 4);
  for (const [x, z] of [[15, 14], [4, 8], [11, 3]]) v.set(x, 2, z, 0xB0A08A);
  for (const a of [.6, 2.4]) v.line(10 + Math.cos(a) * 3, 3, 10 + Math.sin(a) * 3, 10 + Math.cos(a) * 5, 4, 10 + Math.sin(a) * 5, 0xD88A7A);
  return build(v, { jit: .08, vs: .06 });
});
})();
