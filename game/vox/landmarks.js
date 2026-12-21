// Ruins for the far country: a broken abbey, a watchtower and a half-fallen arch bridge. 1 voxel = 0.2 m before refining.
(function () {
  'use strict';
  const MK = (window.VOXP = window.VOXP || {}).make = (window.VOXP.make || {});
  const ST = [0x9A9488, 0xA8A194, 0x8C867B, 0xB3AB9B, 0x7F796F], MOSS = [0x6F8A3C, 0x5E7436, 0x7C9444], PINK = [0xE86C9A, 0xF08AB0, 0xD9567F, 0xF2E3A5];
  const stone = (x, y, z) => { let c = ST[Math.floor(hash3(x, y, z) * ST.length) % ST.length]; if (hash3(x + 5, y, z + 9) < .1) c = mixc(c, 0x6F8A3C, .35); return c; };
  const wall = (v, x0, z0, x1, z1, h, breakAmt, seed, win) => { // wall along x (z0..z1 thick) or z; windows cut as pointed arches
    const alongX = (x1 - x0) >= (z1 - z0);
    const L = alongX ? x1 - x0 : z1 - z0;
    for (let i = 0; i < L; i++) {
      const n = fbm(i * .17 + seed, seed * 3.1, 7), edge = Math.min(i, L - 1 - i) / L;
      const top = Math.max(2, Math.round(h - breakAmt * (1.2 - n * 1.5) * (1 - edge * 1.2) * h * .6));
      for (let y = 0; y < top; y++) {
        let cut = false;
        if (win) for (const wc of win) { const dx = i - wc, hw = 2.5; if (Math.abs(dx) <= hw && y >= 8) { const arch = 8 + 10 + Math.sqrt(Math.max(0, hw * hw * 2.2 - dx * dx * 2.2)) - 3; if (y < arch) cut = true; } }
        if (cut) continue;
        for (let t = 0; t < (alongX ? z1 - z0 : x1 - x0); t++) v.set(alongX ? x0 + i : x0 + t, y, alongX ? z0 + t : z0 + i, stone(alongX ? x0 + i : x0 + t, y, alongX ? z0 + t : z0 + i));
      }
    }
  };
  const dress = (v, seed) => { // moss on tops, vines down faces
    const W = v.w, H = v.h, D = v.d;
    for (let y = 1; y < H - 1; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      if (!v.get(x, y, z)) continue;
      if (!v.get(x, y + 1, z) && hash3(x, y, z + seed) < .38) v.set(x, y, z, MOSS[Math.floor(hash3(z, y, x) * 3)]);
      if (y > 6 && hash3(x + 3, y, z + seed) < .018) { const len = 3 + Math.floor(hash3(x, z, y) * 7); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!v.get(x + dx, y, z + dz)) { for (let k = 0; k < len; k++) if (!v.get(x + dx, y - k, z + dz)) v.set(x + dx, y - k, z + dz, MOSS[(k + x) % 3]); break; } }
    }
  };
  const bush = (v, cx, cz, r) => { for (let y = 0; y < r; y++) for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) if (x * x + z * z + y * y * 2 < r * r && !v.get(cx + x, y + 1, cz + z)) v.set(cx + x, y + 1, cz + z, hash3(x + cx, y, z + cz) < .3 ? PINK[Math.floor(hash3(z, x, y) * 4)] : MOSS[Math.floor(hash3(x, z, y) * 3)]); };

  MK.abbey = function () {
    const W = 76, D = 60, H = 46, v = new Vox(W, H, D);
    // flagstone floor with missing tiles
    for (let z = 6; z < 54; z++) for (let x = 12; x < 62; x++) if (hash3(x >> 1, 0, z >> 1) > .12) v.set(x, 0, z, ((x >> 2) + (z >> 2)) & 1 ? 0x8C867B : 0x9A9488);
    wall(v, 12, 6, 62, 8, 30, .9, 1, [20, 32, 44, 56]);            // north wall
    wall(v, 12, 52, 62, 54, 24, 1.4, 2, [26, 44]);                 // south wall, more broken
    wall(v, 12, 6, 14, 54, 38, 1.0, 3, null);                      // west gable
    // rose window in the gable
    for (let z = 24; z < 36; z++) for (let y = 18; y < 32; y++) if ((z - 30) ** 2 + (y - 25) ** 2 < 30) v.clear(12, y, z), v.clear(13, y, z);
    for (let z = 6; z < 54; z += 1) for (let k = 0; k < 2; k++) if (z > 36) { const a = Math.atan2(0, 1); }
    // apse: a low curved wall at the east end
    for (let a = -1.45; a < 1.45; a += .02) { const z = Math.round(30 + Math.sin(a) * 22), x = Math.round(62 + Math.cos(a) * 9), hh = Math.round(18 - Math.abs(a) * 7 - 7 * fbm(a * 3, 4, 2)); for (let y = 0; y < hh; y++) { v.set(x, y, z, stone(x, y, z)); v.set(x - 1, y, z, stone(x - 1, y, z)); } }
    // tower stump at the north-west corner
    for (let y = 0; y < 42; y++) for (let z = 0; z < 12; z++) for (let x = 2; x < 14; x++) { const edge = x < 4 || x > 11 || z < 2 || z > 9; if (!edge && y > 1) continue; const lim = 42 - 12 * fbm(x * .4, z * .4, 6); if (y < lim) v.set(x, y, z, stone(x, y, z)); }
    for (let y = 14; y < 22; y++) v.clear(7, y, 0), v.clear(8, y, 0), v.clear(7, y, 1), v.clear(8, y, 1);   // arrow slit
    // pillars: two rows, snapped at different heights
    for (const pz of [20, 40]) for (const px of [22, 32, 42, 52]) { const hh = 6 + Math.floor(hash3(px, pz, 1) * 22); for (let y = 0; y < hh; y++) for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) if (Math.abs(x) + Math.abs(z) < 3) v.set(px + x, y + 1, pz + z, stone(px + x, y, pz + z)); }
    // fallen blocks
    for (let i = 0; i < 26; i++) { const bx = 16 + Math.floor(hash3(i, 1, 2) * 44), bz = 10 + Math.floor(hash3(i, 3, 4) * 40), s = 1 + Math.floor(hash3(i, 5, 6) * 3); for (let y = 0; y < s; y++) for (let z = 0; z < s + 1; z++) for (let x = 0; x < s + 1; x++) v.set(bx + x, 1 + y, bz + z, stone(bx + x, y, bz + z)); }
    // courtyard fountain outside the east apse
    { const cx = 70, cz = 30; for (let y = 0; y < 4; y++) for (let z = -6; z <= 6; z++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, z); if (d < 6.2 && (d > 4.6 || y < 1)) v.set(cx + x, y, cz + z, stone(cx + x, y, cz + z)); else if (d <= 4.6 && y === 2) v.set(cx + x, y, cz + z, EM | 0x5FB4B0); }
      for (let y = 4; y < 10; y++) for (let z = -1; z <= 0; z++) for (let x = -1; x <= 0; x++) v.set(cx + x, y, cz + z, stone(cx + x, y, cz + z)); }
    dress(v, 11);
    bush(v, 66, 12, 4); bush(v, 70, 48, 5); bush(v, 20, 56, 3); bush(v, 8, 30, 4); bush(v, 60, 4, 3);
    const g = VOXP.build(v, { jit: .08, vs: .2, fine: 1 }); g.userData.size = { w: W * .2, d: D * .2 }; g.userData.walls = [
      [12, 6, 62, 8], [12, 52, 62, 54], [12, 6, 14, 54], [2, 0, 14, 12]].map(a => a.map(n => n * .2));
    g.userData.vox = { w: W, d: D }; return g;
  };

  MK.tower = function () {
    const W = 28, D = 28, H = 56, v = new Vox(W, H, D), c = 14;
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const r = Math.hypot(x + .5 - c, z + .5 - c), lim = 54 - 22 * fbm(Math.atan2(z - c, x - c) * 1.3 + 4, y * .02, 8);
      if (y === 0 && r < 11) v.set(x, y, z, stone(x, y, z));
      if (r < 11 && r > 8 && y < lim) { const door = y < 11 && z < c - 5 && Math.abs(x - c) < 3 + (y > 7 ? -(y - 7) * .5 : 0); const slit = (y > 20 && y < 27 || y > 34 && y < 41) && Math.abs(x - c) < 1 && z > c + 5; if (!door && !slit) v.set(x, y, z, stone(x, y, z)); }
    }
    for (const fy of [18, 32]) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (Math.hypot(x + .5 - c, z + .5 - c) < 9 && hash3(x, fy, z) > .35) v.set(x, fy, z, 0x6C573C);
    dress(v, 3); bush(v, 6, 20, 3); bush(v, 22, 8, 3);
    const g = VOXP.build(v, { jit: .08, vs: .22, fine: 1 }); g.userData.r = 11 * .22; return g;
  };

  MK.archRuin = function (L) { // L in metres across the river; two arch stumps that do not meet
    const vs = .2, N = Math.round(L / vs), W = N, D = 18, H = 30, v = new Vox(W, H, D);
    const span = 22, deckY = 12;
    for (let x = 0; x < W; x++) {
      const f = Math.min(x, W - 1 - x), reach = Math.round(W * .36 - 3 * fbm(x * .1, 2, 3));
      if (f > reach) { if (f === reach + 1 || hash3(x, 1, 1) < .08) for (let y = 0; y < 3; y++) for (let z = 3; z < 15; z++) v.set(x, y, z, stone(x, y, z)); continue; }
      const piers = f < 10, base = piers ? 0 : Math.round(deckY - 3 * Math.sin((f - 10) / Math.max(1, reach - 10) * 3.14 * .5) - 0);
      for (let z = 3; z < 15; z++) {
        for (let y = piers ? 0 : deckY - 3 - Math.round(4 * Math.cos(((x % span) / span - .5) * 3.14)); y < deckY + (hash3(x, z, 9) < .15 ? 0 : 1); y++) v.set(x, y, z, stone(x, y, z));
        if ((z === 3 || z === 14) && f < reach - 2) for (let y = deckY + 1; y < deckY + 4 - Math.floor(fbm(x * .3, z, 1) * 3); y++) v.set(x, y, z, stone(x, y, z));
      }
    }
    dress(v, 5);
    return VOXP.build(v, { jit: .08, vs, fine: 1, ox: W / 2, oz: D / 2 });
  };
})();
