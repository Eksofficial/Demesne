'use strict';
// Voxel landmarks (direct builders in VOXP.make.* plus vx_* registrations). Needs props.js, props_build.js, props2.js.
(function () {
const P = window.VOXP, H = P.h, build = P.build, R3 = P.R3, chA = P.chA, reg = P.reg, K = P.K;
P.make = P.make || {};
const thick = H.thick, STONE = H.STONE, OAKL = H.OAKL, WOODW = H.WOODW, STRAW = H.STRAW;
const plank = (x, y, z, k) => { let c = chA(WOODW, x, y >> 1, z, k || 1); if (R3(x, y, z, 5) < .08) c = shadec(c, .72); return c; };

// ---- mill: stone ground floor, plaster + oak upper floor, gable roof (separate class 'RoofTiles' so the game can hide it) ----
function millHouse() {
  const W = 40, D = 46, v = new Vox(W, 62, D), x0 = 3, x1 = 37, z0 = 4, z1 = 42, zc = 23;
  const roofCls = 1;
  v.box(x0, 0, z0, x1, 30, z1, (x, y, z) => { const u = (x < x0 + 1 || x >= x1 - 1) ? z : x; return H.stoneCol(u, y, 3, 6, 7, 0x4F4B52); });
  v.box(x0 - 1, 0, z0 - 1, x1 + 1, 2, z1 + 1, (x, y, z) => shadec(chA(STONE, x >> 2, y, z >> 2, 3), .9));
  v.box(x0, 30, z0, x1, 46, z1, (x, y, z) => mixc(0xE0D4B8, 0xBFB08E, R3(x, y, z, 1) * .5));
  const T = (a, b, c, d, e, f) => v.box(a, b, c, d, e, f, H.oak || ((x, y, z) => chA([0x4A3626, 0x523C2A, 0x433022], x, y, z, 2)));
  T(x0, 30, z0, x1, 32, z1); T(x0, 44, z0, x1, 46, z1);
  for (const x of [x0, x0 + 12, x0 + 22, x1 - 2]) { T(x, 32, z1 - 1, x + 2, 44, z1); T(x, 32, z0, x + 2, 44, z0 + 1); }
  for (const z of [z0, z0 + 14, z0 + 28, z1 - 2]) { T(x0, 32, z, x0 + 1, 44, z + 2); T(x1 - 1, 32, z, x1, 44, z + 2); }
  // front door (+z), arched
  v.box(16, 2, z1 - 1, 24, 20, z1, 0); for (let y = 2; y < 20; y++) for (let x = 16; x < 24; x++) v.set(x, y, z1 - 1, plank(x, y, 0, 3));
  v.box(15, 2, z1 - 1, 16, 21, z1 + 1, 0x4A3626); v.box(24, 2, z1 - 1, 25, 21, z1 + 1, 0x4A3626); v.box(15, 20, z1 - 1, 25, 22, z1 + 1, 0x4A3626);
  // windows, loading hatch
  for (const x of [8, 28]) { v.box(x, 36, z1 - 1, x + 4, 41, z1, 0xFFC66B | EM); v.box(x - 1, 35, z1 - 1, x + 5, 36, z1 + 1, 0x4A3626); }
  v.box(18, 36, z1 - 1, 22, 42, z1, 0x3A2A1C); v.box(17, 42, z1 - 1, 23, 43, z1 + 3, 0x4A3626); // hatch + hoist beam
  // axle opening on the river side (+x)
  v.box(x1 - 1, 8, 16, x1, 14, 22, 0x2A2A30);
  // gables up to ridge (plaster), oak rafters
  for (const xf of [x0, x1 - 1]) for (let z = z0; z < z1; z++) { const top = Math.floor(46 + 16 - Math.abs(z + .5 - zc) * .72); for (let y = 46; y < top; y++) v.set(xf, y, z, y === top - 1 ? 0x4A3626 : mixc(0xE0D4B8, 0xBFB08E, R3(xf, y, z)));}
  v.box(x0, 46, z0, x1, 47, z1, 0x4A3626);
  // roof layer (class 1)
  for (let z = z0 - 2; z < z1 + 2; z++) {
    const dz = Math.abs(z + .5 - zc), h = 64 - dz * .74;
    for (let x = x0 - 2; x < x1 + 2; x++) for (let y = Math.max(46, Math.floor(h - 2.5)); y <= Math.floor(h); y++) {
      const course = Math.floor(dz / 2.2); let c = mixc(0x8A6A44, 0xA98A58, R3(x, course, z < zc ? 1 : 2));
      if ((Math.floor(dz) % 2) === 0) c = shadec(c, .85); if (R3(x, y, z) < .06) c = shadec(c, .8);
      v.set(x, y, z, K(roofCls, c));
    }
  }
  return build(v, { jit: .08, classes: [null, { name: 'RoofTiles' }], vs: .1, ox: 20, oz: 23 });
}
P.make.millHouse = millHouse;

// water wheel, axis along x, pivot at the hub. radius 1.25, width ~.44 (+axle)
function millWheel() {
  const N = 50, v = new Vox(14, N, N), c = N / 2, hub = 7;
  for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const dy = y + .5 - c, dz = z + .5 - c, d = Math.hypot(dy, dz);
    for (const x of [2, 3, 10, 11]) { if (d > 22 && d <= 25) v.set(x, y, z, mixc(0x7A5638, 0x93704A, R3(x, y, z))); }
    if (d <= 3) for (let x = 0; x < 14; x++) v.set(x, y, z, 0x4A3224);
    const a = Math.atan2(dy, dz), sp = (a / (Math.PI / 6) + 12) % 1;
    if (d > 22 && d <= 25 && sp < .2) for (let x = 4; x < 10; x++) v.set(x, y, z, mixc(0x5A3E2A, 0x7A5638, R3(x, y, z, 2)));
    const sa = Math.abs(((a / (Math.PI / 3)) % 1 + 1) % 1 - .5);
    if (d > 3 && d <= 22 && sa > .46) for (const x of [4, 9]) v.set(x, y, z, 0x5A3E2A);
  }
  return build(v, { jit: .08, vs: .05, ox: 7, oy: c, oz: c });
}
P.make.millWheel = millWheel;
function millGear() {
  const N = 20, v = new Vox(6, N, N), c = N / 2;
  for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) { const dy = y + .5 - c, dz = z + .5 - c, d = Math.hypot(dy, dz), a = Math.atan2(dy, dz); const tooth = Math.sin(a * 8) > 0 ? 9.6 : 8.2;
    if (d <= tooth && d > 1.5) for (let x = 1; x < 5; x++) v.set(x, y, z, d < 4 ? 0xC9894A : mixc(0x7A5638, 0xB8743E, R3(x, y, z))); if (d <= 1.5) for (let x = 0; x < 6; x++) v.set(x, y, z, 0x3A2A1C); }
  return build(v, { jit: .08, vs: .05, ox: 3, oy: c, oz: c });
}
P.make.millGear = millGear;
function millFoot() { const v = new Vox(9, 6, 24); v.box(0, 0, 0, 9, 6, 24, (x, y, z) => shadec(chA(STONE, x >> 2, y, z >> 2, 5), .85 + R3(x, y, z) * .2)); return build(v, { jit: .08, vs: .1 }); }
P.make.millFoot = millFoot;
function planksPile() {
  const v = new Vox(40, 6, 30);
  [[8, 12, 0], [26, 6, 10], [8, 22, 20]].forEach(([x, z, r], i) => { for (let a = 0; a < 14; a++) for (let b = 0; b < 4; b++) { const px = Math.round(x + (a - 7) * Math.cos(r * .15) - b * Math.sin(r * .15)), pz = Math.round(z + (a - 7) * Math.sin(r * .15) + b * Math.cos(r * .15)); v.set(px, i % 2, pz, plank(px, 0, pz, i)); } });
  return build(v, { jit: .08, vs: .1 });
}
P.make.millBroken = planksPile;

