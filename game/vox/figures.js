// NOT LOADED: the smooth figures were turned down. Kept only as a starting point (skeleton and animation reuse) until the character style is chosen.
// Simple 3D figures for the trial look (?look=diorama): people and farm animals made of a few smooth, bevelled shapes with a faint woven texture.
// The voxel generators still build the skeleton and every animation; only the body mesh on that skeleton is replaced here.
// Units match the voxel rigs: 1 = 0.1 m, y up, facing +z, positions relative to the bone a shape belongs to.
'use strict';
(function () {
  const cloth = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), R = mulberry(12); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = 238 + ((x + y) % 2 ? 6 : -4) + (R() - .5) * 22 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 1, 1) } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.encoding = THREE.sRGBEncoding; return t })();
  const mat = new THREE.MeshStandardMaterial({ map: cloth, vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0 }); mat.skinning = true; mat.name = 'vox_char';

  function reskin(name, design) {
    const old = window.VOXGEN[name]; if (!old) return;
    window.VOXGEN[name] = () => {
      const r = old(); let body = null; r.scene.updateMatrixWorld(true); r.scene.traverse(o => { if (o.isSkinnedMesh && o.name === 'Body') body = o }); if (!body) return r;
      const at = {}, id = {}, p = [], n = [], c = [], u = [], s = [], ix = [], v = new THREE.Vector3();
      body.skeleton.bones.forEach((b, i) => { b.getWorldPosition(v); at[b.name] = [v.x * 10, v.y * 10, v.z * 10]; id[b.name] = i });
      const A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();
      const face = (bone, pts, cols) => {   // a flat polygon, wound so its normal points out
        const o = at[bone], base = p.length / 3; A.fromArray(pts[1]).sub(v.fromArray(pts[0])); B.fromArray(pts[2]).sub(v); N.crossVectors(A, B); if (N.lengthSq() < 1e-9 && pts[3]) { A.fromArray(pts[2]).sub(v); B.fromArray(pts[3]).sub(v); N.crossVectors(A, B) } N.normalize();
        const ax = Math.abs(N.x), ay = Math.abs(N.y), az = Math.abs(N.z);
        pts.forEach((q, i) => { p.push((q[0] + o[0]) / 10, (q[1] + o[1]) / 10, (q[2] + o[2]) / 10); n.push(N.x, N.y, N.z); c.push(...cols[i]); s.push(id[bone]); u.push((ax > ay && ax > az ? q[2] : q[0]) / 11, (ay > ax && ay > az ? q[2] : q[1]) / 11) });
        for (let i = 2; i < pts.length; i++) ix.push(base, base + i - 1, base + i) };
      const col = (h, f) => lin(shadec(h, f));
      const K = {
        at, has: b => id[b] !== undefined,
        // stacked rings with cut corners: rows of [y, half width, half depth, centre z, centre x], bottom to top; darker towards the bottom
        loft(bone, rows, color, o = {}) {
          const b = o.bevel === undefined ? .28 : o.bevel, ring = ([y, w, d, z = 0, x = 0]) => { const e = Math.min(w, d) * b; return [[-w, -d + e], [-w, d - e], [-w + e, d], [w - e, d], [w, d - e], [w, -d + e], [w - e, -d], [-w + e, -d]].map(q => [q[0] + x, y, q[1] + z]) };
          const R = rows.map(ring), y0 = rows[0][0], y1 = rows[rows.length - 1][0], lo = o.lo === undefined ? .84 : o.lo, sh = y => col(color, lo + (1.04 - lo) * (y - y0) / ((y1 - y0) || 1));
          for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; face(bone, [R[k][i], R[k][j], R[k + 1][j], R[k + 1][i]], [sh(rows[k][0]), sh(rows[k][0]), sh(rows[k + 1][0]), sh(rows[k + 1][0])]) }
          const T = R[R.length - 1], cT = col(color, 1.08), cB = col(color, lo * .85); face(bone, T, T.map(() => cT)); face(bone, R[0].slice().reverse(), T.map(() => cB)) },
        box(bone, x, y, z, w, h, d, color, o) { K.loft(bone, [[y - h / 2, w / 2, d / 2, z, x], [y + h / 2, w / 2, d / 2, z, x]], color, Object.assign({ bevel: .12, lo: .95 }, o)) },
        // an uneven patch of colour lying on a flank (k = side)
        patch(bone, k, x, y, z, h, d, color, seed) { const q = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, f = .72 + hash3(i, seed, 7) * .42; q.push([k * x, y + Math.sin(a) * h * f, z + Math.cos(a) * d * f]) } if (k > 0) q.reverse(); const cc = q.map(() => col(color, 1)); face(bone, q, cc); if (N.x * k < 0) throw new Error('patch faces inward') },
        // a tapering limb between two points
        limb(bone, a, b, r0, r1, color, squash = 1) {
          const D = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3().crossVectors(X, D).normalize(), ring = (c0, r) => [[-1, -.55], [-1, .55], [-.55, 1], [.55, 1], [1, .55], [1, -.55], [.55, -1], [-.55, -1]].map(q => [c0[0] + q[0] * r * squash, c0[1] + Z.y * q[1] * r, c0[2] + Z.z * q[1] * r]);
          const P = ring(a, r0), Q = ring(b, r1), c0 = col(color, .9), c1 = col(color, 1.03); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; face(bone, [P[i], P[j], Q[j], Q[i]], [c0, c0, c1, c1]) } face(bone, Q, Q.map(() => c1)); face(bone, P.slice().reverse(), P.map(() => c0)) },
      };
      design(K);
      const g = new THREE.BufferGeometry(), M = s.length, si = new Uint16Array(M * 4), sw = new Float32Array(M * 4); s.forEach((b, i) => { si[i * 4] = b; sw[i * 4] = 1 });
      for (const [k, a, z] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['uv', u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, z));
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(ix); g.computeBoundingBox(); g.computeBoundingSphere();
      body.geometry.dispose(); body.geometry = g; body.material = mat; return r } }

  // ================= people =================
  function person(K, o) {
    const { skin, tunic, hose, boots, hair, W, D } = o, sleeve = o.sleeve || tunic, a = o.arm || .85, T = K.loft;
    for (const s of ['l', 'r']) {
      T('upperleg' + s, [[-2.2, .82, .85], [.3, .95, 1.0]], hose); T('lowerleg' + s, [[-2.2, .72, .75], [.2, .82, .85]], hose);
      T('lowerleg' + s, [[-3, .92, 1.45, .45], [-2.45, .92, 1.35, .38], [-2.1, .86, .92], [-1.2, .95, .98]], boots);
      T('upperarm' + s, [[-3.1, a, a], [-.4, a * 1.12, a * 1.12], [.35, a * .85, a * .9]], sleeve);
      if (o.rolled) { T('lowerarm' + s, [[-3, a * .72, a * .72], [-.5, a * .82, a * .82]], skin); T('lowerarm' + s, [[-1.0, a * 1.12, a * 1.12], [.15, a * 1.1, a * 1.1]], shadec(sleeve, 1.06)) } else T('lowerarm' + s, [[-3, a * 1.12, a * 1.12], [.2, a, a]], sleeve);
      if (o.cuff) T('lowerarm' + s, [[-3.1, a * 1.22, a * 1.22], [-2.5, a * 1.2, a * 1.2]], o.cuff);
      T('wrist' + s, [[-1.0, a * .6, a * .72, .05], [.1, a * .72, a * .75]], skin);
    }
    const w = W / 2, d = D / 2, b = o.belly || 0, sh = Math.max(w, K.at.upperarml[0] - K.at.spine[0] - a * .5);   // shoulders reach the arms, whatever the skeleton's width
    if (o.robe) T('skirt', [[-4.1, w + 1.35, d + 1.2], [-3.6, w + 1.3, d + 1.15], [.9, w * .98, d * 1.02]], tunic, { lo: .74 });
    else T('spine', [[-2.3, w + .75, d + .75], [-1, w + .4, d + .42], [1, w * .92, d * .98]], tunic, { lo: .78 });
    if (o.hem) o.robe ? T('skirt', [[-4.18, w + 1.42, d + 1.27], [-3.5, w + 1.36, d + 1.21]], o.hem) : T('spine', [[-2.38, w + .82, d + .82], [-1.9, w + .74, d + .74]], o.hem);
    T('spine', [[.6, w * .94, d + b * .5, b * .5], [2.4, w * .98, d + b * .6, b * .6], [4.4, sh, d * 1.02], [5.8, sh * .97, d * .92], [6.3, w * .6, d * .66]], tunic);
    T('spine', [[.65, w + .12, d + .14 + b * .5, b * .5], [1.35, w + .12, d + .14 + b * .5, b * .5]], o.belt, { lo: .95 }); K.box('spine', 0, 1, d + .2 + b, .8, .75, .25, 0xC9A24A);
    if (o.apron) { const f = o.robe ? 1.15 : .75; T(o.robe ? 'skirt' : 'spine', [[o.robe ? -3.5 : -2.1, w * .82, .14, d + f + .02], [.7, w * .72, .14, d + .12 + b]], o.apron, { bevel: .5 }); T('spine', [[1.3, w * .66, .14, d + .1 + b * 1.05], [2.8, w * .66, .14, d + .08 + b * 1.1], [4.5, w * .52, .14, d + .1]], o.apron, { bevel: .5 }); for (const k of [-1, 1]) K.limb('spine', [k * w * .42, 4.4, d + .05], [k * w * .5, 6, d * .3], .2, .2, shadec(o.apron, .9)) }
    // head: one soft block, plain dark eyes, a hint of nose and cheeks
    T('head', [[-.5, .95, .95, -.2], [.4, 1.0, 1.0, -.2]], shadec(skin, .9)); T('head', [[0, 1.55, 1.6, .1], [.7, 2.15, 2.15], [3.4, 2.35, 2.3], [4.8, 2.1, 2.05]], skin, { lo: .94 });
    for (const k of [-1, 1]) { K.box('head', k * 1.0, 2.0, 2.27, .46, .92, .16, o.eyes || 0x2A1C18); K.box('head', k * 1.5, 1.15, 2.2, .62, .36, .1, mixc(skin, 0xD9705A, .38)); if (o.brows) K.box('head', k * 1.02, 2.95, 2.3, .85, .24, .2, o.brows) } K.box('head', 0, 1.45, 2.36, .5, .5, .42, mixc(skin, 0xC9715A, .2));
    if (hair) { T('head', [[3.0, 2.6, 2.1, -.62], [4.6, 2.72, 2.62, -.12], [5.5, 2.35, 2.25, -.15], [5.95, 1.5, 1.45, -.2]], hair, { lo: .9 }); T('head', [[.2, 2.35, .75, -1.95], [3.2, 2.62, .9, -1.85]], hair); }
    o.extra && o.extra(K, w, d);
  }
  const fringe = (K, h) => { K.loft('head', [[3.35, .95, .3, 2.2, -1.45], [4.9, 1.2, .42, 2.0, -1.3]], h, { lo: .95 }); K.loft('head', [[3.75, 1.35, .3, 2.2, .95], [4.95, 1.45, .42, 2.0, .95]], h, { lo: .95 }) };

  // the player: her own colours, cream tunic, brown apron, copper hair tied back with a green ribbon
  reskin('Rogue_slim', K => person(K, { skin: 0xEBC9A8, tunic: 0xDCCDAE, hose: 0x54402F, boots: 0x3D2B1F, hair: 0xB4522B, W: 4.2, D: 3, arm: .72, rolled: true, belt: 0x4E3826, apron: 0x7A5434, brows: 0xA05A34, hem: 0xB9A47E,
    extra: (K) => { const h = 0xB4522B; fringe(K, h); for (const k of [-1, 1]) { K.loft('head', [[.5, .34, .85, -.35, k * 2.4], [3.6, .42, 1.15, -.2, k * 2.42]], h); K.loft('head', [[-1.7, .2, .22, 1.75, k * 2.05], [-.6, .42, .4, 1.7, k * 2.2], [1.4, .4, .5, 1.5, k * 2.45], [3.8, .42, .75, 1.35, k * 2.4]], h, { lo: .8 }) }
      K.loft('head', [[.2, 1.0, .75, -2.75], [.9, 1.05, .8, -2.75]], 0x7E9A5A, { lo: 1 }); K.loft('head', [[-3.4, .45, .4, -3.0], [-2.2, 1.0, .75, -3.05], [.3, .9, .7, -2.8]], h, { lo: .8 }) } }));
  // Old Wren: hooded plum robe, long white beard, staff
  reskin('vMage', K => person(K, { skin: 0xEBC29C, tunic: 0x6A5A7C, sleeve: 0x64567A, cuff: 0x8C7CA0, hose: 0x4A4036, boots: 0x33261C, hair: 0xC9C4BC, W: 6, D: 4, robe: true, hem: 0x4C405E, belt: 0xA8946C, brows: 0xE6E2DE,
    extra: (K) => { const h = 0x72627F; K.loft('head', [[-1.6, 3.7, 2.7, -.3], [-.6, 3.2, 2.5, -.4], [.3, 2.3, 1.9, -.7]], h); for (const k of [-1, 1]) K.loft('head', [[-.4, .45, 1.9, -.3, k * 2.62], [4.4, .5, 2.15, -.1, k * 2.72]], h); K.loft('head', [[-.4, 2.7, .55, -2.5], [4.6, 2.9, .65, -2.45]], h); K.loft('head', [[4.2, 3.15, 2.75, -.25], [5.5, 2.85, 2.55, -.4], [6.4, 1.7, 1.7, -.9], [6.9, .7, .8, -1.7]], h, { lo: .95 });
      K.loft('head', [[-3.6, .4, .3, 2.0], [-2.2, 1.05, .5, 2.0], [-.2, 1.7, .55, 1.95], [.85, 1.95, .4, 1.95]], 0xE2DED6, { lo: .92 }); K.box('head', 0, 1.0, 2.42, 1.7, .4, .3, 0xEDE9E1);
      if (K.has('staff')) { K.loft('staff', [[0, .32, .32], [17.5, .38, .38]], 0x6B4A2E); K.limb('staff', [0, 17.3, 0], [0, 19.2, 1.2], .45, .35, 0x7A5A38); K.limb('staff', [0, 19.2, 1.2], [0, 18.2, 2.0], .35, .28, 0x7A5A38) } } }));
  // Bram the miller: broad, floury, soft red cap
  reskin('vKnight', K => person(K, { skin: 0xD9A47C, tunic: 0xE6DCC4, hose: 0x7A5C3A, boots: 0x3D2B1F, hair: 0x7E5230, W: 7.6, D: 4.2, arm: 1.05, rolled: true, belly: .9, belt: 0x5A4228, apron: 0xC9BC9C, brows: 0x6A4A28,
    extra: (K) => { const c = 0x8E4030; K.loft('head', [[4.0, 2.85, 2.8, -.05], [4.7, 2.95, 2.9, -.05]], shadec(c, .8)); K.loft('head', [[4.6, 3.2, 3.1, -.1], [5.4, 3.35, 3.2, -.2], [6.2, 2.3, 2.2, -.4]], c); K.loft('head', [[.3, 1.6, .3, 2.2], [.95, 1.75, .3, 2.25]], 0x7E5230) } }));
  // Ada the mason: russet dress, linen coif, long braid, hammer on her belt
  reskin('vBarbarian', K => person(K, { skin: 0xC98F69, tunic: 0xA05A38, hose: 0x4A3A2A, boots: 0x33261C, hair: 0, W: 5.6, D: 3.8, robe: true, rolled: true, hem: 0x6E3A22, belt: 0x3A2A1E, apron: 0x7A5838, brows: 0x4A3220,
    extra: (K, w) => { const c = 0xE4DAC2; K.loft('head', [[3.1, 2.62, 2.3, -.45], [4.6, 2.72, 2.6, -.1], [5.5, 2.3, 2.2, -.25], [5.9, 1.4, 1.4, -.4]], c, { lo: .92 }); K.loft('head', [[-.1, 2.1, .7, -1.9], [3.3, 2.62, .85, -1.85]], c); for (const k of [-1, 1]) K.loft('head', [[.2, .3, 1.0, -.6, k * 2.3], [4, .36, 1.7, -.2, k * 2.42]], c); K.loft('head', [[3.7, 1.9, .25, 2.2], [4.3, 2.0, .3, 2.2]], 0x7A4A2A);
      K.loft('head', [[-5.4, .35, .3, -2.5], [-4.6, .55, .5, -2.55], [.2, .7, .6, -2.4]], 0x7A4A2A); K.box('head', 0, -4.7, -2.55, 1.25, .4, 1.15, 0x8A3B2A); K.box('spine', w + .5, -.6, .4, .4, 3.4, .4, 0x7A5A38); K.box('spine', w + .55, -2.2, .4, .9, .9, 2.0, 0x7E828A) } }));

  // ================= farm animals =================
  const quad = (name, o) => reskin(name, K => {
    const P = K.at, B = P.Body, rel = (b, q) => [q[0] - P[b][0], q[1] - P[b][1], q[2] - P[b][2]], T = K.loft, [w, h, l] = o.body;
    T('Body', [[-h, w * .62, l * .80], [-h * .55, w * .95, l * .95], [h * .35, w, l], [h * .8, w * .82, l * .93], [h, w * .5, l * .8]], o.coat, { bevel: .5, lo: .78 });
    K.limb('Neck1', [0, -1.0, -1.4], rel('Neck1', P.Neck2), o.neck[0], o.neck[1], o.coat, .82); K.limb('Neck2', [0, -.4, -.3], [P.Head[0] - P.Neck2[0], P.Head[1] - P.Neck2[1] + .6, P.Head[2] - P.Neck2[2] + .6], o.neck[1], o.neck[2], o.coat, .82);
    for (const s of ['FrontUpperLegL', 'FrontUpperLegR', 'BackUpperLegL', 'BackUpperLegR']) { const y = P[s][1], f = s[0] === 'F' ? 1 : 1.25; T(s, [[-y, o.leg, o.leg * 1.1, .1], [-y + .9, o.leg * .95, o.leg]], o.hoof); T(s, [[-y + .9, o.leg * .85, o.leg * .9], [-y * .45, o.leg * .9, o.leg], [1.4, o.leg * 1.15, o.leg * 1.4 * f]], o.legs || o.coat) }
    K.limb('Tail1', [0, .4, .6], rel('Tail1', P.Tail2), .5, .4, o.tail || o.coat); K.limb('Tail2', [0, .3, 0], [0, -(o.tuft || 2.4), -.5], .45, o.tuftR || .8, o.mane || o.coat);
    o.extra(K, rel) });
  const eyes = (K, x, y, z) => { for (const k of [-1, 1]) K.box('Head', k * x, y, z, .22, .75, .7, 0x1E1614) };
  const ears = (K, l, w, c, out) => { for (const [n, k] of [['EarL', 1], ['EarR', -1]]) K.limb(n, [0, -.3, 0], [k * out, l, -.1], w, w * .5, c, .7) };
  quad('Cow', { coat: 0xE9E1D2, body: [4.1, 3.5, 7.9], neck: [2.9, 2.4, 2.1], leg: 1.05, hoof: 0x3A2E28, mane: 0x3A3029, tuft: 2.6, tuftR: .7, extra: K => {
    const b = 0x4A3A30; for (const [k, y, z, h, d, q] of [[1, -.1, 3.0, 1.25, 2.3, 1], [1, -.3, -3.6, 1.1, 1.7, 2], [-1, -.2, -1.2, 1.3, 2.6, 3], [-1, 0, 4.6, 1.0, 1.4, 4]]) K.patch('Body', k, 4.16, y, z, h, d, b, q); K.loft('Body', [[3.4, 1.7, 2.6, -2, .2], [3.56, 1.6, 2.5, -2, .2]], b, { bevel: .7, lo: 1 });
    K.loft('Head', [[-2.3, 1.7, 1.6, 4.7], [-.6, 2.0, 2.0, 4.3], [.3, 1.7, 1.5, 4.0]], 0xE8C4B4); K.loft('Head', [[-2, 1.9, 2.0, 2.2], [0, 2.4, 2.5, 2.0], [2.6, 2.1, 2.0, 1.4]], 0xE9E1D2); K.loft('Head', [[1.2, 2.45, 1.8, 1.1], [2.85, 2.0, 1.7, 1.1]], b); eyes(K, 2.38, .7, 2.9); ears(K, -.1, .75, b, 1.6); for (const k of [-1, 1]) { K.limb('Head', [k * 1.6, 2.6, .8], [k * 2.8, 4.1, .9], .5, .18, 0xE8DCC0); K.box('Head', k * .8, -.9, 6.25, .4, .4, .2, 0x7A4A48) } K.loft('Body', [[-4.4, 1.2, 1.2, -5], [-2.9, 1.7, 1.7, -5]], 0xE0ACA0) } });
  quad('Alpaca', { coat: 0xE2D2B2, body: [3.9, 3.9, 6.0], neck: [2.5, 2.1, 2.0], leg: 1.0, legs: 0xD4C19C, hoof: 0x6E5A44, tuft: 1.2, tuftR: .8, extra: K => { K.loft('Head', [[-.4, 1.6, 1.8, .9], [1.6, 2.0, 2.1, .7], [3.4, 1.5, 1.6, .4], [4.1, .8, .9, .3]], 0xEADCC0); K.loft('Head', [[-.3, 1.0, 1.0, 3.2], [1.1, 1.05, 1.1, 3.0]], 0xCDB994); eyes(K, 1.9, 1.5, 1.9); ears(K, 2.4, .5, 0xBCA47C, .4) } });
  quad('Donkey', { coat: 0x8C8782, body: [3.3, 3.0, 7.0], neck: [2.4, 1.9, 1.7], leg: .9, legs: 0xA39C94, hoof: 0x2E2A2A, mane: 0x4A4446, extra: K => { K.loft('Head', [[-3.7, 1.35, 1.6, 5.2], [-1.6, 1.5, 1.8, 4.2]], 0xCFC6B8); K.loft('Head', [[-1.9, 1.55, 2.1, 3.2], [.2, 1.8, 2.2, 1.9], [2.2, 1.45, 1.6, 1.0]], 0x8C8782); eyes(K, 1.75, .5, 2.3); ears(K, 4.6, .75, 0x7C7672, .7); K.limb('Neck1', [0, .6, -2.6], [0, 4.4, -.6], .6, .6, 0x4A4446, .7); K.limb('Neck2', [0, .6, -1.9], [0, 4.2, -.2], .6, .5, 0x4A4446, .7); K.box('Body', 0, 2.95, -1, .7, .3, 10, 0x4A4446) } });
  quad('Horse', { coat: 0x9C5632, body: [3.6, 3.6, 8.2], neck: [3.0, 2.3, 1.9], leg: 1.0, hoof: 0x2E2220, mane: 0x3E281C, tail: 0x3E281C, tuft: 6, tuftR: .9, extra: K => { K.loft('Head', [[-6.0, 1.3, 1.5, 7.2], [-3.4, 1.5, 1.7, 5.6]], 0x7E442A); K.loft('Head', [[-3.9, 1.5, 1.9, 5.0], [-.4, 1.75, 2.5, 2.8], [3.0, 1.5, 1.8, 1.0]], 0x9C5632); K.limb('Head', [0, -3.6, 6.9], [0, 2.2, 3.2], .5, .6, 0xEDE6D8); eyes(K, 1.72, .9, 2.3); ears(K, 2.4, .6, 0x9C5632, .3); K.limb('Neck1', [0, 1, -3], [0, 6, -.6], .8, .8, 0x3E281C, .7); K.limb('Neck2', [0, 0, -2.4], [0, 5.4, -.6], .8, .7, 0x3E281C, .7) } });
})();
