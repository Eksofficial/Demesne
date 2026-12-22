// Voxel characters for Demesne: people (farmer, Wren, Ada, Bram, goblin) + the rig / clip toolkit shared by vox/chars_animals.js and vox/chars_life.js.
// Every character is ONE THREE.SkinnedMesh whose bones carry the same names as the original glb rigs (root, hips, spine, chest, upperarml ... handslotr, head, upperlegl ...)
// with every voxel part rigidly weighted to a bone, plus procedurally authored AnimationClips that use the glb clip names.
// Units: 1 voxel = VS (0.1 m). Faces +Z. The character's right hand (handslotr) is on -X.
'use strict';
(function () {
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, TAU = PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const J = (c, x, y, z, a) => shadec(c, 1 + (hash3(x, y, z) - .5) * (a === undefined ? .12 : a));
  const SKINS = [0xE3B48E, 0xD9A47C, 0xEBC29C, 0xC98F69];
  const ease = t => t * t * (3 - 2 * t), clamp01 = t => Math.max(0, Math.min(1, t));
  const seg = (u, a, b) => clamp01((u - a) / (b - a));           // 0..1 inside [a,b]
  const es = (u, a, b) => ease(seg(u, a, b));

  // character materials: own instances (skinned) so the game's nosnow()/recolour tweaks never touch the shared prop material
  const matChar = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0 }); matChar.skinning = true; matChar.name = 'vox_char';
  const matCharGlow = new THREE.MeshBasicMaterial({ vertexColors: true }); matCharGlow.skinning = true; matCharGlow.name = 'vox_char_glow';
  matCharGlow.onBeforeCompile = sh => { sh.uniforms.uWin = uWin; sh.fragmentShader = 'uniform float uWin;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=uWin;'); };
  matCharGlow.customProgramCacheKey = () => 'charglow';
  matCharGlow.clone = function () { const m = THREE.MeshBasicMaterial.prototype.clone.call(this); m.onBeforeCompile = this.onBeforeCompile; m.customProgramCacheKey = this.customProgramCacheKey; return m; };

  // Finer voxels: every voxel becomes 2x2x2 and the sub-voxels on convex edges/corners are shaved off,
  // so the body keeps its size but reads as a rounded, clay-like figure instead of stacked cubes.
  function refine(v) {
    const o = new Vox(v.w * 2, v.h * 2, v.d * 2), S = x => v.get(x[0], x[1], x[2]) !== 0;
    for (let y = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) {
      const c = v.get(x, y, z); if (!c) continue;
      const ex = [S([x + 1, y, z]), S([x - 1, y, z]), S([x, y + 1, z]), S([x, y - 1, z]), S([x, y, z + 1]), S([x, y, z - 1])];
      for (let sy = 0; sy < 2; sy++) for (let sz = 0; sz < 2; sz++) for (let sx = 0; sx < 2; sx++) {
        // an axis is "rounded" if this half faces empty space and the other side of the voxel is solid
        const rx = !ex[sx ? 0 : 1] && ex[sx ? 1 : 0], ry = !ex[2 + (sy ? 0 : 1)] && ex[2 + (sy ? 1 : 0)], rz = !ex[4 + (sz ? 0 : 1)] && ex[4 + (sz ? 1 : 0)];
        if (rx + ry + rz >= 2) continue;
        o.a[o.idx(x * 2 + sx, y * 2 + sy, z * 2 + sz)] = c;
      }
    }
    return o;
  }

  // Halfway between the usual figure and one twice as fine: the 4x rounded grid sampled at 3x, mirrored about the middle so
  // eyes and hands stay even. Used for the player only.
  function finer(v) {
    const f = refine(refine(v)), n = [f.w, f.h, f.d].map(k => Math.max(1, Math.round(k * .75))), o = new Vox(n[0], n[1], n[2]);
    const src = (x, m, k) => x < m / 2 ? Math.floor((x + .5) * k / m) : k - 1 - Math.floor((m - 1 - x + .5) * k / m);
    for (let y = 0; y < n[1]; y++) for (let z = 0; z < n[2]; z++) for (let x = 0; x < n[0]; x++) { const c = f.get(src(x, n[0], f.w), src(y, n[1], f.h), src(z, n[2], f.d)); if (c) o.a[o.idx(x, y, z)] = c; }
    return { v: o, s: [n[0] / v.w, n[1] / v.h, n[2] / v.d] };
  }

  // ---------------------------------------------------------------- rig builder
  function mkRig() {
    const R = { bones: {}, order: [], par: {}, rest: {}, parts: [], alias: {}, fine: window.VOXFINE !== false };
    R.bone = (name, parent, x, y, z) => {
      const b = new THREE.Bone(); b.name = name; b.position.set(x * VS, y * VS, z * VS);
      if (parent) R.bones[parent].add(b);
      R.bones[name] = b; R.order.push(name); R.par[name] = parent || null; R.rest[name] = [x, y, z]; return b;
    };
    // voxel grid weighted to a bone; pivot = grid coordinate that sits on the bone origin
    R.part = (bone, vox, pivot, jit) => { R.parts.push({ bone, vox, pivot, jit: jit === undefined ? .07 : jit }); };
    R.build = () => {
      const wp = {};
      for (const n of R.order) { const p = R.par[n], r = R.rest[n]; wp[n] = p ? [wp[p][0] + r[0], wp[p][1] + r[1], wp[p][2] + r[2]] : r.slice(); }
      const idx = {}; R.order.forEach((n, i) => idx[n] = i);
      const acc = { lit: { p: [], n: [], c: [], i: [], s: [] }, glow: { p: [], n: [], c: [], i: [], s: [] } };
      for (const pt of R.parts) {
        const F = R.mid ? finer(pt.vox) : null, sc = F ? F.s : R.fine ? [2, 2, 2] : [1, 1, 1], grid = F ? F.v : R.fine ? refine(pt.vox) : pt.vox;
        const g = meshVox(grid, { ox: pt.pivot[0] * sc[0], oy: pt.pivot[1] * sc[1], oz: pt.pivot[2] * sc[2], jit: R.fine ? pt.jit * .8 : pt.jit }), w = wp[pt.bone], bi = idx[pt.bone];
        if (bi === undefined) throw new Error('vox rig: no bone ' + pt.bone);
        for (const k of ['lit', 'glow']) {
          const G = g[k]; if (!G) continue; const A = acc[k], base = A.p.length / 3, P = G.attributes.position.array, N = G.attributes.normal.array, C = G.attributes.color.array, I = G.index.array;
          for (let i = 0; i < P.length; i += 3) { A.p.push((P[i] / sc[0] + w[0]) * VS, (P[i + 1] / sc[1] + w[1]) * VS, (P[i + 2] / sc[2] + w[2]) * VS); A.n.push(N[i], N[i + 1], N[i + 2]); A.c.push(C[i], C[i + 1], C[i + 2]); A.s.push(bi); }
          for (let i = 0; i < I.length; i++) A.i.push(I[i] + base);
          G.dispose();
        }
      }
      const scene = new THREE.Group(); scene.userData.vox = true;
      const root = R.bones[R.order[0]]; scene.add(root); scene.updateMatrixWorld(true);
      const bones = R.order.map(n => R.bones[n]); const skel = new THREE.Skeleton(bones);
      const mk = (A, mat, name) => {
        if (!A.i.length) return null;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(A.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(A.c, 3));
        const n = A.s.length, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = A.s[i]; sw[i * 4] = 1; }
        g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(new THREE.Uint32BufferAttribute(A.i, 1)); g.computeBoundingBox(); g.computeBoundingSphere();
        const m = new THREE.SkinnedMesh(g, mat); m.name = name; m.castShadow = name === 'Body'; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); m.bind(skel, m.matrixWorld); return m;
      };
      mk(acc.lit, matChar, 'Body'); mk(acc.glow, matCharGlow, 'Glow');
      return scene;
    };
    return R;
  }

  // clip authoring: fn(u, S, t) with u in 0..1 (loops must be periodic in u); S(name,{rx,ry,rz,px,py,pz}) sets absolute rotations / offsets from rest.
  function makeClips(R, defs, fps) {
    fps = fps || 24; const frames = [], usedP = new Set();
    for (const d of defs) {
      const N = Math.max(2, Math.round(d.dur * fps)), F = [];
      for (let i = 0; i <= N; i++) {
        const st = {}; const S = (name, o) => { const n = R.alias[name] || name; if (!R.bones[n]) return; const s = st[n] || (st[n] = { r: [0, 0, 0], p: [0, 0, 0] }); if (o.rx !== undefined) s.r[0] = o.rx; if (o.ry !== undefined) s.r[1] = o.ry; if (o.rz !== undefined) s.r[2] = o.rz; if (o.px !== undefined) s.p[0] = o.px; if (o.py !== undefined) s.p[1] = o.py; if (o.pz !== undefined) s.p[2] = o.pz; };
        d.fn(i / N, S, i / N * d.dur); F.push(st);
      }
      for (const st of F) for (const n in st) if (st[n].p.some(v => v !== 0)) usedP.add(n);
      frames.push({ d, F, N });
    }
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    return frames.map(({ d, F, N }) => {
      const times = []; for (let i = 0; i <= N; i++) times.push(i / N * d.dur);
      const tracks = [];
      for (const n of R.order) {
        const qv = []; let prev = null;
        for (let i = 0; i <= N; i++) { const s = F[i][n]; e.set(s ? s.r[0] : 0, s ? s.r[1] : 0, s ? s.r[2] : 0, 'XYZ'); q.setFromEuler(e); if (prev && prev.dot(q) < 0) { q.x = -q.x; q.y = -q.y; q.z = -q.z; q.w = -q.w; } prev = q.clone(); qv.push(q.x, q.y, q.z, q.w); }
        tracks.push(new THREE.QuaternionKeyframeTrack(n + '.quaternion', times, qv));
        if (usedP.has(n)) { const r = R.rest[n], pv = []; for (let i = 0; i <= N; i++) { const s = F[i][n]; pv.push((r[0] + (s ? s.p[0] : 0)) * VS, (r[1] + (s ? s.p[1] : 0)) * VS, (r[2] + (s ? s.p[2] : 0)) * VS); } tracks.push(new THREE.VectorKeyframeTrack(n + '.position', times, pv)); }
      }
      return new THREE.AnimationClip(d.name, d.dur, tracks);
    });
  }
  window.VOXRIG = { mkRig, makeClips, matChar, matCharGlow, J, ease, es, seg, SKINS, lerp, TAU };

  // ---------------------------------------------------------------- people
  function makePerson(o) {
    o = Object.assign({ skin: SKINS[0], tunic: 0xC8932E, hose: 0x6B4A2E, hair: 0x6B4A2B, hat: null, beard: null, robe: 0, apron: 0, belt: 0x4A3220, staff: false, age: 30, W: 6, D: 4, belly: false, shoes: 0x2B2018, rolled: false, seed: 1, eyes: 0x1E1612 }, o);
    const W = o.W, D = o.D, skin = o.skin, old = o.age > 55;
    const R = mkRig(); R.fine = o.fine !== false; R.mid = !!o.mid;
    const lx = W > 6 ? 2 : 1.5, sx = W / 2 + (o.thin ? .5 : 1), lw = o.thin ? 2 : 3, aw = o.thin ? 1 : 2;
    const sk = (x, y, z) => J(skin, x, y, z, .06);
    const hem = shadec(o.tunic, .72);
    R.bone('root', null, 0, 0, 0); R.bone('hips', 'root', 0, 5, 0); R.bone('spine', 'hips', 0, 0, 0); R.bone('chest', 'spine', 0, 3, 0);
    for (const [s, k] of [['l', 1], ['r', -1]]) {
      R.bone('upperarm' + s, 'chest', k * sx, 3, 0); R.bone('lowerarm' + s, 'upperarm' + s, 0, -3, 0); R.bone('wrist' + s, 'lowerarm' + s, 0, -3, 0); R.bone('hand' + s, 'wrist' + s, 0, -.3, 0); R.bone('handslot' + s, 'hand' + s, 0, -.4, .4);
    }
    R.bone('head', 'chest', 0, 3, 0);
    for (const [s, k] of [['l', 1], ['r', -1]]) { R.bone('upperleg' + s, 'hips', k * lx, 0, 0); R.bone('lowerleg' + s, 'upperleg' + s, 0, -2, 0); R.bone('foot' + s, 'lowerleg' + s, 0, -3, 0); R.bone('toes' + s, 'foot' + s, 0, -.5, 1.5); }
    if (o.robe) R.bone('skirt', 'hips', 0, 0, 0);
    if (o.staff) R.bone('staff', 'root', -sx, 0, 2.6);
    Object.assign(R.alias, { head: 'head', torso: 'spine', armL: 'upperarml', armR: 'upperarmr', legL: 'upperlegl', legR: 'upperlegr', body: 'hips', wristR: 'wristr', wristL: 'wristl' });

    const cut = (v, y0, y1) => { const n = new Vox(v.w, v.h, v.d); for (let y = y0; y < y1; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) { const c = v.get(x, y, z); if (c) n.a[n.idx(x, y, z)] = c; } return n; };
    const legV = (hose, hose2, side) => {
      const v = new Vox(lw, 5, 4);
      v.box(0, 1, 0, lw, 5, 3, (x, y, z) => J(y === 3 ? mixc(hose, 0xA9946A, .5) : hose, x + side * 7, y, z, .12));
      v.box(0, 0, 0, lw, 1, 4, (x, y, z) => J(o.shoes, x, y, z, .15));
      v.box(0, 1, 0, lw, 2, 3, (x, y, z) => J(shadec(o.shoes, 1.25), x, y, z, .15));
      v.set(lw >> 1, 3, 2, J(hose2 ? mixc(hose2, 0xFFFFFF, .15) : mixc(hose, 0xffffff, .2), 1, 3, 2, .1));
      return v;
    };
    for (const [sd, side, h1, h2] of [['l', 1, o.hose, o.hose2], ['r', 0, o.hose2 || o.hose, null]]) { const v = legV(h1, h2, side); R.part('upperleg' + sd, cut(v, 3, 5), [lw / 2, 5, 1.5]); R.part('lowerleg' + sd, cut(v, 0, 3), [lw / 2, 3, 1.5]); }
    if (o.robe) {
      const v = new Vox(14, 5, 12), cx = 7, cz = 6;
      for (let y = 1; y < 5; y++) for (let z = 0; z < 12; z++) for (let x = 0; x < 14; x++) {
        const rx = W / 2 + .6 + (4 - y) * .55, rz = D / 2 + .8 + (4 - y) * .4;
        if (((x + .5 - cx) / rx) ** 2 + ((z + .5 - cz) / rz) ** 2 <= 1) { let c = J(o.robe, x, y, z, .08); if (y === 1) c = J(o.robeHem || shadec(o.robe, .7), x, y, z, .15); v.set(x, y, z, c); }
      }
      R.part('skirt', v, [cx, 5, cz]);
    }

    { // torso
      const xo = 7 - W / 2, yo = 2, zo = 2, v = new Vox(14, 11, 10), fz = zo + D + (o.belly ? 1 : 0);
      const T = (tx, ty, tz, c) => v.set(xo + tx, yo + ty, zo + tz, c);
      for (let ty = 0; ty < 6; ty++) for (let tz = 0; tz < D; tz++) for (let tx = 0; tx < W; tx++) {
        let c = J(o.tunic, tx, ty, tz, .16);
        if (ty === 5) c = J(shadec(o.tunic, .85), tx, ty, tz, .1);
        if ((tx + tz * 2 + ty) % 7 === 0 && hash3(tx, ty, tz) > .5) c = shadec(c, .93);
        T(tx, ty, tz, c);
      }
      if (o.belly) for (let ty = 0; ty < 4; ty++) for (let tx = 1; tx < W - 1; tx++) T(tx, ty, D, J(o.tunic, tx, ty, D, .14));
      if (!o.robe) for (let tz = 0; tz < D; tz++) for (let tx = 0; tx < W; tx++) T(tx, -1, tz, J(hem, tx, -1, tz, .15));
      if (!o.hood) { for (const tx of [W / 2 - 1, W / 2]) { T(tx, 5, D - 1, J(skin, tx, 5, 0, .05)); } T(W / 2 - 1, 4, D - 1, J(skin, 5, 4, 0, .05)); T(W / 2, 4, D - 1, shadec(o.tunic, .9)); }
      if (o.belt !== null) {
        for (let tz = -0; tz < D; tz++) for (let tx = 0; tx < W; tx++) { const edge = tx === 0 || tx === W - 1 || tz === 0 || tz === D - 1; if (edge) T(tx, 1, tz, J(o.belt, tx, 1, tz, .1)); }
        if (o.belly) for (let tx = 1; tx < W - 1; tx++) T(tx, 1, D, J(o.belt, tx, 1, 9, .1));
        if (!o.apron) { const bz = o.belly ? D : D - 1; T(W / 2 - 1, 1, bz, 0xC9A24A); T(W / 2, 1, bz, 0xD9B45A); }
      }
      if (o.apron) {
        for (let ty = -2; ty <= 4; ty++) for (let tx = 1; tx < W - 1; tx++) { if (ty > 2 && (tx < 2 || tx > W - 3)) continue; let c = J(o.apron, tx, ty, 9, .12); if (ty === 1) c = J(shadec(o.apron, .78), tx, ty, 9, .1); T(tx, ty, fz - zo, c); }
        T(1, 5, 1, shadec(o.apron, .9)); T(W - 2, 5, 1, shadec(o.apron, .9));
        for (let ty = 3; ty < 6; ty++) { T(1, ty, D - 1 + 0, J(shadec(o.apron, .85), 1, ty, 0, .06)); T(W - 2, ty, D - 1, J(shadec(o.apron, .85), W - 2, ty, 0, .06)); }
        for (let tx = W / 2 - 2; tx <= W / 2 + 1; tx++) for (let ty = -1; ty <= 0; ty++) T(tx, ty, fz - zo + 1, J(mixc(o.apron, 0xffffff, .12), tx, ty, 3, .08));
      }
      if (o.torsoFx) o.torsoFx(v, T, { xo, yo, zo, W, D });
      R.part('spine', v, [7, 2, zo + D / 2]);
    }

    const armV = side => {
      const v = new Vox(aw, 6, 2), sleeve = o.sleeve || o.tunic;
      v.box(0, 0, 0, aw, 6, 2, (x, y, z) => {
        if (y === 0) return J(skin, x + side, y, z, .08);
        if (o.rolled) { if (y <= 2) return J(skin, x + side, y, z, .08); if (y === 3) return J(mixc(sleeve, 0xFFF0D0, .3), x, y, z, .08); }
        else if (y === 1 && o.cuff) return J(o.cuff, x, y, z, .08);
        return J(sleeve, x + side * 3, y, z, .15);
      });
      return v;
    };
    for (const [sd, side] of [['l', 1], ['r', 0]]) { const v = armV(side); R.part('upperarm' + sd, cut(v, 3, 6), [aw / 2, 6, 1]); R.part('lowerarm' + sd, cut(v, 0, 3), [aw / 2, 3, 1]); }
    if (o.armExtra) o.armExtra(R);

    { // head (grid 9x17x9, neck base at gy=6)
      const v = new Vox(9, 17, 9), yo = 6;
      const S = (x, hy, z, c) => v.set(x, hy + yo, z, c);
      for (let hy = 0; hy < 5; hy++) for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) {
        let c = J(skin, x, hy, z, .05);
        if (z === 6 && hy <= 1) c = mixc(c, 0xD9807A, .12);
        S(x, hy, z, c);
      }
      S(1, 1, 4, J(skin, 1, 1, 4, .05)); S(7, 1, 4, J(skin, 7, 1, 4, .05)); S(1, 2, 4, J(shadec(skin, .95), 1, 2, 4, .03)); S(7, 2, 4, J(shadec(skin, .95), 7, 2, 4, .03));
      const eye = old ? 0x2A2420 : o.eyes;
      S(3, 2, 6, eye); S(5, 2, 6, eye);
      S(3, 1, 6, mixc(skin, 0xE0707A, .45)); S(5, 1, 6, mixc(skin, 0xE0707A, .45));
      if (o.smallNose) S(4, 1, 6, mixc(skin, 0xC9715A, .35)); else S(4, 1, 7, mixc(skin, 0xC9715A, .22));
      if (old) S(4, 0, 7, J(mixc(skin, 0xC9715A, .22), 4, 0, 7, .02));
      S(4, 0, 6, mixc(skin, 0xA8483E, .55));
      if (o.smile !== false) { S(3, 0, 6, mixc(skin, 0xA8483E, .2)); S(5, 0, 6, mixc(skin, 0xA8483E, .2)); }
      const hairC = (x, y, z) => J(o.hair, x, y, z, .22);
      const hat = o.hat;
      if (hat !== 'coif' && hat !== 'hood' || hat === 'hood' && o.hair) {
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) S(x, 4, z, hairC(x, 4, z));
        for (let x = 2; x < 7; x++) for (let hy = 0; hy < 4; hy++) S(x, hy, 2, hairC(x, hy, 2));
        for (const x of [2, 6]) for (let z = 2; z < 5; z++) for (let hy = 2; hy < 4; hy++) S(x, hy, z, hairC(x, hy, z));
        for (let x = 2; x < 7; x++) if (hash3(x, 9, 9) < .65 && o.fringe !== false) S(x, 3, 6, hairC(x, 3, 6));
        if (!hat) { for (let z = 2; z < 6; z++) for (let x = 2; x < 7; x++) if (hash3(x, 5, z) < .45) S(x, 5, z, hairC(x, 5, z)); S(5, 5, 4, hairC(5, 5, 4)); S(4, 6, 4, hairC(4, 6, 4)); }
      }
      if (o.longHair) {   // shoulder-length hair tied back in a short tail, side locks, fringe
        const hc2 = (x, y, z) => J(o.hair, x, y, z, .2);
        for (let hy = 1; hy < 5; hy++) for (let x = 2; x < 7; x++) S(x, hy, 1, hc2(x, hy, 1));
        for (let hy = -2; hy < 2; hy++) for (let x = 3; x < 6; x++) S(x, hy, 1, hc2(x, hy, 1));
        for (let hy = -4; hy < -1; hy++) S(4, hy, 0, hc2(4, hy, 0)); S(3, -3, 0, hc2(3, -3, 0)); S(5, -3, 0, hc2(5, -3, 0));
        for (const x of [1, 7]) for (let hy = 1; hy < 4; hy++) for (let z = 2; z < 5; z++) S(x, hy, z, hc2(x, hy, z));
        for (const x of [2, 6]) for (let hy = 0; hy < 2; hy++) S(x, hy, 2, hc2(x, hy, 2));
        S(3, 5, 6, hc2(3, 5, 6)); S(4, 4, 6, hc2(4, 4, 6)); S(3, 4, 6, hc2(3, 4, 6)); S(5, 4, 6, hc2(5, 4, 6));
        for (let x = 3; x < 6; x++) S(x, 1, 0, 0xA8D890);
      }
      if (o.brows) { for (const x of [3, 5]) S(x, 3, 6, J(o.brows, x, 3, 6, .1)); if (old) { S(2, 3, 6, J(o.brows, 2, 3, 6, .1)); S(6, 3, 6, J(o.brows, 6, 3, 6, .1)); } }
      if (hat === 'straw') {
        const st = (x, y, z) => { const h = hash3(x, y, z); let c = J(0xD9B45A, x, y, z, .1); if ((x + z) % 2 === 0) c = shadec(c, .93); if (h < .08) c = shadec(c, .78); return c; };
        for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x + .5 - 4.5, z + .5 - 4.5); if (d <= 4.55) S(x, d > 3.7 ? 4 : 5, z, st(x, 5, z)); }
        for (let hy = 6; hy < 8; hy++) for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x + .5 - 4.5, z + .5 - 4.5); if (d <= (hy === 6 ? 2.7 : 2.3)) S(x, hy, z, hy === 6 ? J(0x8A3B2A, x, hy, z, .12) : st(x, hy, z)); }
        for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x + .5 - 4.5, z + .5 - 4.5); if (d <= 1.7) S(x, 8, z, st(x, 8, z)); }
        S(6, 6, 5, 0xE0B84C); S(6, 7, 5, 0xE8C458); S(7, 8, 5, 0xE8C458); S(7, 9, 5, 0xF0D070); S(6, 9, 6, 0xF0D070); S(7, 10, 5, 0xF0D070);
      } else if (hat === 'hood') {
        const hc = (x, y, z) => J(o.hood, x, y, z, .15);
        for (let z = 1; z < 8; z++) for (let x = 1; x < 8; x++) { if ((x === 1 || x === 7) && (z === 1 || z === 7)) continue; S(x, 5, z, hc(x, 5, z)); }
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) S(x, 4, z, hc(x, 4, z));
        for (let hy = -1; hy < 5; hy++) for (let z = 1; z < 8; z++) { if (z === 7 && hy < 2) continue; S(1, hy, z, hc(1, hy, z)); S(7, hy, z, hc(7, hy, z)); }
        for (let hy = -1; hy < 6; hy++) for (let x = 1; x < 8; x++) S(x, hy, 1, hc(x, hy, 1));
        for (let hy = 0; hy < 4; hy++) for (let x = 2; x < 7; x++) S(x, hy, 2, hc(x, hy, 2));
        S(3, 6, 2, hc(3, 6, 2)); S(4, 6, 2, hc(4, 6, 2)); S(5, 6, 2, hc(5, 6, 2)); S(4, 6, 1, hc(4, 6, 1)); S(4, 7, 1, hc(4, 7, 1)); S(4, 7, 0, hc(4, 7, 0)); S(4, 6, 0, hc(4, 6, 0)); S(4, 5, 0, hc(4, 5, 0));
        for (let x = 1; x < 8; x++) S(x, 5, 7, J(shadec(o.hood, 1.18), x, 5, 7, .1));
        for (let hy = 2; hy < 5; hy++) { S(1, hy, 7, J(shadec(o.hood, 1.18), 1, hy, 7, .1)); S(7, hy, 7, J(shadec(o.hood, 1.18), 7, hy, 7, .1)); }
        for (let z = 1; z < 8; z++) for (let x = 0; x < 9; x++) { if ((x < 1 || x > 7) && (z < 2 || z > 6)) continue; S(x, -2, z, hc(x, -2, z)); }
        for (let z = 2; z < 7; z++) for (const x of [0, 8]) S(x, -2, z, J(shadec(o.hood, 1.18), x, -2, z, .1));
      } else if (hat === 'coif') {
        const lc = (x, y, z) => J(0xE8DFC8, x, y, z, .06);
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) S(x, 4, z, lc(x, 4, z));
        for (let z = 1; z < 6; z++) for (let x = 2; x < 7; x++) S(x, 5, z, lc(x, 5, z));
        for (let hy = 0; hy < 5; hy++) for (let x = 2; x < 7; x++) { S(x, hy, 2, lc(x, hy, 2)); S(x, hy, 1, hy > 0 ? lc(x, hy, 1) : 0); }
        for (const x of [1, 7]) for (let hy = 1; hy < 5; hy++) for (let z = 1; z < 7; z++) { if (z === 6 && hy < 3) continue; S(x, hy, z, lc(x, hy, z)); }
        for (const x of [2, 6]) for (let hy = 2; hy < 5; hy++) for (let z = 2; z < 6; z++) S(x, hy, z, lc(x, hy, z));
        for (let x = 2; x < 7; x++) S(x, 4, 6, lc(x, 4, 6));
        S(2, 0, 5, lc(2, 0, 5)); S(6, 0, 5, lc(6, 0, 5));
        if (o.braid) for (let hy = -5; hy < 1; hy++) S(4, hy, 1, J(o.braid, 4, hy, 1, .2));
        if (o.braid) { S(4, -6, 1, 0x8A3B2A); S(3, 0, 1, J(o.braid, 3, 0, 1, .2)); }
      } else if (hat === 'cap') {
        const cc = (x, y, z) => J(o.cap, x, y, z, .12);
        for (let z = 1; z < 8; z++) for (let x = 1; x < 8; x++) { if (Math.hypot(x + .5 - 4.5, z + .5 - 4.5) <= 3.9) S(x, 4, z, cc(x, 4, z)); }
        for (let z = 1; z < 8; z++) for (let x = 1; x < 8; x++) { if (Math.hypot(x + .5 - 4.5, z + .5 - 4.5) <= 3.4) S(x, 5, z, cc(x, 5, z)); }
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) if (Math.hypot(x + .5 - 4.5, z + .5 - 4.5) <= 2.4) S(x, 6, z, cc(x, 6, z));
        S(4, 7, 4, shadec(o.cap, 1.2));
        for (let x = 2; x < 7; x++) S(x, 4, 7, J(shadec(o.cap, .8), x, 4, 7, .08));
        if (o.flourFx) o.flourFx(S);
      }
      if (o.beard) {
        const bcol = o.beardCol || o.beard, B = (x, hy, z) => S(x, hy, z, J(bcol, x, hy, z, .16));
        for (let x = 2; x < 7; x++) { B(x, 0, 6); }
        for (const x of [2, 6]) { B(x, 1, 6); B(x, 1, 5); B(x, 2, 5); B(x, 0, 5); B(x, 0, 4); }
        if (o.beardLen) {
          for (let x = 2; x < 7; x++) B(x, 0, 7 * (x > 2 && x < 6 ? 1 : 0) || 6);
          for (let x = 2; x < 7; x++) B(x, -1, 6); for (let x = 3; x < 6; x++) B(x, -1, 7);
          for (let x = 3; x < 6; x++) { B(x, -2, 7); B(x, -2, 6); } B(4, -3, 7); B(3, -3, 7); B(5, -3, 7); B(4, -4, 7); B(4, -3, 6);
        }
        for (const x of [3, 5]) B(x, 1, 7);
        if (o.beardLen) { S(4, 0, 6, mixc(skin, 0xA8483E, .55)); }
      }
      if (o.headFx) o.headFx(S, v, yo);
      R.part('head', v, [4.5, yo, 4.5]);
    }

    if (o.staff) {
      const v = new Vox(5, 22, 5);
      v.box(2, 0, 2, 3, 18, 3, (x, y, z) => J(0x6B4A2E, x, y, z, .18));
      v.set(2, 18, 2, 0x6B4A2E); v.set(2, 19, 3, 0x7A5A38); v.set(2, 19, 2, 0x6B4A2E); v.set(2, 18, 3, 0x6B4A2E); v.set(2, 17, 3, 0x7A5A38); v.set(2, 16, 3, 0x6B4A2E);
      v.set(2, 15, 3, 0xFFC060 | EM); v.set(2, 0, 2, 0x4A3220);
      R.part('staff', v, [2.5, 0, 2.5]);
    }

    // ---- clips (game clip names) ----
    // Smooth, eased cycles: knee + elbow flex, pelvis sway and counter-rotation, bob; actions have anticipation, overshoot and follow-through.
    const lean = o.lean || 0, amp = o.stride || 1, staff = !!o.staff, hasSkirt = !!o.robe;
    const pos = x => Math.max(0, x), P = x => Math.pow(pos(x), 1.3);
    const hold = (S, w) => { if (staff) { S('armR', { rx: -.45, rz: -.05 }); S('lowerarmr', { rx: -.5 }); } else S('wristr', { rx: w === undefined ? .5 : w }); };
    const baseIdle = (S, u, br) => {
      const sw = sin(TAU * u + .5);
      // feet stay planted: the weight shifts through the torso and head only, never by sliding the body or flexing the legs
      S('body', { py: br * .05 - .05, rz: sw * .006, ry: sw * .01 });
      S('legL', { rx: .05, rz: .02 }); S('lowerlegl', { rx: .1 }); S('legR', { rx: .04, rz: -.02 }); S('lowerlegr', { rx: .1 });
      S('torso', { rx: lean + br * .015, rz: -sw * .012, ry: -sw * .015 });
      S('head', { ry: sin(TAU * u + 1) * .15 + sin(TAU * 2 * u) * .05, rx: lean * .6 + sin(TAU * u * 2 + .5) * .03 - .02, rz: sw * .02, py: br * .1 });
      S('armL', { rx: sin(TAU * u + .5) * .05, rz: .07 + br * .02, py: br * .1 }); S('lowerarml', { rx: -.2 - br * .03 });
      if (!staff) { S('armR', { rx: -sin(TAU * u + 1.5) * .05, rz: -.07 - br * .02, py: br * .1 }); S('lowerarmr', { rx: -.2 - br * .03 }); }
      hold(S);
    };
    // strike skeleton: anticipation dip -> windup (elbow cocked) -> fast eased strike -> follow-through settle
    const strike = (S, u, p) => {
      const an = es(u, 0, .12) * (1 - es(u, .12, p.t1)), wu = es(u, .06, p.t1), hd = es(u, p.t1, p.t2), st = es(u, p.t2, p.t3), fo = es(u, p.t3, 1);
      const arm = lerp(lerp(lerp(0, p.up, wu), p.up - .3, hd), p.hit, st) + (p.fol - p.hit) * fo + .12 * an;
      const rz = lerp(lerp(lerp(-.07, p.rzUp, wu), p.rzUp, hd), p.rzHit, st);
      const w = lerp(lerp(lerp(.5, p.wUp, wu), p.wUp - .25, hd), p.wHit, st) + (p.wFol - p.wHit) * fo;
      S('armR', { rx: arm, rz, ry: (p.ry || 0) * (st - fo * .5) });
      S('lowerarmr', { rx: lerp(lerp(-.2, -1.25, wu), -.15, st) - .15 * fo });
      S('wristr', { rx: w });
      const lean2 = lerp(lerp(.08 * an, -.17, wu), .5, st) - .22 * fo; S('torso', { rx: lean + lean2 * (p.body || 1), ry: (p.twist || 0) * (st - wu * .8) + .08 * (wu - st) });
      S('head', { rx: lerp(0, -.12, wu) + .22 * st - .05 * fo });
      S('armL', { rx: p.l ? lerp(lerp(0, p.l[0], wu), p.l[1], st) : -.25 * wu + .3 * st, rz: .15 }); S('lowerarml', { rx: p.l ? -.9 * wu - .2 * st : -.4 });
      S('body', { py: -.7 * an - .9 * (st - fo * .6) * (p.body || 1) + .25 * wu * (1 - st), ry: -.12 * wu + .2 * st - .08 * fo });
      S('legL', { rx: -.3 * wu - .35 * st + .25 * fo, rz: .05 }); S('lowerlegl', { rx: .2 + .5 * an + .3 * st });
      S('legR', { rx: .2 * wu + .35 * st - .2 * fo, rz: -.05 }); S('lowerlegr', { rx: .15 + .45 * st });
    };
    const defs = [];
    const AD = (name, dur, fn) => defs.push({ name, dur, fn });
    AD('Idle', 2.4, (u, S) => { baseIdle(S, u, sin(TAU * u)); });
    AD('Walking_A', 1.07, (u, S) => {
      const ph = TAU * u, s = sin(ph), c = cos(ph), sw = .6 * amp;
      S('body', { py: .05 - .24 * cos(2 * ph), px: s * .28, ry: s * .14, rz: -s * .035 });
      S('legL', { rx: s * sw, rz: .02 }); S('lowerlegl', { rx: .1 + .95 * P(-c) }); S('legR', { rx: -s * sw, rz: -.02 }); S('lowerlegr', { rx: .1 + .95 * P(c) });
      S('torso', { ry: -s * .17, rx: lean + .05 + .02 * cos(2 * ph), rz: s * .03 });
      S('head', { ry: s * .03, rx: lean * .6 - .04, py: abs(c) * .1 });
      S('armL', { rx: -s * .6, rz: .06 + .03 * pos(-s) }); S('lowerarml', { rx: -(.25 + .5 * P(s)) });
      if (staff) { S('armR', { rx: -.45 + s * .06, rz: -.05 }); S('lowerarmr', { rx: -.5 }); S('staff', { pz: s * 1.1 }); }
      else { S('armR', { rx: s * .25 - .15, rz: -.1 }); S('lowerarmr', { rx: -.95 - .1 * s }); S('wristr', { rx: 2.9 }); }
      if (hasSkirt) S('skirt', { rx: .07 * c + .04, rz: s * .04 });
    });
    AD('Running_A', .5, (u, S) => {
      const ph = TAU * u, s = sin(ph), c = cos(ph), sw = .95 * amp;
      S('body', { py: .5 * (1 - cos(2 * ph)) * .8 - .15, px: s * .2, ry: s * .2, rz: -s * .04 });
      S('legL', { rx: s * sw + .1, rz: .02 }); S('lowerlegl', { rx: .25 + 1.5 * P(-c) }); S('legR', { rx: -s * sw + .1, rz: -.02 }); S('lowerlegr', { rx: .25 + 1.5 * P(c) });
      S('torso', { ry: -s * .24, rx: lean + .22, rz: s * .03 }); S('head', { ry: s * .08, rx: -.14 + lean * .6 });
      S('armL', { rx: -s * .85 - .1, rz: .1 }); S('lowerarml', { rx: -(.9 + .5 * P(s)) });
      if (staff) { S('armR', { rx: -.9 + s * .12, rz: -.08 }); S('lowerarmr', { rx: -.6 }); S('staff', { pz: s * 1.5 }); }
      else { S('armR', { rx: s * .3 - .2, rz: -.12 }); S('lowerarmr', { rx: -1.3 - .12 * s }); S('wristr', { rx: 3.0 }); }
      if (hasSkirt) S('skirt', { rx: -.18 + .14 * abs(s) });
    });
    AD('1H_Melee_Attack_Chop', 1.07, (u, S) => { baseIdle(S, 0, 0); strike(S, u, { t1: .38, t2: .55, t3: .72, up: -2.7, rzUp: -.15, rzHit: -.05, hit: -1.3, fol: -1.25, wUp: 1.7, wHit: 2.5, wFol: 2.45, twist: .1, body: .6 }); });
    AD('2H_Melee_Attack_Chop', 1.63, (u, S) => { baseIdle(S, 0, 0); strike(S, u, { t1: .42, t2: .58, t3: .74, up: -2.9, rzUp: -.1, rzHit: -.05, hit: -1.2, fol: -1.15, wUp: 1.9, wHit: 2.6, wFol: 2.5, l: [-2.4, -1.05], body: 1.4 }); S('armL', { rz: .05 }); });
    AD('1H_Melee_Attack_Slice_Diagonal', 1.0, (u, S) => { baseIdle(S, 0, 0); strike(S, u, { t1: .35, t2: .5, t3: .7, up: -2.4, rzUp: -.7, rzHit: .5, hit: -1.2, fol: -1.0, wUp: 1.5, wHit: 2.8, wFol: 2.6, twist: -.5 }); });
    AD('1H_Melee_Attack_Slice_Horizontal', 1.07, (u, S) => {
      baseIdle(S, 0, 0); const an = es(u, 0, .1) * (1 - es(u, .1, .3)), wu = es(u, .05, .36), st = es(u, .52, .7), fo = es(u, .7, 1);
      S('armR', { rz: lerp(-.07, -1.55, wu), rx: -.2 * wu, ry: lerp(lerp(0, -.9, wu), 2.0, st) - .25 * fo });
      S('lowerarmr', { rx: lerp(-.2, -.8, wu) * (1 - st) - .1 * st }); S('wristr', { rx: lerp(.5, 2.9, wu) });
      S('torso', { ry: lerp(lerp(0, -.5, wu), .5, st) - .1 * fo, rx: lean + .12 * st }); S('head', { ry: lerp(0, .3, wu) - .45 * st });
      S('armL', { rx: -.25, rz: .15 }); S('body', { py: -.5 * st - .5 * an + .1 * wu, ry: lerp(.15 * wu, -.2, st) });
      S('legL', { rx: -.2 * st }); S('lowerlegl', { rx: .15 + .4 * st }); S('legR', { rx: .3 * st }); S('lowerlegr', { rx: .15 + .3 * st });
    });
    // sword swings: a short coil, a fast cross-body cut with a lunging step, a follow-through, then back to guard. A is forehand, B is the backhand return.
    const swordCut = (u, S, back) => {
      baseIdle(S, 0, 0);
      const d = back ? -1 : 1;
      const co = es(u, 0, .14), st = es(u, .14, .34), fo = es(u, .34, .62), rc = es(u, .62, 1), k = 1 - rc;
      const sweep = lerp(lerp(0, -1.0 * d, co), 2.1 * d, st) - .3 * d * fo;                       // the arm swings round the body
      S('armR', { rz: lerp(-.07, back ? -1.0 : -1.45, co) * k + -.07 * rc, rx: (-.35 * co + .25 * st) * k, ry: sweep * k });
      S('lowerarmr', { rx: (lerp(-.2, -.9, co) * (1 - st) - .1 * st) * k - .2 * rc }); S('wristr', { rx: lerp(.5, 2.9, co) });
      S('torso', { ry: (lerp(lerp(0, -.55 * d, co), .6 * d, st) - .12 * d * fo) * k, rx: lean + (.1 * st) * k });
      S('head', { ry: (lerp(0, .3 * d, co) - .5 * d * st) * k, rx: -.04 * st });
      S('armL', { rx: -.3 * k, rz: .2 + .25 * st * k }); S('lowerarml', { rx: -.4 * k - .2 * rc });
      S('body', { py: (-.55 * co - .35 * st + .1 * fo) * k, px: .35 * st * k, ry: (lerp(.12 * co * d, -.22 * d, st)) * k });
      S('legL', { rx: (.3 * co - .65 * st + .3 * fo) * k, rz: .08 * st * k }); S('lowerlegl', { rx: .15 + (.5 * st) * k });
      S('legR', { rx: (-.35 * co + .45 * st) * k }); S('lowerlegr', { rx: .15 + (.4 * co + .2 * st) * k });
    };
    AD('Sword_Slash_A', .9, (u, S) => swordCut(u, S, false));
    AD('Sword_Slash_B', .9, (u, S) => swordCut(u, S, true));
    AD('Interact', 1.3, (u, S) => {
      baseIdle(S, u, sin(TAU * u)); const k = es(u, 0, .25) * (1 - es(u, .75, 1)), p = sin(TAU * 3 * u);
      S('armR', { rx: -.9 * k - .1 * k * p, rz: -.1 - .2 * k }); S('lowerarmr', { rx: -.2 - .7 * k + .15 * k * p }); S('armL', { rx: -.4 * k + .06 * p * k, rz: .15 }); S('lowerarml', { rx: -.2 - .5 * k });
      S('torso', { rx: lean + .12 * k, ry: -.06 * k }); S('head', { rx: lean * .6 + .12 * k + .06 * p * k, ry: sin(TAU * u) * .12 });
      if (!staff) S('wristr', { rx: .4 }); else { S('armR', { rx: -.45 - .5 * k, rz: -.05 }); S('lowerarmr', { rx: -.5 - .3 * k }); }
    });
    AD('PickUp', 1.3, (u, S) => {
      baseIdle(S, 0, 0); const dn = es(u, .02, .38), up = es(u, .52, .95), k = dn * (1 - up), hi = es(u, .6, .85) * (1 - es(u, .88, 1));
      S('torso', { rx: lean + .95 * k }); S('head', { rx: lean * .6 - .4 * k }); S('body', { py: -1.2 * k, pz: -.4 * k });
      S('legL', { rx: -1.1 * k }); S('lowerlegl', { rx: .1 + 1.4 * k }); S('legR', { rx: -1.0 * k }); S('lowerlegr', { rx: .1 + 1.3 * k });
      S('armL', { rx: -.9 * k - .6 * hi, rz: .05 }); S('armR', { rx: -.9 * k - .6 * hi, rz: -.05 }); S('lowerarml', { rx: -.3 - .9 * hi }); S('lowerarmr', { rx: -.3 - .9 * hi });
      if (hasSkirt) S('skirt', { rx: -.5 * k });
    });
    AD('Use_Item', 1.6, (u, S) => {
      baseIdle(S, 0, 0); const a = es(u, 0, .25), b = es(u, .25, .45), c = es(u, .75, 1), k = a * (1 - c), tilt = b * (1 - es(u, .7, .85));
      S('armR', { rx: -.95 * k, rz: -.1 * k }); S('lowerarmr', { rx: -.2 - .6 * k }); S('wristr', { rx: lerp(.5, .8, k) + 1.1 * tilt }); S('armL', { rx: -.4 * k, rz: .1 }); S('lowerarml', { rx: -.2 - .5 * k });
      S('torso', { rx: lean + .16 * k }); S('head', { rx: .22 * k }); S('body', { py: -.4 * k }); S('lowerlegl', { rx: .1 + .2 * k }); S('lowerlegr', { rx: .1 + .2 * k });
    });
    AD('Cheer', 1.67, (u, S) => {
      baseIdle(S, 0, 0); const ph = TAU * 3 * u, k = Math.sin(PI * u) ** .5, hop = abs(sin(ph * .5 + .6)), crouch = 1 - hop;
      S('armR', { rz: (-2.55 + sin(ph) * .22) * k - .07 * (1 - k), rx: -.1 * k }); S('armL', { rz: (2.55 - sin(ph + 1) * .22) * k + .07 * (1 - k), rx: -.1 * k });
      S('lowerarmr', { rx: -.25 - .3 * sin(ph) * k }); S('lowerarml', { rx: -.25 + .3 * sin(ph + 1) * k });
      S('body', { py: (hop * 1.1 - .5 * crouch) * k }); S('head', { rx: -.3 * k, ry: sin(ph * .5) * .15 * k }); S('torso', { rx: lean - .05 * k });
      S('legL', { rx: -.15 * k * hop, rz: .08 * k }); S('legR', { rx: -.15 * k * hop, rz: -.08 * k }); S('lowerlegl', { rx: .1 + (.2 + .9 * crouch) * k }); S('lowerlegr', { rx: .1 + (.2 + .9 * crouch) * k });
      if (hasSkirt) S('skirt', { rx: -.2 * hop * k });
    });
    const anims = makeClips(R, defs);
    return { scene: R.build(), anims, R };
  }
  window.VOXRIG.makePerson = makePerson;

  const flourSpeckle = (S, seed) => { for (let i = 0; i < 9; i++) { const x = 1 + Math.floor(hash3(i, seed, 1) * 7), z = 1 + Math.floor(hash3(i, seed, 2) * 7); S(x, 4 + (hash3(i, seed, 3) > .6 ? 1 : 0), z, 0xEDE8DC); } };

  VOX.reg('Rogue_slim', () => makePerson({ fine: true, mid: true, skin: 0xEBC9A8, tunic: 0xD8CBB0, hose: 0x4E3C2E, shoes: 0x3A2A1E, hair: 0xB8512A, longHair: true, thin: true, smallNose: true, W: 4, D: 3, rolled: true, belt: 0x5A4228, apron: 0x7A5434, age: 22, brows: 0x8A4A28, seed: 1, stride: 1.0, smile: true,
    torsoFx: (v, T, g) => { T(1, 1, g.D, 0xA88858); T(1, 0, g.D, 0xA88858); T(2, -1, g.D, 0x5E7A5A); T(2, -2, g.D, 0x5E7A5A); T(1, 3, g.D, 0x9A7048); T(0, 2, 1, 0xE9DFC8); } }));
  VOX.reg('vMage', () => makePerson({ skin: SKINS[2], tunic: 0x6E5A8A, robe: 0x6E5A8A, robeHem: 0x4F4068, hose: 0x4A4036, hat: 'hood', hood: 0x75619A, hair: 0xB8B2B0, beard: 'long', beardCol: 0xD8D4D0, beardLen: true, belt: 0xB5A07A, age: 74, lean: .2, stride: .55, staff: true, brows: 0xE6E2DE, W: 6, D: 4, seed: 4, sleeve: 0x6A567E, cuff: 0x8F7BB0, smile: true,
    torsoFx: (v, T, g) => { for (let ty = 0; ty < 3; ty++) T(g.W / 2 - 1, ty, g.D, J(0xB5A07A, 1, ty, 1, .1)); T(g.W / 2 - 1, -1, g.D, 0x8F7BB0); T(g.W / 2 - 1, -2, g.D, 0xC9A24A); } }));
  VOX.reg('vKnight', () => makePerson({ skin: SKINS[1], tunic: 0xEDE4CF, hose: 0x7A5C3A, hair: 0x8A5A2A, hat: 'cap', cap: 0x8A3B2A, apron: 0x4E6E8E, belt: 0x5A4228, W: 8, D: 4, belly: true, age: 45, rolled: true, brows: 0x6A4A28, seed: 9, stride: .9,
    flourFx: S => flourSpeckle(S, 3),
    torsoFx: (v, T, g) => { for (let i = 0; i < 26; i++) { const tx = Math.floor(hash3(i, 1, 5) * g.W), ty = -2 + Math.floor(hash3(i, 2, 5) * 8), tz = g.D + 1 - Math.floor(hash3(i, 7, 5) * 2); if (ty < 4) T(tx, ty, tz, 0xF3EEE0); } for (let i = 0; i < 12; i++) T(Math.floor(hash3(i, 3, 6) * g.W), 5, Math.floor(hash3(i, 4, 6) * g.D), 0xF3EEE0); } }));
  VOX.reg('vBarbarian', () => makePerson({ skin: SKINS[3], tunic: 0xA85A34, robe: 0xA85A34, robeHem: 0x6E3A22, hose: 0x4A3A2A, hat: 'coif', braid: 0x7A4A2A, hair: 0x7A4A2A, apron: 0x7A5434, belt: 0x3A2A1E, age: 32, W: 6, D: 4, seed: 3, brows: 0x4A3220, sleeve: 0xA85A34, rolled: true, stride: .95,
    torsoFx: (v, T, g) => { const hx = g.W; for (let ty = -3; ty <= 0; ty++) T(hx, ty, 1, 0x7A5A38); T(hx, 1, 1, 0x3A2A1E);
      for (let tz = 0; tz <= 2; tz++) for (let tx = hx; tx <= hx + 1; tx++) T(tx, -4, tz, tx === hx + 1 || tz === 2 ? 0x5C5F66 : 0x8A8E96);
      T(hx, -3, 0, 0x6B6E75); T(hx, -3, 2, 0x6B6E75); } }));

  // ---------------------------------------------------------------- goblin (mine foe): a small green person with big ears and a club in the right fist
  VOX.reg('Goblin', () => makePerson({ skin: 0x86B25A, tunic: 0x6A4A30, hose: 0x4A3A2A, shoes: 0x3A2A1C, hair: 0x3A4A22, hat: null, belt: 0x2E2018, age: 30, W: 6, D: 4, brows: 0x2E3A18, eyes: 0xFFD27A, smile: false, stride: 1,
    headFx: (S, v, yo) => {   // big pointed ears, fangs, bald scalp
      const g = 0x86B25A, gd = 0x6E9A48;
      for (const [x1, x2] of [[1, 0], [7, 8]]) { for (let hy = 1; hy < 4; hy++) S(x1, hy, 4, J(g, x1, hy, 4, .06)); S(x2, 3, 4, J(gd, x2, 3, 4, .06)); S(x2, 4, 4, J(g, x2, 4, 4, .06)); S(x2, 5, 4, J(gd, x2, 5, 4, .06)); S(x2, 5, 3, J(gd, x2, 6, 3, .06)); }
      S(3, 0, 7, 0xEFE6C8); S(5, 0, 7, 0xEFE6C8); S(4, 1, 7, J(gd, 4, 1, 7, .05));
    },
    armExtra: R => {   // the club, held upright in the right fist (weighted to the hand so it follows the wrist)
      const v = new Vox(5, 16, 5);
      v.box(2, 0, 2, 3, 11, 3, (x, y, z) => J(0x6E5038, x, y, z, .16));
      for (let y = 9; y < 14; y++) for (let z = 1; z < 4; z++) for (let x = 1; x < 4; x++) { if ((x === 1 || x === 3) && (z === 1 || z === 3) && (y === 9 || y === 13)) continue; v.set(x, y, z, J(0x5A402C, x, y, z, .2)); }
      v.set(2, 12, 4, 0xB8B0A0); v.set(0, 11, 2, 0xB8B0A0); v.set(4, 11, 2, 0xB8B0A0); v.set(2, 14, 2, J(0x5A402C, 2, 14, 2, .2));
      R.part('handslotr', v, [2.5, 2, 2.5]);
    } }));
})();