// ---- scarecrow, notice board, woodpile logs ----
reg('vx_Scarecrow', () => P.M.scarecrow());
reg('vx_Signpost', () => P.M.signpost());
function board() {
  const v = new Vox(44, 44, 10), cx = 22;
  for (const x of [5, 37]) v.box(x, 0, 4, x + 3, 40, 7, (a, y, z) => shadec(chA(OAKL, a, y >> 1, z, 3), y < 3 ? .8 : 1));
  v.box(4, 14, 3, 40, 36, 5, (x, y, z) => plank(x, y, z, 2));
  for (let y = 14; y < 36; y += 7) v.box(4, y, 3, 40, y + 1, 5, 0x3A2A1C);
  for (let i = 0; i < 6; i++) { const y = 36 + i; v.box(1, y, 1 + Math.floor(i * .3), 43, y + 1, 6 + Math.floor(i * .3) , (x, yy, z) => mixc(0x7A5A3A, 0x93704A, R3(x, yy, z, 4))); }
  for (const [x, y, w, h] of [[8, 28, 7, 6], [18, 24, 6, 8], [28, 27, 7, 6], [13, 17, 6, 5], [24, 16, 7, 5]]) v.box(x, y, 2, x + w, y + h, 3, (a, yy, z) => (yy === y + h - 2 && (a - x) % 2 === 0) ? 0xB8A888 : 0xF0E6CC);
  return build(v, { jit: .08, vs: .05 });
}
reg('vx_Board', board);
function logPiece() {
  const v = new Vox(24, 8, 8);
  for (let x = 0; x < 24; x++) for (let y = 0; y < 8; y++) for (let z = 0; z < 8; z++) { const d = Math.hypot(y + .5 - 4, z + .5 - 4); if (d > 3.9) continue;
    v.set(x, y, z, (x === 0 || x === 23) ? (Math.floor(d * 1.5) % 2 ? 0xC9A672 : 0xB08B55) : P.bark(x, y, z, 0x6A5442)); }
  return build(v, { jit: .08, vs: .04 });
}
reg('vx_Log', logPiece);
function pallet() { const v = new Vox(22, 2, 48); for (let z = 0; z < 48; z += 6) v.box(0, 0, z, 22, 1, z + 5, (x, y, zz) => plank(x, y, zz, 3)); for (const x of [1, 10, 19]) v.box(x, 1, 0, x + 2, 2, 48, 0x5E4B34); return build(v, { jit: .08, vs: .05 }); }
reg('vx_Pallet', pallet);

