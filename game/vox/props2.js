'use strict';
// Voxel props, part 2: village props registered under the glb names the game asks for, plus a few extra models
// (vx_*) that index.html asks for by name (field soil, seeds, bramble, ore chunks ...).
(function () {
const P = window.VOXP, M = P.M, build = P.build, K = P.K, R3 = P.R3, chA = P.chA, tintC = P.tintC;
const reg = P.reg;
P.make = P.make || {};
const OAKL = [0x6A5238, 0x5F4A33, 0x735A3C, 0x54402C, 0x7A6040], WOODW = [0x7A6445, 0x6C573C, 0x84704F, 0x5E4B34, 0x74603F];
const STRAW = [0xD2AC52, 0xC49A42, 0xB98E3C, 0xDDB963, 0xA98238], STONE = [0x7E7C7C, 0x6E6C76, 0x8A857D, 0x7E7886, 0x625F68, 0x918C84, 0x777379];
const IRON = [0x2A2A30, 0x34343A, 0x222228];
const thick = (v, x0, y0, z0, x1, y1, z1, t, c) => {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0))) || 1;
  for (let i = 0; i <= n; i++) { const f = i / n, x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f), z = Math.round(z0 + (z1 - z0) * f);
    for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) for (let d = 0; d < t; d++) v.set(x + a, y + b, z + d, typeof c === 'function' ? c(x + a, y + b, z + d) : c); }
};
P.thick = thick;

// --- registrations of proto models under the glb names ---
reg('mv_House_1', () => M.cottage());
reg('mv_Well', () => M.well());
reg('mv_Cart', () => M.cart());
reg('mv_Barrel', () => M.barrel());
reg('mv_Crate', () => M.crate());
reg('mv_Hay', () => M.haybale());
reg('mv_Bench_1', () => M.bench());
Object.assign(P.make, { cottage: () => M.cottage(), well: () => M.well(), cart: () => M.cart(), barrel: () => M.barrel(), crate: () => M.crate(), haybale: () => M.haybale(), bench: () => M.bench(),
  firepit: () => M.firepit(), woodpile: () => M.woodpile(), stump_axe: () => M.stump_axe(), signpost: () => M.signpost(), lamppost: () => M.lamppost(), scarecrow: () => M.scarecrow(), bridge_broken: () => M.bridge_broken(), skep: () => M.skep() });

// --- bonfire: ring of stones round charred logs; flames are separate game meshes. Flat: ~.11 high, ~.41 wide in the glb ---
function bonfire() {
  const v = new Vox(26, 8, 26), cx = 13, cz = 13;
  v.cyl(cx, cz, 11.5, 0, 1, (x, y, z) => { const d = Math.hypot(x + .5 - cx, z + .5 - cz); if (d < 7) return mixc(0x1E1A18, 0x4A443E, R3(x, y, z) * .7); return d < 10 ? mixc(0x3A2E24, 0x5A4630, R3(x, y, z, 2)) : (R3(x, y, z, 3) < .3 ? 0x6A5640 : 0); });
  const N = 11;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2 + (R3(i, 0, 0, 5) - .5) * .3, r = 8.6 + (R3(i, 1, 0, 5) - .5) * 1.2;
    const sx = cx + Math.cos(a) * r, sz = cz + Math.sin(a) * r, base = chA(STONE, i, 0, 0, 6);
    v.blob(sx, 1.8, sz, 2.5, 2.1, 2.3, (x, y, z, d) => { let c = shadec(base, .85 + R3(x, y, z, 2) * .25); if (Math.hypot(x + .5 - cx, z + .5 - cz) < r) c = mixc(c, 0x2A2624, .45); return c; }, .35, i * 7);
  }
  const charc = (x, y, z) => { const n = R3(x, y, z, 1); if (n < .08) return 0xFF7A2A | EM; if (n < .18) return 0x5A2A18; return n < .6 ? 0x1C1816 : 0x2E2620; };
  thick(v, cx - 7, 1, cz - 1, cx + 7, 2, cz + 2, 3, charc);
  thick(v, cx - 2, 3, cz - 7, cx + 3, 3, cz + 7, 3, charc);
  thick(v, cx - 5, 3, cz + 5, cx + 5, 3, cz - 5, 2, charc);
  for (const [x, y, z] of [[cx - 7, 2, cz], [cx + 7, 2, cz + 2], [cx, 4, cz - 7], [cx + 1, 4, cz + 7]]) v.set(x, y, z, 0xFF7A2A | EM);
  return build(v, { jit: .08, h: .5 });
}
reg('mv_Bonfire', bonfire);

