// Voxel held tools (Axe, Sword, Can, Pick) and wildlife (bunny, songbird, duck, jumping fish, cave bat, cave crab, butterfly wing).
// Small creatures use finer voxels (VS * scale) so a rabbit is not three blocks long. All faces +Z.
'use strict';
(function () {
  const sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const J = (c, x, y, z, a) => shadec(c, 1 + (hash3(x, y, z) - .5) * (a === undefined ? .12 : a));
  // snow tint is skipped for these (the game's NOSNOW define) and every instance can own its material (hit flashes touch material emissive)
  const matSmall = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0 }); matSmall.defines = { STANDARD: '', NOSNOW: '' };
  function obj(v, scale, o) {
    o = o || {}; const g = meshVox(v, o), grp = new THREE.Group();
    if (g.lit) { const mt = o.own ? matSmall.clone() : matSmall; if (o.own) mt.defines = { STANDARD: '', NOSNOW: '' }; const m = new THREE.Mesh(g.lit, mt); m.castShadow = o.cast !== false; m.receiveShadow = true; grp.add(m); }
    if (g.glow) grp.add(new THREE.Mesh(g.glow, matGlow));
    grp.scale.setScalar(VS * (scale || 1)); return grp;
  }
  const at = (g, x, y, z) => { g.position.set(x, y, z); return g; };

  // ---------------------------------------------------------------- held tools (handle runs along +y from the grip; blades / heads face +z)
  VOX.reg('Axe', () => {
    const v = new Vox(7, 16, 9);
    v.box(3, 0, 4, 4, 14, 5, (x, y, z) => J(y < 2 ? 0x4A3220 : 0x8A5E3A, x, y, z, .18));
    for (let y = 10; y < 13; y++) v.set(3, y, 3, J(0x6E7378, 3, y, 3, .1));                                                       // poll
    for (let z = 4; z < 9; z++) { const lo = z < 6 ? 9 : 8, hi = z < 6 ? 13 : 14; for (let y = lo; y <= hi; y++) v.set(3, y, z, z === 8 ? 0xE6EEF2 : J(z === 4 ? 0x80868C : 0xA9B4BA, 3, y, z, .1)); }
    v.set(3, 14, 4, 0x5F646A);
    const g = obj(v, 1, { ox: 3.5, oy: 3, oz: 4.5 }); g.name = '1H_Axe'; return g;
  });
  VOX.reg('Sword', () => {
    const v = new Vox(5, 21, 7);
    v.box(2, 0, 3, 3, 1, 4, 0xC9A24A); v.box(2, 1, 3, 3, 4, 4, (x, y, z) => J(0x5A3A26, x, y, z, .15));                              // pommel + grip
    v.box(2, 4, 1, 3, 5, 6, (x, y, z) => J(0xC9A24A, x, y, z, .08)); v.set(2, 5, 1, 0xB08A38); v.set(2, 5, 5, 0xB08A38);              // crossguard along z
    for (let y = 5; y < 18; y++) { const w = y > 15 ? 1 : 2; for (let z = 3 - (w === 2 ? 1 : 0); z < 4 + (w === 2 ? 1 : 0); z++) { v.set(2, y, z, J(z === 3 && w === 2 ? 0xE6EEF2 : 0xBFC9CE, 2, y, z, .06)); } }
    v.set(2, 18, 3, 0xEAF2F6); v.set(2, 19, 3, 0xFFFFFF);
    const g = obj(v, 1, { ox: 2.5, oy: 2, oz: 3.5 }); g.name = '1H_Sword'; return g;
  });
  VOX.reg('Can', () => {
    const v = new Vox(7, 13, 14), cx = 3.5, cz = 5.5;
    v.cyl(cx, cz, 2.9, 1, 7, (x, y, z) => J(y < 2 || y > 5 ? 0x7C9AA4 : 0x9DB9C2, x, y, z, .1));
    v.cyl(cx, cz, 2.3, 7, 8, 0x4F6A74);                                                                                              // open top (dark)
    for (let i = 0; i < 6; i++) v.set(3, 2 + i, 8 + Math.min(i, 5) + 0, 0);
    v.line(3, 2, 8, 3, 6, 11, 0x8AA8B2); v.line(3, 3, 8, 3, 7, 11, 0x8AA8B2); v.box(2, 6, 11, 5, 8, 12, 0x6C8892); v.set(3, 7, 12, 0x4F6A74);   // spout + rose
    for (const [y, z] of [[7, 3], [8, 3], [9, 3], [9, 4], [9, 5], [8, 6], [7, 6]]) v.set(3, y, z, J(0x6C8892, 3, y, z, .1));        // handle arc
    const g = obj(v, 1, { ox: 3.5, oy: 5.5, oz: 4.5 }); g.name = 'Can'; return g;
  });
  VOX.reg('Pick', () => {
    const v = new Vox(3, 14, 15);
    v.box(1, 0, 7, 2, 12, 8, (x, y, z) => J(y < 2 ? 0x4A3220 : 0x8A5E3A, x, y, z, .18));
    for (let z = 1; z < 14; z++) { const d = Math.abs(z - 7), y = 11 - Math.floor(d * d / 8); if (d > 5) continue; v.set(1, y, z, J(0x9AA3A8, 1, y, z, .08)); v.set(1, y + 1, z, J(0xB8C2C8, 1, y + 1, z, .08)); if (d < 2) v.set(1, y - 1, z, J(0x7A8288, 1, y - 1, z, .08)); }
    v.set(1, 10, 1, 0xDDE6EA); v.set(1, 10, 13, 0xDDE6EA); v.set(1, 9, 0, 0xEAF2F6); v.set(1, 9, 14, 0xEAF2F6);
    for (let z = 0; z < 15; z++) for (let y = 7; y < 12; y++) { const c = v.get(1, y, z); if (c && (y === 8 || y === 7) && Math.abs(z - 7) > 4) v.clear(1, y, z); }
    const g = obj(v, 1, { ox: 1.5, oy: 2, oz: 7.5 }); g.name = 'Pick'; return g;
  });

  // ---------------------------------------------------------------- wildlife
  window.VOXLIFE = {
    // rabbit: returns group with userData.b = the inner group the game pitches when hopping
    bunny() {
      const pal = [[0x9A7A5E, 0xB8A288, 0xEEDCC8], [0xB8A288, 0xD2C2A8, 0xF4EEE4], [0x7E6A5A, 0x9A8676, 0xE8DCD0]][Math.floor(Math.random() * 3)];
      const v = new Vox(9, 11, 13), f = (x, y, z) => J(pal[0], x, y, z, .12);
      v.blob(4.5, 3.4, 5, 3, 2.7, 4.1, (x, y, z) => y <= 1 ? J(pal[1], x, y, z, .1) : f(x, y, z), .2, 1);
      v.blob(4.5, 4.9, 9.8, 2.2, 2.1, 2.2, f, .1, 2);                                              // head
      v.box(3, 3, 11, 6, 5, 13, (x, y, z) => J(pal[1], x, y, z, .1));                                // muzzle
      v.set(4, 4, 12, 0xD88A8A); v.set(3, 5, 11, 0x14100E); v.set(5, 5, 11, 0x14100E);                // nose, eyes
      for (const x of [3, 5]) for (let y = 7; y < 11; y++) v.set(x, y, 9 - (y > 8 ? 0 : 0), y > 9 ? J(0xD8A0A0, x, y, 9, .08) : f(x, y, 9));   // ears
      v.blob(4.5, 3.6, .8, 1.5, 1.5, 1.4, (x, y, z) => J(pal[2], x, y, z, .05), 0, 3);                // tail
      v.box(2, 0, 7, 4, 2, 9, f); v.box(5, 0, 7, 7, 2, 9, f); v.box(2, 0, 2, 4, 1, 5, f); v.box(5, 0, 2, 7, 1, 5, f);
      const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(obj(v, .5, { ox: 4.5, oy: 0, oz: 6.5 })); g.userData.b = b; return g;
    },
    // songbird (also the dark flock birds with s=1.6). userData.w = [[wingGroup, side], ...]; the game rotates wingGroup.rotation.z = side * angle
    bird(col, breast, s) {
      s = s || 1; col = parseInt(String(col).replace('#', ''), 16); const br = breast ? parseInt(String(breast).replace('#', ''), 16) : 0;
      const v = new Vox(7, 7, 11), c = (x, y, z) => J(col, x, y, z, .1);
      v.blob(3.5, 2.8, 4.5, 2.5, 2.1, 3.7, (x, y, z) => (br && y < 3 && z > 3) ? J(br, x, y, z, .08) : c(x, y, z), .15, 4);
      v.blob(3.5, 4.2, 8, 1.6, 1.6, 1.6, c, 0, 5); v.set(3, 4, 10, 0xE0A040); v.set(3, 3, 10, 0xE0A040);   // head + beak
      v.set(2, 5, 9, 0x141010); v.set(4, 5, 9, 0x141010);
      v.box(3, 3, 0, 4, 4, 2, c); v.set(3, 3, 0, shadec(col, .7));                                       // tail
      const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(s); inner.add(obj(v, .5, { ox: 3.5, oy: 0, oz: 5.5 }));
      const wings = []; const sc = .5 * VS;
      for (const sd of [-1, 1]) {
        const w = new THREE.Group(); w.position.set(sd * 1.7 * sc, 3.2 * sc, -1.0 * sc);
        const wv = new Vox(8, 1, 6); wv.box(0, 0, 0, 7, 1, 5, (x, y, z) => J(shadec(col, .85 - x * .02), x, y, z, .12)); wv.box(7, 0, 1, 8, 1, 4, shadec(col, .6));
        const wo = obj(wv, .5, { ox: sd > 0 ? 0 : 8, oy: 0, oz: 2.5 }); w.add(wo); inner.add(w); wings.push([w, sd]);
      }
      g.userData.w = wings; return g;
    },
    duck(i) {
      const drake = !i, body = drake ? 0xE9E4D8 : 0x8A6A4E, head = drake ? 0x2E6A4A : 0x7A5A40, wing = drake ? 0xC9C2B2 : 0x6E5238;
      const v = new Vox(8, 9, 14);
      v.blob(4, 2.6, 6, 3.1, 2.3, 4.6, (x, y, z) => (y < 2 ? J(shadec(body, .85), x, y, z, .06) : J(body, x, y, z, .1)), .15, 6);
      v.box(1, 3, 3, 2, 5, 8, (x, y, z) => J(wing, x, y, z, .1)); v.box(6, 3, 3, 7, 5, 8, (x, y, z) => J(wing, x, y, z, .1));
      v.box(3, 3, 0, 5, 5, 2, J(body, 1, 1, 1, .1)); v.set(3, 5, 0, shadec(body, .9));                          // tail
      v.blob(4, 6, 10.5, 1.9, 1.9, 1.9, (x, y, z) => J(head, x, y, z, .1), 0, 7); v.box(3, 4, 10, 5, 7, 11, J(head, 3, 5, 10, .1));
      if (drake) v.box(2, 5, 10, 6, 6, 11, 0xF4F0E8);                                                       // white collar
      v.box(3, 5, 12, 5, 6, 14, 0xE8A040); v.set(3, 5, 14, 0xE8A040); v.set(2, 7, 11, 0x14100E); v.set(5, 7, 11, 0x14100E);
      const g = new THREE.Group(); g.add(obj(v, .5, { ox: 4, oy: 0, oz: 7 })); return g;
    },
    fish() {
      const v = new Vox(4, 7, 14), c = (x, y, z) => z > 8 ? J(0xE0B488, x, y, z, .08) : J(0xD8A070, x, y, z, .08);
      v.blob(2, 3, 7, 1.7, 2.6, 5.5, (x, y, z) => y < 2 ? J(0xF0DCC0, x, y, z, .06) : c(x, y, z), .1, 8);
      v.box(1, 1, 0, 3, 6, 1, J(0xC08050, 1, 1, 0, .1)); v.box(1, 2, 1, 3, 5, 2, J(0xC08050, 1, 2, 1, .1)); v.set(1, 6, 6, 0xB87848); v.set(1, 6, 5, 0xB87848);
      v.set(0, 4, 11, 0x14100E); v.set(3, 4, 11, 0x14100E); v.set(1, 5, 12, 0xFFFFFF);
      const g = new THREE.Group(); g.add(obj(v, .55, { ox: 2, oy: 3.5, oz: 7 })); return g;
    },
    // cave bat: returns the inner group b with b['w1'] / b['w-1'] wing pivot groups (game rotates .rotation.z). Own materials (hit flash)
    bat() {
      const b = new THREE.Group(), fur = 0x3E3046, mem = 0x5A4466;
      const v = new Vox(7, 8, 9);
      v.blob(3.5, 3, 4, 2.4, 2.3, 3.2, (x, y, z) => J(fur, x, y, z, .12), .15, 9); v.blob(3.5, 3.4, 7, 2.1, 2, 1.7, (x, y, z) => J(fur, x, y, z, .1), 0, 10);
      for (const x of [1, 5]) { v.set(x, 5, 6, J(fur, x, 5, 6, .1)); v.set(x, 6, 6, J(fur, x, 6, 6, .1)); v.set(x, 7, 6, shadec(fur, 1.2)); }
      v.set(1, 3, 8, 0xFFB040 | EM); v.set(5, 3, 8, 0xFFB040 | EM); v.set(2, 2, 8, 0xF4EEE0); v.set(4, 2, 8, 0xF4EEE0);
      b.add(obj(v, .55, { ox: 3.5, oy: 3.5, oz: 4.5, own: true }));
      for (const s of [-1, 1]) {
        const wp = new THREE.Group(); wp.position.set(s * .12, .02, 0);
        const wv = new Vox(14, 1, 12);
        for (let x = 0; x < 14; x++) { const zmax = Math.min(11, Math.floor(6 + x * .32)), zmin = (x < 3 ? 2 : x < 6 ? 3 : x < 9 ? 4 : 5) + (x % 4 === 3 ? 2 : 0) - (x === 13 ? 1 : 0);
          for (let z = zmin; z <= zmax; z++) { const bone = z === zmax || x === 4 || x === 8 || x === 12 || x === 0; wv.set(x, 0, z, J(bone ? 0x3E3046 : mem, x, 0, z, .12)); } }
        const wo = obj(wv, .55, { ox: s > 0 ? 0 : 14, oy: .5, oz: 6, own: true }); wp.add(wo); b.add(wp); b['w' + s] = wp;
      }
      return b;
    },
    // crab: returns {shell, legs} ready for the foe record; legs.children keep the original order (3 legs + claw per side, then 2 eyes)
    crab() {
      const shell = new THREE.Group(), legs = new THREE.Group(), rock = 0x7A6A5C;
      const v = new Vox(15, 9, 13);
      v.blob(7.5, 3.5, 6.5, 6.6, 3.4, 5.4, (x, y, z) => J(y > 4 ? mixc(rock, 0xB8B0A4, .25) : rock, x, y, z, .16), .3, 11);
      for (let i = 0; i < 9; i++) { const x = 3 + Math.floor(hash3(i, 1, 1) * 9), z = 3 + Math.floor(hash3(i, 2, 1) * 7); if (v.get(x, 6, z)) v.set(x, 6, z, J(0x9A9084, x, 6, z, .2)); }
      shell.add(obj(v, .45, { ox: 7.5, oy: 0, oz: 6.5, own: true }));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) { const lv = new Vox(8, 2, 2); lv.box(0, 0, 0, 8, 1, 1, J(0x5A4A3E, i, 1, 1, .15)); lv.box(6, 0, 0, 8, 2, 1, 0x4A3A2E); const l = obj(lv, .45, { ox: s > 0 ? 0 : 8, oy: .5, oz: .5, own: true }); l.position.set(s * .3, .12, -.18 + i * .18); const w = new THREE.Group(); w.add(l); w.position.copy(l.position); l.position.set(0, 0, 0); w.rotation.z = s * .5; legs.add(w); }
        const cv = new Vox(5, 4, 6); cv.box(1, 0, 0, 4, 3, 3, J(0x7A5A48, 1, 1, 1, .1)); cv.box(0, 0, 3, 2, 3, 6, 0x8A6A58); cv.box(3, 0, 3, 5, 3, 6, 0x8A6A58); cv.set(1, 1, 5, 0x5A3A2E); cv.set(3, 1, 5, 0x5A3A2E);
        const c = obj(cv, .5, { ox: 2.5, oy: 0, oz: 0, own: true }); c.position.set(s * .22, .1, .3); legs.add(c);
      }
      for (const s of [-1, 1]) { const e = obj((() => { const ev = new Vox(1, 3, 1); ev.box(0, 0, 0, 1, 2, 1, 0x4A3A2E); ev.set(0, 2, 0, 0xFFB040 | EM); return ev; })(), .6, { ox: .5, oy: 0, oz: .5, own: true }); e.position.set(s * .08, .3, .28); legs.add(e); }
      legs.visible = false; return { shell, legs };
    },
    // butterfly wing: flat pixel-art wing (root at x=0, extends +x) in the XZ plane, replacing the game's plane geometry
    wingGeo() {
      const rows = ['..XX..', '.XXXX.', 'XXXXXX', '.XXXX.', '..XX..'].map((r, i) => r), P = [], I = [], pix = .034; let n = 0;
      rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'X') { const x0 = i * pix, z0 = (j - 2) * pix; P.push(x0, 0, z0, x0 + pix, 0, z0, x0 + pix, 0, z0 + pix, x0, 0, z0 + pix); I.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
    },
  };
})();