// ---- bridge: L metres long along x, deck top at y=.36, 1.6 wide in z. fixed=false -> planks missing mid-span, no rails ----
function bridge(L, fixed) {
  const n = Math.round(L * 10), v = new Vox(n + 4, 26, 20), G = 15, x0 = 2, zc = 10;
  const mid = (n + 4) / 2, W = (x, y, z, s) => { let c = chA([0x7C6A50, 0x6E5E46, 0x86745A, 0x5E4F3A], x >> 1, y, z >> 1, s); if (R3(x, y, z, s + 3) < .07) c = shadec(c, .7); return c; };
  for (const z of [3, 9, 15]) v.box(x0, G - 3, z, x0 + n, G - 1, z + 2, (x, y, zz) => shadec(W(x, y, zz, 1), .8));
  for (let p = 0; p * 4 + 3 <= n; p++) { const xs = x0 + p * 4, inMid = Math.abs(xs + 1.5 - mid) < 14;
    if (!fixed && inMid && p % 3) continue;
    const dy = (!fixed && inMid) ? -1 - (p % 2) : 0;
    for (let x = xs; x < xs + 3; x++) for (let z = 2; z < 18; z++) v.set(x, G + dy, z, shadec(W(x, G, z, 5), .85)), v.set(x, G + 1 + dy, z, W(x, G + 1, z, 6)); }
  const posts = fixed ? [3, 14, 24, 35, 46, 57, 66] : [3, 14, 57, 66];
  for (const px of posts) if (px < n) for (const z of [1, 17]) v.box(x0 + px, 2, z, x0 + px + 2, G + 8, z + 2, (x, y, zz) => chA(OAKL, x, y >> 1, zz, 2));
  if (fixed) for (const z of [1, 17]) for (const y of [G + 4, G + 7]) v.box(x0, y, z, x0 + n, y + 1, z + 2, (x, yy, zz) => W(x, yy, zz, 7));
  else for (const z of [1, 17]) { v.box(x0, G + 7, z, x0 + 14, G + 8, z + 2, (x, yy, zz) => W(x, yy, zz, 7)); v.box(x0 + n - 14, G + 7, z, x0 + n, G + 8, z + 2, (x, yy, zz) => W(x, yy, zz, 7)); }
  return build(v, { jit: .08, vs: .1, ox: (n + 4) / 2, oy: G - 1.6, oz: zc });
}
P.make.bridge = bridge;
reg('vx_RuinWall', () => { const v = new Vox(30, 20, 6); for (let x = 0; x < 30; x++) { const h = 8 + Math.floor(R3(x >> 1, 0, 3) * 10); for (let y = 0; y < h; y++) for (let z = 0; z < 6; z++) v.set(x, y, z, H.stoneCol(x, y, 3, 6, 4, 0x4F4B52)); } return build(v, { jit: .08, vs: .06 }); });
})();