// --- sack of seed / grain, tied at the neck ---
function sack() {
  const v = new Vox(14, 14, 12), cx = 7, cz = 6;
  v.blob(cx, 4.4, cz, 5.2, 4.6, 4.2, (x, y, z, d) => { let c = mixc(0xB59A6B, 0x8F7A4F, R3(x, y, z, 2) * .5); if ((x + y) % 3 === 0) c = shadec(c, .92); if (y < 1) c = shadec(c, .7); return c; }, .25, 3);
  v.cyl(cx, cz, 2.2, 8, 10, (x, y, z) => shadec(mixc(0xB59A6B, 0x8F7A4F, R3(x, y, z) * .5), .85));
  v.cyl(cx, cz, 1.4, 10, 11, 0x9A8458); v.set(cx - 1, 10, cz, 0xC9AE7C); v.set(cx + 1, 11, cz, 0xA58A5B);
  v.box(cx - 2, 8, cz - 3, cx + 2, 9, cz - 2, 0x6B5232); // a rope tie
  for (const [x, y] of [[4, 4], [9, 3], [6, 6]]) v.set(x, y, cz - 4, 0x6A5A3A);
  return build(v, { jit: .08, h: .11 * 4.5 });
}
reg('mv_Bags', sack);

// --- a spade: blade at the bottom (min y), wooden shaft, red grip on top.  glb is 3.87 tall: blade 43%, shaft 38%, grip 19% ---
function spade() {
  const v = new Vox(10, 40, 6), cx = 5, cz = 3;
  for (let y = 0; y < 16; y++) { // blade, tapering to a tip
    const hw = y < 3 ? 1 + y * .9 : 4, w = Math.round(hw);
    for (let x = cx - w; x < cx + w; x++) for (let z = cz - 1; z < cz + 1; z++) {
      let c = mixc(0x9A9EA4, 0xC4C8CC, R3(x, y, z) * .6); if (x === cx - w || x === cx + w - 1) c = shadec(c, .75); if (z === cz - 1) c = shadec(c, .9); v.set(x, y, z, c);
    }
  }
  for (let x = cx - 4; x < cx + 4; x++) v.set(x, 15, cz, 0x6A6E74);
  for (let y = 16; y < 32; y++) v.box(cx - 1, y, cz - 1, cx + 1, y + 1, cz + 1, (x, yy, z) => mixc(0x6A4A2C, 0x8A6A44, R3(x, yy, z, 2)));
  for (let y = 32; y < 38; y++) v.box(cx - 1, y, cz - 1, cx + 1, y + 1, cz + 1, (x, yy, z) => mixc(0xA82828, 0xC83A32, R3(x, yy, z, 3)));
  v.box(cx - 3, 36, cz - 1, cx + 3, 38, cz + 1, (x, yy, z) => mixc(0xA82828, 0xC83A32, R3(x, yy, z, 3)));
  return build(v, { jit: .06, h: 3.87, vs: undefined });
}
reg('sv_Shovel', spade);

// --- wooden fence section along z: posts at both ends, two rails.  glb: .10 x .55 x 1.15 ---
function fence(L, H) {
  const v = new Vox(3, H + 1, L), pl = (x, y, z) => { let c = chA(WOODW, x, y >> 1, z, 4); if (R3(x, y, z, 5) < .1) c = shadec(c, .72); return c; };
  for (const z of [0, L - 1]) { v.box(0, 0, z, 3, H, z + 1, (x, y, zz) => shadec(pl(x, y, zz), .92)); v.set(1, H, z, 0x5E4B34); }
  for (const y of [H - 4, H - 8]) v.box(1, y, 1, 2, y + 2, L - 1, (x, yy, z) => shadec(pl(x, yy, z), 1.04));
  for (const z of [0, L - 1]) for (const y of [H - 3, H - 7]) v.set(2, y, z, 0x2A2A30);
  return build(v, { jit: .08, h: .55 + .05 });
}
reg('fence_wood_straight', () => fence(20, 11));
reg('mv_Fence', () => { const g = fence(20, 11); return g; });

