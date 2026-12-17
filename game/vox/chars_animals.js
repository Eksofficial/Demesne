// Voxel farm animals: Cow, Alpaca, Donkey, Horse. One SkinnedMesh each, bones + clips named like the Quaternius glb rigs
// (clips: Idle, Idle_2, Idle_Headlow, Eating, Walk, Gallop, Jump_toIdle). Faces +Z, origin at the centre of the feet.
'use strict';
(function () {
  const { mkRig, makeClips, J, es, seg, TAU } = VOXRIG;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t;

  // build a rig in GRID coordinates: every part is a full-size grid whose voxels sit where they belong on the animal; bones are placed by grid position.
  function quadRig(W, H, D, cx, zc) {
    const R = mkRig(), G = { root: [cx, 0, zc] };
    R.bone('root', null, 0, 0, 0);
    R.B = (name, parent, gx, gy, gz) => { const p = G[parent]; R.bone(name, parent, gx - p[0], gy - p[1], gz - p[2]); G[name] = [gx, gy, gz]; };
    R.P = (bone, fn, jit) => { const v = new Vox(W, H, D); fn(v); R.part(bone, v, G[bone], jit === undefined ? .06 : jit); };
    R.G = G; R.W = W; R.H = H; R.D = D; R.cx = cx; R.zc = zc;
    return R;
  }
  const spots = (x, y, z, seed, n, rmin, rmax, box) => {   // blobby patches inside box [x0,x1,y0,y1,z0,z1]
    for (let i = 0; i < n; i++) {
      const px = lerp(box[0], box[1], hash3(i, seed, 1)), py = lerp(box[2], box[3], hash3(i, seed, 2)), pz = lerp(box[4], box[5], hash3(i, seed, 3)), r = lerp(rmin, rmax, hash3(i, seed, 4));
      if (((x - px) / (r * .9)) ** 2 + ((y - py) / (r * 1.2)) ** 2 + ((z - pz) / (r * 1.2)) ** 2 < 1) return true;
    }
    return false;
  };

  // generic quadruped clips. sp: {amp (walk), gamp (gallop), lh (leg length), neckLow (eat/headlow neck angles), tail, dur:{...}}
  function quadClips(R, sp) {
    const d = Object.assign({ Idle: 3.33, Idle_2: 3.33, Idle_Headlow: 3.33, Eating: 6.0, Walk: 1.17, Gallop: .58, Jump_toIdle: 1.71 }, sp.dur || {});
    const defs = [], AD = (name, fn) => defs.push({ name, dur: d[name], fn });
    const nk = sp.neck || [1, 1];           // how much each neck segment bends
    const common = (S, u, br) => {
      S('Body', { py: br * .1 });
      S('Neck1', { ry: sin(TAU * u) * .1, rx: sin(TAU * u + 1) * .03 }); S('Neck2', { ry: sin(TAU * u + .6) * .1, rx: sin(TAU * 2 * u) * .03 });
      S('Head', { ry: sin(TAU * u + 1.2) * .12, rx: sin(TAU * u * 2 + .5) * .04 });
      S('Tail1', { ry: sin(TAU * 2 * u) * .3, rx: sp.tail || 0 }); S('Tail2', { ry: sin(TAU * 2 * u - .8) * .35 });
      S('EarL', { rz: .1 + (sin(TAU * 3 * u) > .93 ? .5 : 0) * 1, rx: 0 }); S('EarR', { rz: -.1 - (sin(TAU * 3 * u + 2) > .93 ? .5 : 0) * 1 });
    };
    AD('Idle', (u, S) => { common(S, u, sin(TAU * u)); });
    AD('Idle_2', (u, S) => {
      common(S, u, sin(TAU * u));
      const turn = sin(TAU * u), paw = es(u, .45, .55) * (1 - es(u, .55, .65)) + es(u, .7, .75) * (1 - es(u, .75, .8));
      S('Neck1', { ry: turn * .5, rx: -.05 }); S('Neck2', { ry: turn * .5, rx: -.05 }); S('Head', { ry: -turn * .2, rx: .05 });
      S('FrontUpperLegL', { rx: -.7 * paw }); S('EarL', { rz: .25 + .3 * abs(sin(TAU * 4 * u)) * es(u, .2, .3), rx: -.2 }); S('EarR', { rz: -.25 });
    });
    AD('Idle_Headlow', (u, S) => {
      common(S, u, sin(TAU * u)); S('Neck1', { rx: .5 * nk[0] + sin(TAU * u) * .03, ry: sin(TAU * u) * .15 }); S('Neck2', { rx: .4 * nk[1], ry: sin(TAU * u + 1) * .1 }); S('Head', { rx: .25 + sin(TAU * 2 * u) * .03 });
      S('EarL', { rz: .35, rx: .1 }); S('EarR', { rz: -.35, rx: .1 });
    });
    AD('Eating', (u, S) => {
      common(S, u, sin(TAU * u * 2));
      const down = es(u, .04, .16) * (1 - es(u, .44, .5)) + es(u, .54, .64) * (1 - es(u, .92, .98)), chew = sin(TAU * 18 * u) * .07 * down;
      S('Neck1', { rx: (.7 * nk[0]) * down - .04, ry: sin(TAU * u) * .08 }); S('Neck2', { rx: (.6 * nk[1]) * down, ry: sin(TAU * u) * .05 }); S('Head', { rx: .35 * down + chew });
      S('Body', { py: -.2 * down + sin(TAU * u * 2) * .06, rx: .03 * down });
      S('EarL', { rz: .2 + chew * 2 }); S('EarR', { rz: -.2 - chew * 2 });
    });
    AD('Walk', (u, S) => {
      const ph = TAU * u, s = sin(ph), a = .55 * (sp.amp || 1);
      S('FrontUpperLegL', { rx: s * a }); S('BackUpperLegR', { rx: s * a }); S('FrontUpperLegR', { rx: -s * a }); S('BackUpperLegL', { rx: -s * a });
      S('Body', { py: abs(cos(ph)) * -.25 + .15, rz: s * .025, rx: cos(ph * 2) * .015 });
      S('Neck1', { rx: sin(ph * 2 + .8) * .05 + .04, ry: s * .06 }); S('Neck2', { rx: sin(ph * 2 + 1.2) * .05, ry: -s * .05 }); S('Head', { rx: sin(ph * 2 + 1.6) * .06 });
      S('Tail1', { ry: s * .35, rx: sp.tail || 0 }); S('Tail2', { ry: sin(ph - .8) * .4 });
      S('EarL', { rz: .12 + s * .05 }); S('EarR', { rz: -.12 - s * .05 });
    });
    AD('Gallop', (u, S) => {
      const ph = TAU * u, s = sin(ph), a = 1.0 * (sp.gamp || 1);
      S('FrontUpperLegL', { rx: s * a }); S('FrontUpperLegR', { rx: sin(ph - .35) * a }); S('BackUpperLegL', { rx: sin(ph + 2.5) * a }); S('BackUpperLegR', { rx: sin(ph + 2.15) * a });
      S('Body', { py: (sin(ph + 1.2) * .5 + .5) * (sp.lh || 5) * .22 - .15, rx: sin(ph + .4) * .12 });
      S('Neck1', { rx: -.25 + sin(ph + 1.2) * .1 }); S('Neck2', { rx: -.1 + sin(ph + 1.6) * .08 }); S('Head', { rx: .05 + sin(ph + 2) * .05 });
      S('Tail1', { rx: -.5 + sin(ph) * .2, ry: 0 }); S('Tail2', { rx: -.25 });
      S('EarL', { rx: -.5, rz: .2 }); S('EarR', { rx: -.5, rz: -.2 });
    });
    AD('Jump_toIdle', (u, S) => {
      const crouch = es(u, 0, .22) * (1 - es(u, .22, .3)), air = es(u, .22, .4) * (1 - es(u, .62, .8)), land = es(u, .8, .86) * (1 - es(u, .86, 1));
      S('Body', { py: -1.2 * crouch + (sp.lh || 5) * .9 * air - .8 * land, rx: -.2 * air + .15 * crouch });
      for (const n of ['FrontUpperLegL', 'FrontUpperLegR']) S(n, { rx: -.9 * air - .3 * crouch });
      for (const n of ['BackUpperLegL', 'BackUpperLegR']) S(n, { rx: .7 * air + .2 * crouch });
      S('Neck1', { rx: -.3 * air + .2 * crouch + .1 * land }); S('Neck2', { rx: -.15 * air }); S('Head', { rx: -.1 * air });
      S('Tail1', { rx: -.6 * air }); S('EarL', { rz: .3 + .3 * air }); S('EarR', { rz: -.3 - .3 * air });
    });
    return makeClips(R, defs, 24);
  }
  const finish = (R, sp) => ({ scene: R.build(), anims: quadClips(R, sp) });
  const dark = c => shadec(c, .72);

  // shared leg builder: 2x(LH)x2 leg from pivot grid pos; colour fn(y) -> colour
  function legGrid(v, gx, gz, lh, col, hoof, w) {
    w = w || 2;
    const x0 = Math.round(gx - w / 2), z0 = Math.round(gz - w / 2);
    v.box(x0, 0, z0, x0 + w, lh, z0 + w, (x, y, z) => y < 1 ? J(hoof, x, y, z, .12) : J(col(y), x, y, z, .12));
  }

  // ------------------------------------------------------------------ COW (target 15 voxels tall)
  VOX.reg('Cow', () => {
    const W = 15, H = 18, D = 30, cx = 7.5, zc = 14, LH = 5, R = quadRig(W, H, D, cx, zc);
    R.B('Body', 'root', cx, 8.5, 14); R.B('Neck1', 'Body', cx, 10.5, 19.5); R.B('Neck2', 'Neck1', cx, 10.2, 21.8); R.B('Head', 'Neck2', cx, 10.2, 22.8);
    R.B('EarL', 'Head', cx + 2.8, 12.3, 24.5); R.B('EarR', 'Head', cx - 2.8, 12.3, 24.5); R.B('Tail1', 'Body', cx, 11.6, 5.8); R.B('Tail2', 'Tail1', cx, 8.4, 5);
    const legs = [['FrontUpperLegL', 10, 19], ['FrontUpperLegR', 5, 19], ['BackUpperLegL', 10, 8.5], ['BackUpperLegR', 5, 8.5]];
    for (const [n, gx, gz] of legs) R.B(n, 'root', gx, LH, gz);
    const WH = 0xF0ECE4, BK = 0x2B2724, PK = 0xE9B4AA, HORN = 0xE8DCC0;
    const coat = (x, y, z) => spots(x, y, z, 5, 7, 1.8, 3.1, [3, 12, 5, 12.5, 4, 22]) ? J(BK, x, y, z, .16) : J(WH, x, y, z, .06);
    R.P('Body', v => {
      v.blob(cx, 8.7, 13.5, 4.3, 3.7, 8.2, (x, y, z, d) => y < 6 && z < 11 && z > 6 && Math.abs(x - cx + .5) < 2 && y < 5.5 ? J(PK, x, y, z, .08) : coat(x, y, z), .22, 21);
      v.blob(cx, 6.4, 7.8, 1.9, 1.1, 1.8, (x, y, z) => J(PK, x, y, z, .08), 0, 22);                                      // udder
      v.box(6, 9, 20, 10, 13, 22, coat);                                                                                 // shoulder hump into the neck
    });
    R.P('Neck1', v => { v.blob(cx, 10.5, 20.5, 2.7, 2.7, 2.0, coat, .1, 23); });
    R.P('Neck2', v => { v.blob(cx, 10.4, 22.6, 2.4, 2.4, 1.6, (x, y, z) => J(WH, x, y, z, .06), .1, 24); });
    R.P('Head', v => {
      v.box(5, 8, 23, 10, 13, 27, (x, y, z) => J(y > 11 && ((x + z) & 1) ? BK : WH, x, y, z, .06));
      v.box(5, 12, 22, 10, 13, 27, (x, y, z) => J(BK, x, y, z, .1));                                                       // dark forehead patch
      v.box(5, 8, 27, 10, 11, 29, (x, y, z) => J(0xF2D6CC, x, y, z, .05));                                                       // muzzle
      v.set(6, 9, 28, 0x6A3A40); v.set(8, 9, 28, 0x6A3A40);                                                               // nostrils
      for (const x of [4, 10]) { v.set(x, 11, 24, 0x141010); v.set(x, 11, 25, 0xFFFFFF); }                               // eyes on the sides
      for (const [x, k] of [[4, -1], [10, 1]]) { v.set(x, 13, 23, HORN); v.set(x + k, 13, 23, HORN); v.set(x + k, 14, 23, HORN); }
    });
    for (const [n, k] of [['EarL', 1], ['EarR', -1]]) R.P(n, v => { const x = cx + k * 3.3; v.box(Math.round(x - .5) + (k > 0 ? 0 : 0), 12, 23, Math.round(x - .5) + 2, 13, 25, (x2, y, z) => J(BK, x2, y, z, .1)); });
    R.P('Tail1', v => { v.box(7, 6, 5, 8, 12, 6, (x, y, z) => J(WH, x, y, z, .06)); });
    R.P('Tail2', v => { v.box(7, 3, 4, 8, 6, 6, (x, y, z) => J(BK, x, y, z, .14)); });
    for (const [n, gx, gz] of legs) R.P(n, v => legGrid(v, gx, gz, LH, y => y > 3 && ((n.includes('Left') || true) && y > 4) ? BK : WH, 0x3A2E28));
    return finish(R, { amp: .9, lh: LH, tail: .05, neck: [.7, .7] });
  });

  // ------------------------------------------------------------------ ALPACA (target 17 tall)
  VOX.reg('Alpaca', () => {
    const W = 13, H = 20, D = 24, cx = 6.5, zc = 10, LH = 5, R = quadRig(W, H, D, cx, zc);
    R.B('Body', 'root', cx, 9, 10); R.B('Neck1', 'Body', cx, 11, 14); R.B('Neck2', 'Neck1', cx, 14, 15); R.B('Head', 'Neck2', cx, 16, 15.5);
    R.B('EarL', 'Head', cx + 1.6, 18, 15.5); R.B('EarR', 'Head', cx - 1.6, 18, 15.5); R.B('Tail1', 'Body', cx, 11, 4); R.B('Tail2', 'Tail1', cx, 10, 3.5);
    const legs = [['FrontUpperLegL', 8, 14], ['FrontUpperLegR', 5, 14], ['BackUpperLegL', 8, 6], ['BackUpperLegR', 5, 6]];
    for (const [n, gx, gz] of legs) R.B(n, 'root', gx, LH, gz);
    const FL = 0xE9DCC2, FD = 0xC9B48E, DK = 0x6E5A44;
    const fluff = (x, y, z) => J(hash3(x, y, z) < .25 ? FD : FL, x, y, z, .14);
    R.P('Body', v => { v.blob(cx, 9, 10, 3.9, 3.7, 6.1, fluff, .5, 31); v.blob(cx, 11.2, 8, 2.4, 1.2, 3, fluff, .6, 32); });
    R.P('Neck1', v => { v.box(5, 11, 13, 8, 15, 16, (x, y, z) => J(FL, x, y, z, .1)); v.blob(cx, 12.5, 14.3, 2.5, 2.4, 2, fluff, .3, 33); });
    R.P('Neck2', v => { v.box(5, 14, 14, 8, 17, 17, (x, y, z) => J(FL, x, y, z, .1)); v.blob(cx, 15.5, 15.2, 2.1, 1.6, 1.8, fluff, .3, 34); });
    R.P('Head', v => {
      v.box(5, 16, 14, 8, 19, 18, (x, y, z) => J(FL, x, y, z, .08)); v.box(5, 17, 18, 8, 19, 20, (x, y, z) => J(0xD8C8A8, x, y, z, .06));   // head + snout
      v.box(5, 19, 13, 8, 20, 17, fluff); v.set(6, 20, 14, fluff(6, 20, 14)); v.set(7, 20, 15, fluff(7, 20, 15));            // topknot
      v.set(6, 17, 19, 0x3A2A24); v.set(7, 17, 19, 0x3A2A24); v.set(6, 17, 20, 0xE0A0A0);                                    // nose + mouth
      for (const x of [4, 8]) { v.set(x, 18, 16, 0x141010); v.set(x, 18, 17, 0xFFFFFF); }
    });
    for (const [n, k] of [['EarL', 1], ['EarR', -1]]) R.P(n, v => { const x = Math.round(cx + k * 1.6 - .5 + (k > 0 ? 0 : -.0)); v.box(x, 19, 15, x + 1, 22, 16, (x2, y, z) => J(y > 20 ? DK : FD, x2, y, z, .1)); });
    R.P('Tail1', v => { v.box(6, 9, 3, 8, 12, 5, fluff); }); R.P('Tail2', v => { v.box(6, 8, 2, 8, 9, 4, fluff); });
    for (const [n, gx, gz] of legs) R.P(n, v => legGrid(v, gx, gz, LH, y => y > 2 ? FL : FD, DK));
    return finish(R, { amp: 1, lh: LH, tail: .15, neck: [.45, .6], dur: { Idle: 4.17, Idle_2: 4.17, Idle_Headlow: 4.17, Eating: 7.5, Walk: 1.46, Gallop: .67, Jump_toIdle: 1.92 } });
  });

  // ------------------------------------------------------------------ DONKEY (target 14.5 tall)
  // a tapering tube of blobs between two grid points: used for necks
  function tube(v, p0, p1, r0, r1, col, seed, n) {
    n = n || 6; for (let i = 0; i <= n; i++) { const t = i / n, r = lerp(r0, r1, t); v.blob(lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t), lerp(p0[2], p1[2], t), r, r * 1.05, r * 1.0, col, .12, seed + i); }
  }
  VOX.reg('Donkey', () => {
    const W = 13, H = 25, D = 28, cx = 6.5, zc = 11, LH = 5, R = quadRig(W, H, D, cx, zc);
    R.B('Body', 'root', cx, 8, 11); R.B('Neck1', 'Body', cx, 10, 16); R.B('Neck2', 'Neck1', cx, 13, 18); R.B('Head', 'Neck2', cx, 15.5, 19.5);
    R.B('EarL', 'Head', cx + 1.5, 18, 19.5); R.B('EarR', 'Head', cx - 1.5, 18, 19.5); R.B('Tail1', 'Body', cx, 10, 4.5); R.B('Tail2', 'Tail1', cx, 7, 4);
    const legs = [['FrontUpperLegL', 8, 15.5], ['FrontUpperLegR', 5, 15.5], ['BackUpperLegL', 8, 6.5], ['BackUpperLegR', 5, 6.5]];
    for (const [n, gx, gz] of legs) R.B(n, 'root', gx, LH, gz);
    const GR = 0x8A8A90, LT = 0xC9C4B8, DK = 0x4A4A50;
    const coat = (x, y, z) => J(y < 7 && y > 4 ? mixc(GR, LT, .7) : GR, x, y, z, .1);
    R.P('Body', v => {
      v.blob(cx, 8.3, 11, 3.5, 3.1, 7.3, (x, y, z) => (z > 14 && z < 16 && y > 9) || (y > 10.6 && abs(x - cx + .5) < 1) ? J(DK, x, y, z, .08) : coat(x, y, z), .2, 41);
      v.blob(cx, 8.6, 15.5, 3.3, 3.2, 2.6, coat, .12, 44);                                                                                   // chest
    });
    R.P('Neck1', v => { tube(v, [cx, 9.6, 15.5], [cx, 13.2, 18], 2.7, 2.2, (x, y, z) => J(y > 11.5 && abs(x - cx + .5) < 1 ? DK : GR, x, y, z, .1), 60, 5); });
    R.P('Neck2', v => { tube(v, [cx, 13.4, 18], [cx, 15.8, 19.2], 2.1, 1.9, (x, y, z) => J(abs(x - cx + .5) < 1 && z < 19 ? DK : GR, x, y, z, .1), 70, 3); });
    R.P('Head', v => {
      v.box(5, 14, 19, 8, 18, 23, (x, y, z) => J(GR, x, y, z, .08));                                             // skull
      v.box(5, 12, 23, 8, 16, 26, (x, y, z) => J(LT, x, y, z, .06));                                             // long pale muzzle
      v.box(5, 11, 25, 8, 14, 27, (x, y, z) => J(y < 13 ? DK : LT, x, y, z, .06));                              // nose and lips
      v.set(6, 12, 27, 0x2A2224); v.set(5, 13, 26, 0x2A2224); v.set(7, 13, 26, 0x2A2224);                         // nostrils
      for (const x of [4, 8]) { v.set(x, 16, 21, 0x141010); v.set(x, 16, 22, 0xFFFFFF); }                          // eyes
      for (let z = 19; z < 22; z++) v.set(6, 18, z, J(DK, 6, 18, z, .1));                                        // forelock
    });
    for (const [n, k] of [['EarL', 1], ['EarR', -1]]) R.P(n, v => { const x = Math.round(cx + k * 1.6 - .5); v.box(x, 18, 19, x + 1, 24, 21, (x2, y, z) => J(y > 22 ? DK : GR, x2, y, z, .1)); v.box(x, 19, 20, x + 1, 22, 21, (x2, y, z) => J(0xD8B8B0, x2, y, z, .06)); });
    R.P('Tail1', v => { v.box(6, 7, 3, 7, 11, 5, (x, y, z) => J(GR, x, y, z, .08)); }); R.P('Tail2', v => { v.box(6, 4, 3, 7, 8, 5, (x, y, z) => J(DK, x, y, z, .14)); });
    for (const [n, gx, gz] of legs) R.P(n, v => legGrid(v, gx, gz, LH, y => y > 2 ? GR : LT, 0x2E2A2A));
    return finish(R, { amp: .95, lh: LH, tail: .1, neck: [.6, .6] });
  });

  // ------------------------------------------------------------------ HORSE (a long arched neck, head carried down and forward)
  VOX.reg('Horse', () => {
    const W = 13, H = 31, D = 36, cx = 6.5, zc = 13, LH = 8, R = quadRig(W, H, D, cx, zc);
    R.B('Body', 'root', cx, 12, 13); R.B('Neck1', 'Body', cx, 14, 18.5); R.B('Neck2', 'Neck1', cx, 19.5, 21.5); R.B('Head', 'Neck2', cx, 23.5, 23.5);
    R.B('EarL', 'Head', cx + 1.2, 27.5, 23.5); R.B('EarR', 'Head', cx - 1.2, 27.5, 23.5); R.B('Tail1', 'Body', cx, 14.5, 4.5); R.B('Tail2', 'Tail1', cx, 10, 3.5);
    const legs = [['FrontUpperLegL', 8, 19], ['FrontUpperLegR', 5, 19], ['BackUpperLegL', 8, 7], ['BackUpperLegR', 5, 7]];
    for (const [n, gx, gz] of legs) R.B(n, 'root', gx, LH, gz);
    const CH = 0xA8582E, MN = 0x3A2418, WHT = 0xF2EEE6;
    const coat = (x, y, z) => J(CH, x, y, z, .1);
    R.P('Body', v => {
      v.blob(cx, 12, 13, 3.6, 3.6, 7.8, (x, y, z) => y < 9.8 && z > 10 && z < 16 ? J(shadec(CH, .85), x, y, z, .08) : coat(x, y, z), .15, 51);
      v.blob(cx, 12.4, 7, 3.7, 3.6, 3.4, coat, .1, 52);                                                                                      // rump
      v.blob(cx, 12.6, 18.2, 3.3, 3.7, 2.8, coat, .12, 55);                                                                                  // deep chest and withers
    });
    R.P('Neck1', v => { tube(v, [cx, 14.5, 18.6], [cx, 20, 21.6], 3.0, 2.3, coat, 80, 6); for (let t = 0; t <= 6; t++) { const y = Math.round(lerp(15.5, 22, t / 6)), z = Math.round(lerp(17.2, 20.2, t / 6)); v.set(6, y, z, J(MN, 6, y, z, .15)); v.set(6, y + 1, z, J(MN, 6, y + 1, z, .15)); } });
    R.P('Neck2', v => { tube(v, [cx, 20, 21.6], [cx, 24, 23.2], 2.2, 1.9, coat, 90, 4); for (let y = 21; y < 26; y++) v.set(6, y, 21, J(MN, 6, y, 21, .15)); });
    R.P('Head', v => {
      v.box(5, 22, 23, 8, 27, 27, (x, y, z) => J(CH, x, y, z, .08));                                              // skull
      v.box(5, 19, 27, 8, 24, 30, (x, y, z) => J(shadec(CH, .93), x, y, z, .08));                                 // long face, sloping down
      v.box(5, 17, 30, 8, 21, 32, (x, y, z) => J(shadec(CH, .85), x, y, z, .08));                                 // muzzle
      v.box(6, 19, 27, 7, 25, 32, (x, y, z) => J(WHT, x, y, z, .04));                                             // blaze
      v.set(5, 18, 32, 0x4A2A24); v.set(7, 18, 32, 0x4A2A24); v.set(6, 17, 31, 0xD8A0A0);
      for (const x of [4, 8]) { v.set(x, 25, 25, 0x141010); v.set(x, 25, 26, 0xFFFFFF); }                         // eyes
      for (let z = 23; z < 26; z++) v.set(6, 27, z, J(MN, 6, 27, z, .15)); v.set(5, 27, 24, J(MN, 5, 27, 24, .15)); v.set(7, 27, 24, J(MN, 7, 27, 24, .15)); // forelock
    });
    for (const [n, k] of [['EarL', 1], ['EarR', -1]]) R.P(n, v => { const x = Math.round(cx + k * 1.3 - .5); v.box(x, 27, 23, x + 1, 30, 24, (x2, y, z) => J(CH, x2, y, z, .1)); v.set(x, 28, 24, 0xD8A890); });
    R.P('Tail1', v => { v.box(6, 12, 3, 7, 15, 5, (x, y, z) => J(MN, x, y, z, .15)); v.box(5, 11, 3, 8, 12, 5, (x, y, z) => J(MN, x, y, z, .15)); });
    R.P('Tail2', v => { v.box(5, 6, 3, 8, 11, 5, (x, y, z) => J(MN, x, y, z, .18)); v.box(6, 4, 3, 7, 6, 4, (x, y, z) => J(MN, x, y, z, .18)); });
    for (const [n, gx, gz] of legs) R.P(n, v => legGrid(v, gx, gz, LH, y => y < 3 ? (hash3(gx, gz, 4) > .3 ? WHT : CH) : (y > 5 ? CH : shadec(CH, .92)), 0x2E2220, 2));
    return finish(R, { amp: 1.05, lh: LH, tail: .15, neck: [.5, .55], gamp: 1.05 });
  });
})();
