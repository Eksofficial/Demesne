// Phase 4 + 5: set dressing (rocks, flower drifts, reeds, logs, dirt trails) and landmarks (ruined abbey, watchtower, broken arch bridge).
DEMESNE_MODS.push(function dress() {
  const rr = mulberry(20241), RN = (a, b) => a + (b - a) * rr(), pk = a => a[Math.floor(rr() * a.length) % a.length];
  const bounds = { x0: -50, x1: 58, z0: -55, z1: 30 };
  const LM = window.__landmarks = {};
  // ---- clearing: drop instanced plants and tree collision inside a rectangle / along a trail
  function clearRect(x0, z0, x1, z1) {
    for (const px of INSTS) { let ch = false; for (let i = 0; i < px.mats.length / 16; i++) { const x = px.mats[i * 16 + 12], z = px.mats[i * 16 + 14]; if (x > x0 && x < x1 && z > z0 && z < z1 && px.mats[i * 16 + 15] === 1) { px.mats.fill(0, i * 16, i * 16 + 16); px.mats[i * 16 + 15] = 1; ch = true } } if (ch) fillInst(px) }
    for (const s of solids) if (s.x > x0 && s.x < x1 && s.z > z0 && s.z < z1 && !s.box) s.gone = true;
    for (const t of choppable) if (t.x > x0 && t.x < x1 && t.z > z0 && t.z < z1 && t.wild && t.alive) { t.alive = false; t.gone = true; t.hp = 0; if (t.inst && t.inst.a) { /* wild tree instance stays; collision removed */ } }
  }
  const okSpot = (x, z, r) => !blockedTree(x, z) && POIT.every(t => (x - t[0]) ** 2 + (z - t[1]) ** 2 > (r + t[2]) ** 2) && mtnH(x, z) < .3 && Math.abs(x - riverX(z)) > RW + 6;
  function site(wd, dd, minD, maxD, wantHigh) {
    let best = null; const why = { d: 0, ok: 0, bad: 0, lo: 0 };
    for (let k = 0; k < 6000; k++) {
      const x = RN(bounds.x0, bounds.x1), z = RN(bounds.z0, bounds.z1), d = Math.hypot(x, z); if (d < minD || d > maxD) { why.d++; continue }
      const rad = Math.max(wd, dd) * .6; if (Object.values(LM).some(m => Math.hypot(m.x - x, m.z - z) < 22)) continue; if (!okSpot(x, z, rad)) { why.ok++; continue }
      let lo = 1e9, hi = -1e9, bad = false;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const px = x + a * wd / 4, pz = z + b * dd / 4; if (blockedTree(px, pz) || mtnH(px, pz) > .5 || Math.abs(px - riverX(pz)) < RW + 3) { bad = true; break } const h = hgt(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h) } if (bad) { why.bad++; continue } if (lo < -.1) { why.lo++; continue }
      const sc = (hi - lo) - (wantHigh ? .1 * hi : 0); if (!best || sc < best.sc) best = { x, z, lo, hi, sc };
    }
    if (!best) console.log('site fail', JSON.stringify(why)); return best;
  }
  // ---- landmarks
  function place(name, g, st, wd, dd, tag) {
    g.position.set(st.x, st.lo - .12, st.z); scene.add(g); g.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true } });
    clearRect(st.x - wd / 2 - 3, st.z - dd / 2 - 3, st.x + wd / 2 + 3, st.z + dd / 2 + 7);
    LM[name] = { x: st.x, z: st.z, g, tag };
  }
  try {
    const A = VOXP.make.abbey(), aW = 76 * .2, aD = 60 * .2, sa = site(aW, aD, 28, 70, false);
    if (sa) {
      place('abbey', A, sa, aW, aD, 'The ruined abbey');
      for (const w of A.userData.walls) solids.push({ box: [sa.x - aW / 2 + w[0], sa.x - aW / 2 + w[2], sa.z - aD / 2 + w[1], sa.z - aD / 2 + w[3]] });
      taken.push([sa.x, sa.z, 8]);
    }
    const T = VOXP.make.tower(), sT = site(6.5, 6.5, 30, 80, true);
    if (sT) { place('tower', T, sT, 6.5, 6.5, 'The old watchtower'); for (let a = 0; a < 6.28; a += .5) if (!(a > 4.2 && a < 5.2)) solids.push({ x: sT.x + Math.cos(a) * 2.5, z: sT.z + Math.sin(a) * 2.5, r: .6 }); taken.push([sT.x, sT.z, 4]); }
    // half-fallen arch bridge upstream
    const bz = -46, bx = riverX(bz), L = 2 * RW + 9, B = VOXP.make.archRuin(L);
    B.position.set(bx, Math.min(hgt(bx - RW - 2, bz), hgt(bx + RW + 2, bz)) - .55, bz); scene.add(B); B.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true } });
    clearRect(bx - L / 2, bz - 3, bx + L / 2, bz + 3); LM.bridge = { x: bx, z: bz, g: B, tag: 'A fallen bridge' };
  } catch (e) { console.log('landmarks failed', e) }

  // first visit: a line in the diary and a lore point
  setInterval(() => {
    if (!running || S.dlg || TUT.on || CINE.on) return; S.lmSeen = S.lmSeen || {};
    const p = player.position;
    for (const k in LM) { const m = LM[k]; if (!S.lmSeen[k] && Math.hypot(p.x - m.x, p.z - m.z) < 11) { S.lmSeen[k] = 1; banner(m.tag, 'Gran never mentioned this place', '#C9B58F'); try { window.__diaryNote && __diaryNote('Found ' + m.tag.toLowerCase() + ' past the farm. Moss on everything, and not a soul about.'); S.occ && (S.occ.lore = (S.occ.lore || 0) + 1) } catch (e) { } break } }
  }, 1500);

  // ---- bank rock clusters
  {
    const RKn = ['Rock_3', 'Rock_5', 'Rock_Moss_4', 'Rock_Moss_6'], RK = {};
    for (const s of [-1, 1]) for (let z = -58; z < 34; z += RN(2.4, 5.5)) {
      if (Math.abs(z + 1) < 2.6) continue;
      const cx = riverX(z) + s * (RW + RN(.1, 1.3)), n = 2 + Math.floor(rr() * 5);
      for (let i = 0; i < n; i++) {
        const big = i === 0, sc = big ? RN(1.5, 2.4) : RN(.6, 1.4), x = cx + s * RN(-.4, 1.4) + RN(-.5, .5), zz = z + RN(-1.3, 1.3);
        if (blockedTree(x, zz) && Math.abs(x - riverX(zz)) > RW + 1.4) continue;
        const nm = pk(RKn); (RK[nm] = RK[nm] || []).push([x, Math.max(hgt(x, zz), -.7) - .22 * sc, zz, sc, RN(0, 6.28), RN(.7, 1.1)]);
      }
      if (rr() < .55) { // stones breaking the water
        const xw = riverX(z) + RN(-RW + .7, RW - .7), sc = RN(.5, 1.1), nm = pk(RKn); (RK[nm] = RK[nm] || []).push([xw, -.76, z + RN(-1, 1), sc, RN(0, 6.28), RN(.8, 1.2)]);
      }
    }
    // loose stones on the meadows
    for (let k = 0; k < 90; k++) { const x = RN(-30 * WK, 30 * WK), z = RN(-30 * WK, 14 * WK); if (!okSpot(x, z, .8) || inClear(x, z)) continue; const nm = pk(RKn), sc = RN(.5, 1.3); (RK[nm] = RK[nm] || []).push([x, hgt(x, z) - .2 * sc, z, sc, RN(0, 6.28), RN(.7, 1)]); if (rr() < .6) { const nm2 = pk(RKn); RK[nm2] = RK[nm2] || []; RK[nm2].push([x + RN(-.9, .9), hgt(x, z) - .15, z + RN(-.9, .9), sc * .6, RN(0, 6.28), .9]) } }
    for (const nm in RK) instModel(nm, RK[nm], { pal: {}, jit: .12 });
  }
  // ---- flower drifts in colour groups
  const flowerIM = [];
  {
    const SETS = [['#E86C9A', '#F08AB0'], ['#F2E3A5', '#FFF4C0'], ['#B59ADB', '#9A84C8'], ['#F0A646', '#F8C060'], ['#6FB7E0', '#8FD0F0']], L = SETS.map(() => []);
    for (let d = 0; d < 50; d++) {
      const x0 = RN(-30 * WK, 30 * WK), z0 = RN(-34 * WK, 16 * WK); if (Math.abs(x0 - riverX(z0)) < RW + 2 || inClear(x0, z0) || (x0 > PX0 - 3 && x0 < PX0 + COLS + 3 && z0 > PZ0 - 3 && z0 < PZ0 + ROWS + 3) || mtnH(x0, z0) > .4) continue;
      const si = Math.floor(rr() * SETS.length), n = 10 + Math.floor(rr() * 18), rad = RN(1.2, 3.2);
      for (let i = 0; i < n; i++) { const a = RN(0, 6.28), r = rad * Math.sqrt(rr()), x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (Math.abs(x - riverX(z)) < RW + .7 || blockedTree(x, z) && !inClear(x, z)) continue; L[si].push([x, hgt(x, z) - .02, z, RN(.45, .95), RN(0, 6.28)]) }
    }
    L.forEach((l, i) => { if (l.length) flowerIM.push(...instModel('Flowers', l, { pal: { Petal: SETS[i] }, shadow: false, jit: .06 })) });
    // tall spike drifts (lupin / hollyhock look): dense blue and red-pink swathes, with a few cream ones
    const SP = [['#3C4FC8', '#4E5FD8', '#2F3FAA', '#5A6BE0'], ['#E2584E', '#F0706A', '#D04646', '#F2897A'], ['#8E6BD0', '#A583E0'], ['#F4E6B0', '#FFF4CC']], SL = SP.map(() => []);
    for (let dI = 0; dI < 34; dI++) {
      const x0 = RN(-30 * WK, 30 * WK), z0 = RN(-34 * WK, 16 * WK); if (Math.abs(x0 - riverX(z0)) < RW + 2 || inClear(x0, z0) || (x0 > PX0 - 3 && x0 < PX0 + COLS + 3 && z0 > PZ0 - 3 && z0 < PZ0 + ROWS + 3) || mtnH(x0, z0) > .4) continue;
      const si = rr() < .5 ? 0 : rr() < .6 ? 1 : rr() < .6 ? 2 : 3, n = 30 + Math.floor(rr() * 50), rad = RN(1.6, 3.4);
      for (let k = 0; k < n; k++) { const a = RN(0, 6.28), r = rad * Math.sqrt(rr()), x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (Math.abs(x - riverX(z)) < RW + .7 || blockedTree(x, z) && !inClear(x, z)) continue; SL[si].push([x, hgt(x, z) - .02, z, RN(.7, 1.3), RN(0, 6.28)]) }
    }
    SL.forEach((l, i) => { if (l.length) ['vx_Spike', 'vx_Spike2', 'vx_Spike3'].forEach((nm, j) => { const part = l.filter((_, k) => k % 3 === j); if (part.length) flowerIM.push(...instModel(nm, part, { pal: { Petal: SP[i] }, shadow: false, jit: .05 })) }) });
  }
  // ---- reeds at the water's edge
  {
    const L = [];
    for (const s of [-1, 1]) for (let z = -58; z < 34; z += RN(.7, 1.6)) { if (Math.abs(z + 1) < 2.2 || rr() < .35) continue; const x = riverX(z) + s * (RW + RN(-.35, .5)); L.push([x, Math.max(hgt(x, z), -.62) - .04, z, RN(.55, 1.05), RN(0, 6.28)]); }
    instModel('Grass', L, { pal: { Green: ['#A8A460', '#C2B070', '#8C9A52', '#B6AE68'] }, shadow: false, jit: .05 });
  }
  // ---- fallen logs near the forest edge
  {
    const L = [];
    for (let k = 0, t = 0; k < 34 && t < 4000; t++) { const x = RN(-34 * WK, 34 * WK), z = RN(-38 * WK, 16 * WK); if (blockedTree(x, z) || !free(x, z, .6) || mtnH(x, z) > .4) continue; L.push([x, hgt(x, z) - .05, z, RN(.9, 1.4), RN(0, 6.28)]); k++ }
    instModel('WoodLog', L, { pal: {}, jit: .1 });
  }
  // ---- dirt trails draped on the ground
  const trails = [];
  function trail(pts, w) {
    // smooth the polyline with Catmull-Rom, then lay a ribbon with a wobbling edge
    const P = [], N = pts.length; for (let i = 0; i < N - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(N - 1, i + 2)]; for (let t = 0; t < 1; t += .1) { const t2 = t * t, t3 = t2 * t; P.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]) } } P.push(pts[N - 1]);
    const pos = [], col = [], idx = [], cc = new THREE.Color();
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
      for (const s of [-1, 1]) { const ww = w * (.5 + .12 * vnoise(i * .7 + (s > 0 ? 40 : 0), 3)), x = P[i][0] + nx * s * ww, z = P[i][1] + nz * s * ww; pos.push(x, hgt(x, z) + .05, z); cc.set(pk(['#6A5236', '#74593B', '#5C4630'])).convertSRGBToLinear().multiplyScalar(1 - .1 * (i % 2)); col.push(cc.r, cc.g, cc.b) }
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); trails.push(m);
    for (let i = 0; i < P.length; i += 2) clearRect(P[i][0] - w * .7, P[i][1] - w * .7, P[i][0] + w * .7, P[i][1] + w * .7);
  }
  try {
    const mx = MILL.x + 2.4, mz = MILL.z + 4;
    trail([[DOOR.x, DOOR.z + 1], [FIRE.x + 1, FIRE.z + 3], [FIRE.x + 3, FIRE.z - 2], [(FIRE.x + mx) / 2 + 2, (FIRE.z + mz) / 2], [mx - 1, mz + 3], [mx, mz]], 1.5);
    trail([[FIRE.x - 1, FIRE.z - 1], [-9, 0], [POI.shrine.x + 6, POI.shrine.z - 5], [POI.shrine.x + 2, POI.shrine.z - 1]], 1.2);
    if (LM.abbey) trail([[FIRE.x + 3, FIRE.z - 2], [(FIRE.x + LM.abbey.x) / 2, (FIRE.z + LM.abbey.z) / 2], [LM.abbey.x, LM.abbey.z + 5]], 1.2);
  } catch (e) { console.log('trail failed', e) }
  // ---- seasons: flowers sleep in winter, trails pale under snow
  setInterval(() => {
    const w = seasonIdx(S.day) === 1; flowerIM.forEach(p => p.im.visible = !w);
    trails.forEach(m => m.material.color.set(w ? 0xD8D4E4 : 0xFFFFFF));
  }, 2000);
});