// ---------------------------------------------------------------------------------------------
// extras the game asks for by name (assets.js adds every VOXGEN key that is not in MODEL_LIST)
// ---------------------------------------------------------------------------------------------
// tilled soil tile (~.92 square): furrows. wet = darker
function soil(wet) {
  const v = new Vox(14, 3, 14);
  const dry = [0x7C6446, 0x86694A, 0x705A3E, 0x8E7352], wetc = [0x4A3A2E, 0x54423A, 0x3E3026, 0x5A4638];
  const C = wet ? wetc : dry;
  v.box(0, 0, 0, 14, 2, 14, (x, y, z) => shadec(chA(C, x, y, z, 1), (z % 4 < 2 ? 1 : .8) * (.92 + R3(x, y, z, 2) * .16)));
  for (let z = 0; z < 14; z++) for (let x = 0; x < 14; x++) if (z % 4 < 2 && R3(x, 2, z, 5) < .55 && x > 0 && x < 13 && z > 0 && z < 13) v.set(x, 2, z, shadec(chA(C, x, 2, z, 3), 1.08));
  return build(v, { jit: .07, ao: true, vs: .92 / 14 });
}
reg('vx_Soil', () => soil(false)); reg('vx_SoilWet', () => soil(true));
function seeds() {
  const v = new Vox(14, 2, 14); [[3, 4], [8, 3], [6, 9], [10, 8], [4, 11]].forEach(([x, z], i) => { v.set(x, 0, z, 0xEFE0B2); v.set(x + 1, 0, z, 0xD8C690); });
  return build(v, { jit: .05, vs: .92 / 14 });
}
reg('vx_Seeds', seeds);
// bramble bush (replaces the flat-coloured bush + thorn cones)
function bramble(seed) {
  const R = mulberry(seed * 73 + 19), v = new Vox(22, 14, 22), cx = 11, cz = 11, C = [0x4A3A2A, 0x5A4A30, 0x5E7A32, 0x3E5A2A, 0x56602F];
  for (let dz = -9; dz <= 9; dz++) for (let dx = -9; dx <= 9; dx++) {
    const d = Math.hypot(dx, dz); if (d > 8.6 || R() < .22 + d * .03) continue;
    const h = 2 + Math.floor(R() * (d < 5 ? 7 : 4));
    for (let k = 0; k < h; k++) if (R() < .85 || k === 0) v.set(cx + dx, k, cz + dz, mixc(chA(C, dx, k, dz, 2), 0x2A2018, k < 2 ? .25 : 0));
    if (R() < .18) v.set(cx + dx, h, cz + dz, 0x6A6A5A);
  }
  for (let i = 0; i < 9; i++) { const x = cx + Math.floor((R() - .5) * 12), z = cz + Math.floor((R() - .5) * 12), y = 2 + Math.floor(R() * 6); if (v.get(x, y, z)) { v.set(x, y + 1, z, pick(R, [0x2A1A3A, 0x3A1E44, 0x7A1E3A])); } }
  for (let i = 0; i < 14; i++) { const a = R() * 6.28; v.line(cx, 3, cz, cx + Math.cos(a) * 10, 5 + R() * 4, cz + Math.sin(a) * 10, (k, n) => (k + n) % 2 ? 0x3A2A22 : 0x4A3A2A); }
  return build(v, { jit: .08, h: 1.2 });
}
reg('vx_Bramble', () => bramble(1));
// ore chunk: a rock with glittering crystals (copper / gold)
function oreChunk(kind) {
  const R = mulberry(kind === 'gold' ? 5 : 9), v = new Vox(16, 12, 16), cx = 8, cz = 8;
  const G = [0x8A8C88, 0x7A7C78, 0x9A9B94];
  v.blob(cx, 4, cz, 6.4, 4.4, 6, (x, y, z, d) => shadec(pick(R, G), .8 + R3(x >> 1, y >> 1, z >> 1) * .3), .35, 2);
  const O = kind === 'gold' ? [0xF8D648, 0xFFE98A, 0xE0B02A] : [0xE0834A, 0xFFB27A, 0xC8622E];
  for (let i = 0; i < 8; i++) {
    const a = R() * 6.28, r = R() * 4, x = Math.round(cx + Math.cos(a) * r), z = Math.round(cz + Math.sin(a) * r), y0 = 4 + Math.round((1 - r / 5) * 2);
    for (let k = 0; k < 2 + R() * 2; k++) v.set(x, y0 + k, z, pick(R, O) | (k > 1 ? EM : 0));
  }
  return build(v, { jit: .08, h: .62 });
}
reg('vx_OreCopper', () => oreChunk('copper')); reg('vx_OreGold', () => oreChunk('gold'));
})();
