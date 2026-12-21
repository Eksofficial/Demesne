window.MODELS=window.MODELS||{};
// Voxel characters: people + farm animals. Articulated: every body part is its own mesh on a pivot group.
// Root origin = centre of feet on ground, faces +Z. Character's RIGHT side is -X.
(function () {
  'use strict';
  const QS = new URLSearchParams(location.search);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const lerp = (a, b, t) => a + (b - a) * t;
  const J = (c, x, y, z, a) => shadec(c, 1 + (hash3(x, y, z) - .5) * (a === undefined ? .12 : a)); // per-voxel variety
  const SKINS = [0xE3B48E, 0xD9A47C, 0xEBC29C, 0xC98F69];

  // ---------- generic rig ----------
  function makeRig() {
    const rig = { parts: {}, tg: {}, first: true };
    rig.add = (name, g) => { rig.parts[name] = g; return g; };
    rig.begin = () => { for (const n in rig.parts) { const g = rig.parts[n]; if (!g.userData.rest) g.userData.rest = { p: g.position.toArray(), s: g.scale.toArray() }; const r = g.userData.rest; rig.tg[n] = { r: [0, 0, 0], p: r.p.slice(), s: r.s.slice() }; } };
    // o: rx,ry,rz absolute radians; px,py,pz offsets from rest; sx,sy,sz scale
    rig.set = (n, o) => { const t = rig.tg[n]; if (!t) return; if (o.rx !== undefined) t.r[0] = o.rx; if (o.ry !== undefined) t.r[1] = o.ry; if (o.rz !== undefined) t.r[2] = o.rz; const r = rig.parts[n].userData.rest; if (o.px !== undefined) t.p[0] = r.p[0] + o.px; if (o.py !== undefined) t.p[1] = r.p[1] + o.py; if (o.pz !== undefined) t.p[2] = r.p[2] + o.pz; if (o.sx !== undefined) t.s[0] = o.sx; if (o.sy !== undefined) t.s[1] = o.sy; if (o.sz !== undefined) t.s[2] = o.sz; };
    rig.get = n => rig.tg[n];
    rig.end = () => { const k = rig.first ? 1 : .3; rig.first = false; for (const n in rig.parts) { const g = rig.parts[n], t = rig.tg[n]; g.rotation.x = lerp(g.rotation.x, t.r[0], k); g.rotation.y = lerp(g.rotation.y, t.r[1], k); g.rotation.z = lerp(g.rotation.z, t.r[2], k); g.position.set(lerp(g.position.x, t.p[0], k), lerp(g.position.y, t.p[1], k), lerp(g.position.z, t.p[2], k)); g.scale.set(lerp(g.scale.x, t.s[0], k), lerp(g.scale.y, t.s[1], k), lerp(g.scale.z, t.s[2], k)); } };
    return rig;
  }
  // mesh a part and add it (as a pivot group at x,y,z) to a parent
  function part(parent, v, pivot, pos, jit) {
    const g = meshVox(v, { ox: pivot[0], oy: pivot[1], oz: pivot[2], jit: jit === undefined ? .07 : jit });
    const grp = new THREE.Group();
    if (g.lit) { const m = new THREE.Mesh(g.lit, matLit); m.castShadow = true; m.receiveShadow = true; grp.add(m); }
    if (g.glow) grp.add(new THREE.Mesh(g.glow, matGlow));
    grp.position.set(pos[0], pos[1], pos[2]);
    parent.add(grp);
    return grp;
  }
  function wrap(root, rig, poseFn, defPose) {
    const obj = { group: root, rig, parts: rig.parts, manual: false, cur: QS.get('pose') || defPose || 'idle', speed: parseFloat(QS.get('speed') || '1') };
    obj.pose = function (name, t, speed, opts) { obj.manual = true; rig.begin(); poseFn(name || 'idle', t || 0, speed === undefined || speed === null ? 1 : speed, opts || {}); rig.end(); };
    obj.update = function (t) { if (obj.manual) return; rig.begin(); poseFn(obj.cur, t, obj.speed, {}); rig.end(); };
    return obj;
  }

  // ---------- people ----------
  function makePerson(o) {
    o = Object.assign({ skin: SKINS[0], tunic: 0xC8932E, hose: 0x6B4A2E, hair: 0x6B4A2B, hat: null, beard: null, robe: 0, apron: 0, belt: 0x4A3220, staff: false, age: 30, W: 6, D: 4, belly: false, shoes: 0x2B2018, rolled: false, seed: 1, eyes: 0x1E1612 }, o);
    const W = o.W, D = o.D, skin = o.skin, old = o.age > 55;
    const rig = makeRig(), root = new THREE.Group(); root.scale.setScalar(VS);
    const body = rig.add('body', new THREE.Group()); root.add(body);
    const lx = W > 6 ? 2 : 1.5, sx = W / 2 + 1;
    const sk = (x, y, z) => J(skin, x, y, z, .06);
    const hem = shadec(o.tunic, .72);

    // legs 3x5x(3+toe) pivot at hip
    const legV = (hose, hose2, side) => {
      const v = new Vox(3, 5, 4);
      v.box(0, 1, 0, 3, 5, 3, (x, y, z) => J(y === 3 ? mixc(hose, 0xA9946A, .5) : hose, x + side * 7, y, z, .12));
      v.box(0, 0, 0, 3, 1, 4, (x, y, z) => J(o.shoes, x, y, z, .15)); // shoe + toe
      v.box(0, 1, 0, 3, 2, 3, (x, y, z) => J(shadec(o.shoes, 1.25), x, y, z, .15)); // shoe cuff
      v.set(1, 3, 2, J(hose2 ? mixc(hose2, 0xFFFFFF, .15) : mixc(hose, 0xffffff, .2), 1, 3, 2, .1)); // knee patch
      return v;
    };
    const legL = rig.add('legL', part(body, legV(o.hose, o.hose2, 1), [1.5, 5, 1.5], [lx, 5, 0]));
    const legR = rig.add('legR', part(body, legV(o.hose2 || o.hose, null, 0), [1.5, 5, 1.5], [-lx, 5, 0]));
    legL.position.x = lx; legR.position.x = -lx;
    rig.add('legL', legL); rig.add('legR', legR);

    // robe skirt (hides legs)
    if (o.robe) {
      const v = new Vox(14, 5, 12), cx = 7, cz = 6;
      for (let y = 1; y < 5; y++) for (let z = 0; z < 12; z++) for (let x = 0; x < 14; x++) {
        const rx = W / 2 + .6 + (4 - y) * .55, rz = D / 2 + .8 + (4 - y) * .4;
        if (((x + .5 - cx) / rx) ** 2 + ((z + .5 - cz) / rz) ** 2 <= 1) { let c = J(o.robe, x, y, z, .08); if (y === 1) c = J(o.robeHem || shadec(o.robe, .7), x, y, z, .15); v.set(x, y, z, c); }
      }
      rig.add('skirt', part(body, v, [cx, 5, cz], [0, 5, 0]));
    }

    // torso
    const torso = rig.add('torso', new THREE.Group()); torso.position.y = 5; body.add(torso);
    {
      const xo = 7 - W / 2, yo = 2, zo = 2, v = new Vox(14, 11, 10), fz = zo + D + (o.belly ? 1 : 0);
      const T = (tx, ty, tz, c) => v.set(xo + tx, yo + ty, zo + tz, c);
      for (let ty = 0; ty < 6; ty++) for (let tz = 0; tz < D; tz++) for (let tx = 0; tx < W; tx++) {
        let c = J(o.tunic, tx, ty, tz, .16);
        if (ty === 5) c = J(shadec(o.tunic, .85), tx, ty, tz, .1);
        if ((tx + tz * 2 + ty) % 7 === 0 && hash3(tx, ty, tz) > .5) c = shadec(c, .93); // weave
        T(tx, ty, tz, c);
      }
      if (o.belly) for (let ty = 0; ty < 4; ty++) for (let tx = 1; tx < W - 1; tx++) T(tx, ty, D, J(o.tunic, tx, ty, D, .14));
      if (!o.robe) for (let tz = 0; tz < D; tz++) for (let tx = 0; tx < W; tx++) T(tx, -1, tz, J(hem, tx, -1, tz, .15));
      // V-neck / collar
      if (!o.hood) { for (const tx of [W / 2 - 1, W / 2]) { T(tx, 5, D - 1, J(skin, tx, 5, 0, .05)); } T(W / 2 - 1, 4, D - 1, J(skin, 5, 4, 0, .05)); T(W / 2, 4, D - 1, shadec(o.tunic, .9)); }
      // belt (ring) + buckle
      if (o.belt !== null) {
        for (let tz = -0; tz < D; tz++) for (let tx = 0; tx < W; tx++) { const edge = tx === 0 || tx === W - 1 || tz === 0 || tz === D - 1; if (edge) T(tx, 1, tz, J(o.belt, tx, 1, tz, .1)); }
        if (o.belly) for (let tx = 1; tx < W - 1; tx++) T(tx, 1, D, J(o.belt, tx, 1, 9, .1));
        if (!o.apron) { const bz = o.belly ? D : D - 1; T(W / 2 - 1, 1, bz, 0xC9A24A); T(W / 2, 1, bz, 0xD9B45A); }
      }
      // apron (front layer, bib + skirt flap, straps)
      if (o.apron) {
        for (let ty = -2; ty <= 4; ty++) for (let tx = 1; tx < W - 1; tx++) { if (ty > 2 && (tx < 2 || tx > W - 3)) continue; let c = J(o.apron, tx, ty, 9, .12); if (ty === 1) c = J(shadec(o.apron, .78), tx, ty, 9, .1); T(tx, ty, fz - zo, c); }
        T(1, 5, 1, shadec(o.apron, .9)); T(W - 2, 5, 1, shadec(o.apron, .9));
        for (let ty = 3; ty < 6; ty++) { T(1, ty, D - 1 + 0, J(shadec(o.apron, .85), 1, ty, 0, .06)); T(W - 2, ty, D - 1, J(shadec(o.apron, .85), W - 2, ty, 0, .06)); }
        // pocket
        for (let tx = W / 2 - 2; tx <= W / 2 + 1; tx++) for (let ty = -1; ty <= 0; ty++) T(tx, ty, fz - zo + 1 - (o.belly ? 1 : 0) * 0, J(mixc(o.apron, 0xffffff, .12), tx, ty, 3, .08));
      }
      // flour dust, rope tassel, hammer etc handled by o.torsoFx
      if (o.torsoFx) o.torsoFx(v, T, { xo, yo, zo, W, D });
      part(torso, v, [7, 2, zo + D / 2], [0, 0, 0]);
    }

    // arms 2x6x2 pivot at shoulder
    const armV = side => {
      const v = new Vox(2, 6, 2);
      const sleeve = o.sleeve || o.tunic;
      v.box(0, 0, 0, 2, 6, 2, (x, y, z) => {
        if (y === 0) return J(skin, x + side, y, z, .08) ;
        if (o.rolled) { if (y <= 2) return J(skin, x + side, y, z, .08); if (y === 3) return J(mixc(sleeve, 0xFFF0D0, .3), x, y, z, .08); }
        else if (y === 1 && o.cuff) return J(o.cuff, x, y, z, .08);
        return J(sleeve, x + side * 3, y, z, .15);
      });
      return v;
    };
    const armL = rig.add('armL', part(torso, armV(1), [1, 6, 1], [sx, 6, 0]));
    const armR = rig.add('armR', part(torso, armV(0), [1, 6, 1], [-sx, 6, 0]));

    // head (grid 9x17x9, neck pivot at hy=0 -> gy=6)
    const head = rig.add('head', new THREE.Group()); head.position.y = 6; torso.add(head);
    {
      const v = new Vox(9, 17, 9), yo = 6;
      const S = (x, hy, z, c) => v.set(x, hy + yo, z, c);
      for (let hy = 0; hy < 5; hy++) for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) {
        let c = J(skin, x, hy, z, .05);
        if (z === 6 && hy <= 1) c = mixc(c, 0xD9807A, .12);
        S(x, hy, z, c);
      }
      // ears
      S(1, 1, 4, J(skin, 1, 1, 4, .05)); S(7, 1, 4, J(skin, 7, 1, 4, .05)); S(1, 2, 4, J(shadec(skin, .95), 1, 2, 4, .03)); S(7, 2, 4, J(shadec(skin, .95), 7, 2, 4, .03));
      // face
      const eye = old ? 0x2A2420 : o.eyes;
      S(3, 2, 6, eye); S(5, 2, 6, eye);
      S(3, 1, 6, mixc(skin, 0xE0707A, .45)); S(5, 1, 6, mixc(skin, 0xE0707A, .45)); // blush
      S(4, 1, 7, mixc(skin, 0xC9715A, .22)); // nose
      if (old) S(4, 0, 7, J(mixc(skin, 0xC9715A, .22), 4, 0, 7, .02));
      S(4, 0, 6, mixc(skin, 0xA8483E, .55)); // mouth
      if (o.smile !== false) { S(3, 0, 6, mixc(skin, 0xA8483E, .2)); S(5, 0, 6, mixc(skin, 0xA8483E, .2)); }
      const hairC = (x, y, z) => J(o.hair, x, y, z, .22);
      const hat = o.hat;
      // hair
      if (hat !== 'coif' && hat !== 'hood' || hat === 'hood' && o.hair) {
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) S(x, 4, z, hairC(x, 4, z));
        for (let x = 2; x < 7; x++) for (let hy = 0; hy < 4; hy++) S(x, hy, 2, hairC(x, hy, 2));
        for (const x of [2, 6]) for (let z = 2; z < 5; z++) for (let hy = 2; hy < 4; hy++) S(x, hy, z, hairC(x, hy, z));
        for (let x = 2; x < 7; x++) if (hash3(x, 9, 9) < .65 && o.fringe !== false) S(x, 3, 6, hairC(x, 3, 6));
        if (!hat) { for (let z = 2; z < 6; z++) for (let x = 2; x < 7; x++) if (hash3(x, 5, z) < .45) S(x, 5, z, hairC(x, 5, z)); if (hash3(3, 3, 3) < 2) { S(5, 5, 4, hairC(5, 5, 4)); S(4, 6, 4, hairC(4, 6, 4)); } }
      }
      if (o.brows) { for (const x of [3, 5]) S(x, 3, 6, J(o.brows, x, 3, 6, .1)); if (old) { S(2, 3, 6, J(o.brows, 2, 3, 6, .1)); S(6, 3, 6, J(o.brows, 6, 3, 6, .1)); } }
      // hats
      if (hat === 'straw') {
        const st = (x, y, z) => { const h = hash3(x, y, z); let c = J(0xD9B45A, x, y, z, .1); if ((x + z) % 2 === 0) c = shadec(c, .93); if (h < .08) c = shadec(c, .78); return c; };
        for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x + .5 - 4.5, z + .5 - 4.5); if (d <= 4.55) S(x, d > 3.7 ? 4 : 5, z, st(x, 5, z)); }
        for (let hy = 6; hy < 8; hy++) for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x + .5 - 4.5, z + .5 - 4.5); if (d <= (hy === 6 ? 2.7 : 2.3)) S(x, hy, z, hy === 6 ? J(0x8A3B2A, x, hy, z, .12) : st(x, hy, z)); }
        for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x + .5 - 4.5, z + .5 - 4.5); if (d <= 1.7) S(x, 8, z, st(x, 8, z)); }
        // wheat stalk tucked in the band
        S(6, 6, 5, 0xE0B84C); S(6, 7, 5, 0xE8C458); S(7, 8, 5, 0xE8C458); S(7, 9, 5, 0xF0D070); S(6, 9, 6, 0xF0D070); S(7, 10, 5, 0xF0D070);
      } else if (hat === 'hood') {
        const hc = (x, y, z) => J(o.hood, x, y, z, .15);
        for (let z = 1; z < 8; z++) for (let x = 1; x < 8; x++) { if ((x === 1 || x === 7) && (z === 1 || z === 7)) continue; S(x, 5, z, hc(x, 5, z)); }
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) S(x, 4, z, hc(x, 4, z));
        for (let hy = -1; hy < 5; hy++) for (let z = 1; z < 8; z++) { if (z === 7 && hy < 2) continue; S(1, hy, z, hc(1, hy, z)); S(7, hy, z, hc(7, hy, z)); }
        for (let hy = -1; hy < 6; hy++) for (let x = 1; x < 8; x++) S(x, hy, 1, hc(x, hy, 1));
        for (let hy = 0; hy < 4; hy++) for (let x = 2; x < 7; x++) S(x, hy, 2, hc(x, hy, 2));
        S(3, 6, 2, hc(3, 6, 2)); S(4, 6, 2, hc(4, 6, 2)); S(5, 6, 2, hc(5, 6, 2)); S(4, 6, 1, hc(4, 6, 1)); S(4, 7, 1, hc(4, 7, 1)); S(4, 7, 0, hc(4, 7, 0)); S(4, 6, 0, hc(4, 6, 0)); S(4, 5, 0, hc(4, 5, 0));
        for (let x = 1; x < 8; x++) S(x, 5, 7, J(shadec(o.hood, 1.18), x, 5, 7, .1)); // front lip trim
        for (let hy = 2; hy < 5; hy++) { S(1, hy, 7, J(shadec(o.hood, 1.18), 1, hy, 7, .1)); S(7, hy, 7, J(shadec(o.hood, 1.18), 7, hy, 7, .1)); }
        // shoulder cowl
        for (let z = 1; z < 8; z++) for (let x = 0; x < 9; x++) { if ((x < 1 || x > 7) && (z < 2 || z > 6)) continue; if (z > 1 && z < 7 && x > 1 && x < 7 && false) continue; S(x, -2, z, hc(x, -2, z)); }
        for (let z = 2; z < 7; z++) for (const x of [0, 8]) S(x, -2, z, J(shadec(o.hood, 1.18), x, -2, z, .1));
      } else if (hat === 'coif') {
        const lc = (x, y, z) => J(0xE8DFC8, x, y, z, .06);
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) S(x, 4, z, lc(x, 4, z));
        for (let z = 1; z < 6; z++) for (let x = 2; x < 7; x++) S(x, 5, z, lc(x, 5, z));
        for (let hy = 0; hy < 5; hy++) for (let x = 2; x < 7; x++) { S(x, hy, 2, lc(x, hy, 2)); S(x, hy, 1, hy > 0 ? lc(x, hy, 1) : 0); }
        for (const x of [1, 7]) for (let hy = 1; hy < 5; hy++) for (let z = 1; z < 7; z++) { if (z === 6 && hy < 3) continue; S(x, hy, z, lc(x, hy, z)); }
        for (const x of [2, 6]) for (let hy = 2; hy < 5; hy++) for (let z = 2; z < 6; z++) S(x, hy, z, lc(x, hy, z));
                for (let x = 2; x < 7; x++) S(x, 4, 6, lc(x, 4, 6));
        S(2, 0, 5, lc(2, 0, 5)); S(6, 0, 5, lc(6, 0, 5)); // chin ties
        if (o.braid) for (let hy = -5; hy < 1; hy++) S(4, hy, 1, J(o.braid, 4, hy, 1, .2));
        if (o.braid) { S(4, -6, 1, 0x8A3B2A); S(3, 0, 1, J(o.braid, 3, 0, 1, .2)); }
      } else if (hat === 'cap') {
        const cc = (x, y, z) => J(o.cap, x, y, z, .12);
        for (let z = 1; z < 8; z++) for (let x = 1; x < 8; x++) { if (Math.hypot(x + .5 - 4.5, z + .5 - 4.5) <= 3.9) S(x, 4, z, cc(x, 4, z)); }
        for (let z = 1; z < 8; z++) for (let x = 1; x < 8; x++) { if (Math.hypot(x + .5 - 4.5, z + .5 - 4.5) <= 3.4) S(x, 5, z, cc(x, 5, z)); }
        for (let z = 2; z < 7; z++) for (let x = 2; x < 7; x++) if (Math.hypot(x + .5 - 4.5, z + .5 - 4.5) <= 2.4) S(x, 6, z, cc(x, 6, z));
        S(4, 7, 4, shadec(o.cap, 1.2));
        for (let x = 2; x < 7; x++) S(x, 4, 7, J(shadec(o.cap, .8), x, 4, 7, .08)); // brim
        if (o.flourFx) o.flourFx(S);
      }
      // beard
      if (o.beard) {
        const bc = (x, y, z) => J(o.beard, x, y, z, .16);
        if (o.beard === 'short' || true) {}
        const bcol = o.beardCol || o.beard;
        const B = (x, hy, z) => S(x, hy, z, J(bcol, x, hy, z, .16));
        for (let x = 2; x < 7; x++) { B(x, 0, 6); }
        for (const x of [2, 6]) { B(x, 1, 6); B(x, 1, 5); B(x, 2, 5 + 0 * x); B(x, 0, 5); B(x, 0, 4); }
        if (o.beardLen) {
          for (let x = 2; x < 7; x++) B(x, 0, 7 * (x > 2 && x < 6 ? 1 : 0) || 6);
          for (let x = 2; x < 7; x++) B(x, -1, 6); for (let x = 3; x < 6; x++) B(x, -1, 7);
          for (let x = 3; x < 6; x++) { B(x, -2, 7); B(x, -2, 6); } B(4, -3, 7); B(3, -3, 7); B(5, -3, 7); B(4, -4, 7); B(4, -3, 6);
        }
        // moustache
        for (const x of [3, 5]) B(x, 1, 7);
        if (o.beardLen) { S(4, 0, 6, mixc(skin, 0xA8483E, .55)); }
      }
      part(head, v, [4.5, yo, 4.5], [0, 0, 0]);
    }

    // extras: staff
    let staff = null;
    if (o.staff) {
      const v = new Vox(5, 22, 5);
      v.box(2, 0, 2, 3, 18, 3, (x, y, z) => J(0x6B4A2E, x, y, z, .18));
      v.set(2, 18, 2, 0x6B4A2E); v.set(2, 19, 3, 0x7A5A38); v.set(2, 19, 2, 0x6B4A2E); v.set(2, 18, 3, 0x6B4A2E); v.set(2, 17, 3, 0x7A5A38); v.set(2, 16, 3, 0x6B4A2E);
      v.set(2, 15, 3, 0xFFC060 | EM); // little warm lantern bead
      v.set(2, 0, 2, 0x4A3220);
      staff = rig.add('staff', part(body, v, [2.5, 0, 2.5], [-sx, 0, 2.6]));
    }

    // ---- poses ----
    const lean = o.lean || 0, amp = o.stride || 1;
    function pose(name, t, speed, opts) {
      const R = rig.set; speed = speed === undefined ? 1 : speed;
      const br = sin(t * 1.8);
      // idle base
      R('head', { ry: sin(t * .5) * .22 + sin(t * .23) * .12, rx: sin(t * .37) * .04 + lean * .6, py: br * .12 });
      R('torso', { rx: lean });
      R('armL', { rx: sin(t * 1.3) * .05, rz: .06 + br * .02, py: br * .12 });
      R('armR', { rx: -sin(t * 1.3 + 1) * .05, rz: -.06 - br * .02, py: br * .12 });
      const sit = name === 'sit' || name === 'sit_stir' || name === 'stir' && opts.sit;
      let bodyPy = 0;
      if (name === 'walk') {
        const ph = t * 7 * speed * (amp > .9 ? 1 : 1.1), s = sin(ph), sw = Math.min(1, .35 + speed * .65) * .7 * amp;
        bodyPy = abs(cos(ph)) * -.5 + .35;
        R('legL', { rx: s * sw }); R('legR', { rx: -s * sw });
        R('armL', { rx: -s * sw * .85, rz: .05 }); R('armR', { rx: s * sw * .85, rz: -.05 });
        R('torso', { ry: s * .09, rx: lean + .04 }); R('head', { ry: -s * .09 + sin(t * .5) * .12, rx: lean * .6, py: abs(cos(ph)) * .15 });
        if (staff) { R('armR', { rx: -.45 + s * .1, rz: -.05 }); R('staff', { pz: s * 1.1, rx: 0 }); }
      } else if (sit) {
        bodyPy = -3;
        R('legL', { rx: -1.4, rz: .04 }); R('legR', { rx: -1.4, rz: -.04 });
        if (o.robe) R('skirt', { rx: -1.15 });
        R('armL', { rx: -.75, rz: .05, py: br * .1 }); R('armR', { rx: -.75, rz: -.05, py: br * .1 });
        R('torso', { rx: lean * .7 });
        if (name === 'sit_stir' || name === 'stir') stir(t, speed, true);
      } else if (name === 'stir') { stir(t, speed, false);
      } else if (name === 'chop') {
        const ph = t * 4.5 * speed, w = sin(ph) * .5 + .5, down = w * w;
        const up = 1 - Math.pow(1 - w, 2);
        const a = -.35 - up * 2.35;
        R('armL', { rx: a, rz: -.1 }); R('armR', { rx: a, rz: .1 });
        R('torso', { rx: lean + .5 * (1 - up) - .15 * up }); R('head', { rx: .15 * (1 - up) - .1 * up, ry: 0 });
        bodyPy = -.9 * (1 - up);
        R('legL', { rx: -.15 * (1 - up), rz: .05 }); R('legR', { rx: -.15 * (1 - up), rz: -.05 });
      } else if (name === 'wave') {
        const ph = t * 7 * speed;
        R('armR', { rz: -2.55 + sin(ph) * .32, rx: -.1 });
        R('head', { ry: -.25, rx: -.05, rz: sin(t * 1.2) * .04 + .06 });
        R('torso', { rx: lean * .5, rz: -.03 });
        if (staff) { R('armR', { rz: -2.55 + sin(ph) * .32, rx: -.1 }); }
      } else if (staff) { R('armR', { rx: -.45 + sin(t * .9) * .015, rz: -.05 }); }
      // staff stays planted on the ground while the body moves
      R('body', { py: bodyPy });
      if (staff) { const st = rig.get('staff'); st.p[1] = rig.parts.staff.userData.rest.p[1] - bodyPy; if (name === 'wave' || name === 'chop') st.p[2] = 1.0 + 2.6, st.r[0] = 0; }
    }
    function stir(t, speed, seated) {
      const R = rig.set, ph = t * 4.2 * speed;
      R('armR', { rx: -1.12 + cos(ph) * .14, rz: -.14 + sin(ph) * .2 });
      R('armL', { rx: -.8, rz: .12 });
      R('torso', { rx: lean + .12 + sin(ph) * .035, ry: sin(ph) * .06 });
      R('head', { rx: .22, ry: -.1 + sin(ph * .5) * .05 });
    }
    return wrap(root, rig, pose, 'idle');
  }
  window.makePerson = makePerson;

  const flourSpeckle = (S, seed) => { for (let i = 0; i < 9; i++) { const x = 1 + Math.floor(hash3(i, seed, 1) * 7), z = 1 + Math.floor(hash3(i, seed, 2) * 7); S(x, 4 + (hash3(i, seed, 3) > .6 ? 1 : 0), z, 0xEDE8DC); } };

  MODELS.farmer = () => makePerson({ skin: SKINS[0], tunic: 0xC8932E, hose: 0x6B4A2E, hair: 0x6B4A2B, hat: 'straw', rolled: true, belt: 0x4A3220, age: 28, brows: 0x4F3720, seed: 1, stride: 1.05 });
  MODELS.wren = () => makePerson({ skin: SKINS[2], tunic: 0x6E5A8A, robe: 0x6E5A8A, robeHem: 0x4F4068, hose: 0x4A4036, hat: 'hood', hood: 0x75619A, hair: 0xB8B2B0, beard: 'long', beardCol: 0xD8D4D0, beardLen: true, belt: 0xB5A07A, age: 74, lean: .2, stride: .55, staff: true, brows: 0xE6E2DE, hoodSkin: 1, W: 6, D: 4, seed: 4, sleeve: 0x6A567E, cuff: 0x8F7BB0, smile: true,
    torsoFx: (v, T, g) => { for (let ty = 0; ty < 3; ty++) T(g.W / 2 - 1, ty, g.D, J(0xB5A07A, 1, ty, 1, .1)); T(g.W / 2 - 1, -1, g.D, 0x8F7BB0); T(g.W / 2 - 1, -2, g.D, 0xC9A24A); } });
  MODELS.bram = () => makePerson({ skin: SKINS[1], tunic: 0xEDE4CF, hose: 0x7A5C3A, hair: 0x8A5A2A, hat: 'cap', cap: 0x8A3B2A, apron: 0x4E6E8E, belt: 0x5A4228, W: 8, D: 4, belly: true, age: 45, rolled: true, brows: 0x6A4A28, seed: 9, stride: .9,
    flourFx: S => flourSpeckle(S, 3),
    torsoFx: (v, T, g) => { for (let i = 0; i < 26; i++) { const tx = Math.floor(hash3(i, 1, 5) * g.W), ty = -2 + Math.floor(hash3(i, 2, 5) * 8), tz = g.D + 1 - Math.floor(hash3(i, 7, 5) * 2); if (ty < 4) T(tx, ty, tz, 0xF3EEE0); } for (let i = 0; i < 12; i++) T(Math.floor(hash3(i, 3, 6) * g.W), 5, Math.floor(hash3(i, 4, 6) * g.D), 0xF3EEE0); } });
  MODELS.ada = () => makePerson({ skin: SKINS[3], tunic: 0xA85A34, robe: 0xA85A34, robeHem: 0x6E3A22, hose: 0x4A3A2A, hat: 'coif', braid: 0x7A4A2A, hair: 0x7A4A2A, apron: 0x7A5434, belt: 0x3A2A1E, age: 32, W: 6, D: 4, seed: 3, brows: 0x4A3220, sleeve: 0xA85A34, rolled: true, stride: .95,
    torsoFx: (v, T, g) => { // hammer at the left hip + rust stains
      const hx = g.W + 0; for (let ty = -3; ty <= 0; ty++) T(hx, ty, 1, 0x7A5A38); T(hx, 1, 1, 0x3A2A1E);
      for (let tz = 0; tz <= 2; tz++) for (let tx = hx - 0; tx <= hx + 1; tx++) T(tx, -4, tz, tx === hx + 1 || tz === 2 ? 0x5C5F66 : 0x8A8E96);
      T(hx, -3, 0, 0x6B6E75); T(hx, -3, 2, 0x6B6E75); } });

  // ---------- animals ----------
  function animalBase() { const rig = makeRig(), root = new THREE.Group(); root.scale.setScalar(VS); return { rig, root }; }

  function makeChicken(c) {
    const { rig, root } = animalBase();
    const body = rig.add('body', new THREE.Group()); body.position.y = 2; root.add(body);
    {
      const v = new Vox(7, 9, 9);
      v.blob(3.5, 2.4, 4.5, 2.5, 2.1, 3.4, (x, y, z, d) => { let col = c.body; if (x <= 1 || x >= 5) { if (y >= 1 && y <= 3 && z >= 3 && z <= 6) col = c.wing; } if ((y + z) % 2 === 0) col = shadec(col, .94); if (y === 0) col = shadec(col, .85); if (z >= 7 && y >= 3) col = c.hackle; return J(col, x, y, z, .1); }, .25, 3);
      // breast puff
      v.set(3, 1, 7, J(c.body, 3, 1, 7, .08)); v.set(3, 2, 8, J(c.breast || c.body, 3, 2, 8, .08));
      // tail
      for (let y = 3; y <= 6; y++) { v.set(3, y, 0, J(c.tail, 3, y, 0)); if (y < 6) v.set(3, y, 1, J(c.tail, 3, y, 1)); if (y >= 4) v.set(2, y - 1, 0, J(c.tail2, 2, y, 0)); if (y >= 4) v.set(4, y - 1, 0, J(c.tail2, 4, y, 0)); }
      v.set(3, 7, 0, J(c.tail2, 3, 7, 0)); v.set(3, 6, 1, J(c.tail, 3, 6, 1)); v.set(2, 4, 1, J(c.tail, 2, 4, 1)); v.set(4, 4, 1, J(c.tail, 4, 4, 1));
      part(body, v, [3.5, 0, 4.5], [0, 0, 0]);
    }
    const head = rig.add('head', new THREE.Group()); head.position.set(0, 3.4, 3.2); body.add(head);
    {
      const v = new Vox(3, 7, 5);
      for (const y of [0, 1]) v.set(1, y, 0, J(c.hackle, 1, y, 0)), v.set(1, y, 1, J(c.hackle, 1, y, 1));
      v.set(0, 1, 1, J(c.hackle, 0, 1, 1)); v.set(2, 1, 1, J(c.hackle, 2, 1, 1));
      for (let y = 2; y < 5; y++) for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) { if (y === 4 && (x !== 1 || z === 0 && false)) continue; v.set(x, y, z, J(y >= 2 ? c.head : c.body, x, y, z, .06)); }
      v.set(1, 5, 0, 0xC8322E); v.set(1, 5, 1, 0xD8403A); v.set(1, 6, 1, 0xC8322E); v.set(1, 5, 2, 0xD8403A); // comb
      v.set(1, 3, 3, 0xE8A82A); v.set(1, 2, 3, 0xD9961E); v.set(1, 3, 4, 0xF2B93A); // beak (open slightly)
      v.set(1, 1, 3 - 1, 0xC8322E); v.set(1, 1, 2, 0xD8403A); v.set(1, 0, 2, 0xC8322E); // wattle
      v.set(0, 3, 2, 0x161210); v.set(2, 3, 2, 0x161210); // eyes
      part(head, v, [1.5, 0, 1.5], [0, 0, 0]);
    }
    const leg = side => { const v = new Vox(1, 3, 3); v.box(0, 1, 0, 1, 3, 1, J(0xE2A82E, side, 1, 0, .1)); v.set(0, 0, 0, 0xE2A82E); v.set(0, 0, 1, 0xE9B53A); v.set(0, 1, 1, 0xE9B53A); v.set(0, 0, 2, 0xE9B53A); return v; };
    rig.add('legL', part(root, leg(1), [.5, 3, .5], [1.5, 3, 3.4]));
    rig.add('legR', part(root, leg(0), [.5, 3, .5], [-1.5, 3, 3.4]));
    function pose(name, t, speed) {
      const R = rig.set;
      R('head', { ry: sin(t * .7) * .3 + (sin(t * 3.1) > .96 ? .5 : 0), rx: -.1 + sin(t * 1.9) * .06, pz: sin(t * 1.9) * .1 });
      R('body', { py: sin(t * 2.4) * .06 });
      if (name === 'walk') {
        const ph = t * 11 * speed, s = sin(ph);
        R('legL', { rx: s * .8 }); R('legR', { rx: -s * .8 }); R('body', { py: abs(cos(ph)) * -.2 + .1, rx: .04 });
        R('head', { pz: s * .5, rx: -.15, ry: sin(t * .8) * .2 });
      } else if (name === 'peck') {
        const ph = t * 6 * speed, w = Math.max(0, sin(ph)), k = w * w;
        R('head', { rx: .25 + k * 1.15, pz: k * .9, py: -k * 1.4, ry: sin(t * .5) * .2 });
        R('body', { rx: k * .45, py: -k * .35 });
      }
    }
    return wrap(root, rig, pose, 'idle');
  }
  MODELS.chicken = () => makeChicken({ body: 0xF1ECDD, wing: 0xDDD6C2, hackle: 0xF5F0E2, head: 0xF3EEE2, tail: 0xE6E0D0, tail2: 0xC8C2B2, breast: 0xF6F2E6 });
  MODELS.chicken_brown = () => makeChicken({ body: 0xA0602F, wing: 0x784218, hackle: 0xC9822F, head: 0xB06C34, tail: 0x2E3A30, tail2: 0x3E5A44, breast: 0xB87A3C });

  MODELS.sheep = () => {
    const { rig, root } = animalBase();
    const body = rig.add('body', new THREE.Group()); body.position.y = 2.9; root.add(body);
    {
      const v = new Vox(12, 10, 14);
      const wool = (x, y, z, d) => { let c = 0xEDE6D4; const n = hash3(x >> 1, y >> 1, z >> 1); c = n < .33 ? 0xE6DDC8 : n < .66 ? 0xF1EBDD : 0xDDD3BC; if (y < 3) c = shadec(c, .88); return J(c, x, y, z, .1); };
      v.blob(6, 4.6, 7, 4.9, 3.8, 6.1, wool, .7, 11);
      for (let i = 0; i < 18; i++) { const x = 2 + Math.floor(hash3(i, 1, 2) * 8), z = 2 + Math.floor(hash3(i, 2, 2) * 10); v.set(x, 8, z, wool(x, 8, z, 0)); }
      v.set(6, 7, 13, wool(6, 7, 13)); v.set(5, 6, 13, wool(5, 6, 13)); v.set(6, 6, 13, wool(6, 6, 13)); // tail tuft
      part(body, v, [6, 0, 7], [0, 0, 0]);
    }
    const head = rig.add('head', new THREE.Group()); head.position.set(0, 4.6, 6); body.add(head);
    {
      const v = new Vox(9, 9, 9), face = 0x4A3B34;
      for (let z = 0; z < 6; z++) for (let y = 0; y < 5; y++) for (let x = 2; x < 7; x++) {
        const w = z >= 4 ? (x >= 3 && x <= 5) : true; if (!w) continue; if (z === 5 && (y === 0 || y === 4)) continue; if (y === 4 && z > 3) continue;
        v.set(x, y + 1, z + 1, J(z >= 4 ? 0x54443C : face, x, y, z, .12));
      }
      v.set(4, 3, 7, 0x2A201C); // muzzle nose
      v.set(3, 4, 6, 0xE4DCC4); v.set(5, 4, 6, 0xE4DCC4); // eyes
      v.set(2, 5, 5, 0x171210); v.set(6, 5, 5, 0x171210);
      // ears
      for (const [x, s] of [[1, -1], [7, 1]]) { v.set(x, 4, 4, 0x3A2E28); v.set(x + s, 3, 4, 0x3A2E28); v.set(x + s, 4, 4, 0xC98F85); v.set(x + s * 2, 3, 4, 0x3A2E28); }
      // wool top-knot
      for (let z = 0; z < 4; z++) for (let x = 3; x < 6; x++) v.set(x, 6, z + 1, J(0xEDE6D4, x, 6, z, .1)); v.set(4, 7, 2, 0xF1EBDD); v.set(4, 7, 3, 0xEDE6D4);
      for (const x of [2, 6]) v.set(x, 5, 2, J(0xEDE6D4, x, 5, 2, .1));
      part(head, v, [4.5, 3, 1], [0, 0, 0]);
    }
    const leg = s => { const v = new Vox(2, 3, 2); v.box(0, 1, 0, 2, 3, 2, (x, y, z) => J(0x4A3B34, x + s, y, z, .12)); v.box(0, 0, 0, 2, 1, 2, 0x2A201C); return v; };
    const lp = [['legFL', 2.6, 3.8, 1], ['legFR', -2.6, 3.8, 0], ['legBL', 2.6, -3.8, 1], ['legBR', -2.6, -3.8, 0]];
    for (const [n, x, z, s] of lp) rig.add(n, part(root, leg(s), [1, 3, 1], [x, 3.5, z]));
    function pose(name, t, speed) {
      const R = rig.set, br = sin(t * 1.6);
      R('body', { py: br * .06, sy: 1 + br * .006 });
      R('head', { rx: sin(t * 1.1) * .06 + .05, ry: sin(t * .45) * .25, py: sin(t * 2.2) * .05 });
      if (name === 'walk') {
        const ph = t * 6 * speed, s = sin(ph);
        R('legFL', { rx: s * .55 }); R('legBR', { rx: s * .55 }); R('legFR', { rx: -s * .55 }); R('legBL', { rx: -s * .55 });
        R('body', { py: abs(cos(ph)) * -.3 + .15, rz: s * .025 }); R('head', { rx: .1 + cos(ph * 2) * .05, ry: sin(t * .5) * .15 });
      } else if (name === 'graze') {
        const k = sin(t * 2.2) * .5 + .5;
        R('head', { rx: 1.05 + k * .18, py: -1.2, pz: .4, ry: sin(t * .5) * .1 });
        R('body', { rx: .05 });
      }
    }
    return wrap(root, rig, pose, 'idle');
  };

  MODELS.dog = () => {
    const { rig, root } = animalBase();
    const body = rig.add('body', new THREE.Group()); body.position.y = 3.2; root.add(body);
    const fur = (x, y, z, d) => { const n = hash3(x, y, z); let c = n < .5 ? 0x8B6B3F : n < .8 ? 0x7A5C34 : 0x9A7A4A; if (y > 4) c = mixc(c, 0x5A4228, .35); if (y < 2) c = mixc(c, 0xC9A773, .45); return J(c, x, y, z, .14); };
    {
      const v = new Vox(9, 8, 14);
      v.blob(4.5, 3.4, 7, 3, 2.9, 5.7, fur, .55, 5);
      for (let z = 7; z < 12; z++) { v.set(4, 6, z, fur(4, 6, z)); } v.set(4, 7, 9, fur(4, 7, 9)); v.set(3, 6, 10, fur(3, 6, 10)); // scruff
      part(body, v, [4.5, 0, 7], [0, 0, 0]);
    }
    const head = rig.add('head', new THREE.Group()); head.position.set(0, 4.2, 5.4); body.add(head);
    {
      const v = new Vox(9, 9, 10);
      for (let y = 0; y < 5; y++) for (let z = 0; z < 5; z++) for (let x = 2; x < 7; x++) { if (y === 4 && (x === 2 || x === 6)) continue; v.set(x, y + 1, z + 1, fur(x, y + 3, z + 5)); }
      for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) for (let x = 3; x < 6; x++) v.set(x, y + 1, z + 6, J(0xC9A773, x, y, z, .08)); // snout
      v.set(4, 3, 8, 0x1A1412); // nose
      v.set(3, 4, 6, 0x181210); v.set(5, 4, 6, 0x181210); v.set(3, 5, 6, 0x4A3320); v.set(5, 5, 6, 0x4A3320); // eyes + brows
      v.set(4, 1, 8, 0xD8707A); // tongue
      for (const [x, s] of [[1, -1], [7, 1]]) for (let y = 0; y < 4; y++) v.set(x, 5 - y, 3, J(0x4A3320, x, y, 3, .1)), v.set(x, 5 - y, 2, J(0x5A4028, x, y, 2, .1));
      part(head, v, [4.5, 1, 1], [0, 0, 0]);
    }
    const tail = rig.add('tail', new THREE.Group()); tail.position.set(0, 3.4, -4.6); body.add(tail);
    { const v = new Vox(3, 5, 7); for (let i = 0; i < 6; i++) { v.set(1, 1 + (i > 2 ? i - 2 : 0) , 6 - i, fur(1, i, 1)); if (i > 1) v.set(1, 2 + (i > 2 ? i - 2 : 0), 6 - i, fur(1, i, 3)); } v.set(1, 4, 0, 0xC9A773); part(tail, v, [1.5, 1, 6.5], [0, 0, 0]); }
    const leg = s => { const v = new Vox(2, 4, 2); v.box(0, 1, 0, 2, 4, 2, (x, y, z) => fur(x + s, y + 1, z)); v.box(0, 0, 0, 2, 1, 2, 0xC9A773); return v; };
    for (const [n, x, z, s] of [['legFL', 1.8, 3.4, 1], ['legFR', -1.8, 3.4, 0], ['legBL', 1.8, -3.4, 1], ['legBR', -1.8, -3.4, 0]]) rig.add(n, part(root, leg(s), [1, 4, 1], [x, 4, z]));
    function pose(name, t, speed) {
      const R = rig.set, br = sin(t * 2.2);
      R('head', { ry: sin(t * .6) * .25, rx: -.05 + sin(t * .9) * .05 });
      R('body', { py: br * .06 });
      R('tail', { ry: sin(t * 12) * .55, rx: -.2 });
      if (name === 'walk') {
        const ph = t * 9 * speed, s = sin(ph);
        R('legFL', { rx: s * .75 }); R('legBR', { rx: s * .75 }); R('legFR', { rx: -s * .75 }); R('legBL', { rx: -s * .75 });
        R('body', { py: abs(cos(ph)) * -.3 + .15 }); R('head', { rx: .05, ry: 0 }); R('tail', { ry: sin(ph * .5) * .3, rx: .1 });
      } else if (name === 'sit') {
        R('body', { py: -2.6, rx: -.62, pz: -.8 });
        R('legBL', { rx: -1.45, py: -2.6, pz: 0.2, rz: -.2 }); R('legBR', { rx: -1.45, py: -2.6, pz: .2, rz: .2 });
        R('legFL', { py: .0, rx: 0 }); R('legFR', { py: 0, rx: 0 });
        R('head', { rx: .5 + sin(t * .9) * .04, ry: sin(t * .6) * .3 });
        R('tail', { ry: sin(t * 8) * .5, rx: .3 });
      }
    }
    return wrap(root, rig, pose, 'idle');
  };
})();
