// mod: grow. The farm, the cottage yard, the lanes and the mill visibly prosper as she does.
// Each addition is one merged mesh (one draw call). Nothing here is saved except which ones have been announced.
DEMESNE_MODS.push(function growMod() {
  // ----- a tiny voxel builder: boxes and their colours, merged into one geometry -----
  const unit = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  function build(boxes) {
    const pos = [], nor = [], col = [];
    for (const [c, x, y, z, sx, sy, sz, ry = 0, rz = 0] of boxes) {
      const g = unit.clone(); M4.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(0, ry, rz)), new THREE.Vector3(sx, sy, sz)); g.applyMatrix4(M4);
      const col3 = C(c);
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(col3.r, col3.g, col3.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, material); m.castShadow = true; m.receiveShadow = true; return m;
  }
  const WOOD_ = '#8A6038', DARK = '#5A3A22', STRAW = '#D8B45A', STONE = '#A8A096', SACK = '#C8AE80', RED = '#C2503C', CREAM = '#F2E2BC', GOLD = '#F0B840', LEAF = '#5E8A3A', PINK = '#E88AA8', BLUE = '#7A9AD0', ORANGE = '#E08A34';
  const flowers = (x, z, n, r) => { const out = []; for (let i = 0; i < n; i++) { const a = i * 2.4, d = r * Math.sqrt((i + .5) / n), fx = x + Math.cos(a) * d, fz = z + Math.sin(a) * d, y = hgt(fx, fz); out.push([LEAF, fx, y + .13, fz, .13, .26, .13], [[PINK, GOLD, CREAM, BLUE][i % 4], fx, y + .35, fz, .25, .2, .25]) } return out };
  const lantern = (x, z) => { const y = hgt(x, z); return [[DARK, x, y + .85, z, .17, 1.7, .17], [STONE, x, y + .1, z, .4, .2, .4], [DARK, x, y + 1.76, z, .5, .1, .5], ['#FFE38A', x, y + 2.0, z, .34, .38, .34], [DARK, x, y + 2.26, z, .46, .12, .46], [RED, x, y + 2.39, z, .22, .14, .22]] };
  const sacks = (x, z) => scaled(sackBoxes(x, z), x, z, 1.4);
  const sackBoxes = (x, z) => { const y = hgt(x, z); return [[SACK, x, y + .24, z, .46, .48, .42, .2], [SACK, x + .5, y + .2, z + .1, .42, .4, .4, -.3], [SACK, x + .24, y + .62, z + .04, .4, .34, .36, .5], [CREAM, x, y + .52, z, .24, .1, .22]] };
  const crate = (x, z, c) => scaled(crateBoxes(x, z, c), x, z, 1.45);
  const crateBoxes = (x, z, c) => { const y = hgt(x, z), out = [[WOOD_, x, y + .2, z, .72, .4, .56], [DARK, x, y + .42, z, .78, .06, .62]]; for (let i = 0; i < 6; i++) out.push([c, x - .2 + (i % 3) * .2, y + .52, z - .1 + Math.floor(i / 3) * .22, .18, .17, .18]); return out };
  const flag = (x, z, c) => scaled(flagBoxes(x, z, c), x, z, 1.3);
  const flagBoxes = (x, z, c) => { const y = hgt(x, z); return [[DARK, x, y + 1.1, z, .11, 2.2, .11], [DARK, x + .28, y + 2.12, z, .62, .07, .07], [c, x + .32, y + 1.72, z, .46, .72, .05], [GOLD, x + .32, y + 1.72, z + .032, .18, .18, .02]] };
  const bunting = (a, b) => { const out = [], cols = [RED, GOLD, CREAM, BLUE, LEAF]; for (const p of [a, b]) out.push([DARK, p.x, hgt(p.x, p.z) + 1.35, p.z, .12, 2.7, .12]);
    const ya = hgt(a.x, a.z) + 2.65, yb = hgt(b.x, b.z) + 2.65, n = 13, ry = -Math.atan2(b.z - a.z, b.x - a.x);
    for (let i = 1; i < n; i++) { const k = i / n, sag = Math.sin(k * Math.PI) * .35, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k, y = ya + (yb - ya) * k - sag; out.push([DARK, x, y, z, Math.hypot(b.x - a.x, b.z - a.z) / n + .04, .03, .03, ry], [cols[i % 5], x, y - .24, z, .3, .42, .05, ry]) }
    return out };

  // ----- where things can stand: clear ground, away from everything you press Use at -----
  const scaled = (boxes, x, z, k) => { const y0 = hgt(x, z); return boxes.map(([c, bx, by, bz, sx, sy, sz, ry, rz]) => [c, x + (bx - x) * k, y0 + (by - y0) * k, z + (bz - z) * k, sx * k, sy * k, sz * k, ry, rz]) };
  const taken = [];
  const busy = () => [BIN, DOOR, BOARD, WOOD, FIRE, window.__stall].filter(Boolean);
  const inPlot = (x, z, m) => tiles.some(t => Math.abs(t.x - x) < .5 + m && Math.abs(t.z - z) < .5 + m);
  function spot(ax, az, rad = .7) {
    for (let r = 0; r <= 4; r += .4) for (let i = 0; i < 16; i++) {
      const a = i / 16 * 6.283, x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r;
      if (hgt(x, z) < -.1 || inPlot(x, z, rad)) continue;
      if ([[0, 0], [rad, 0], [-rad, 0], [0, rad], [0, -rad]].some(([p, q]) => collide(x + p, z + q))) continue;
      if (busy().some(p => Math.hypot(x - p.x, z - p.z) < rad + 1.4) || taken.some(p => Math.hypot(x - p.x, z - p.z) < rad + p.r)) continue;
      taken.push({ x, z, r: rad }); return { x, z };
    }
    return null;
  }
  const rect = () => { const xs = tiles.map(t => t.x), zs = tiles.map(t => t.z); return { x0: Math.min(...xs) - .5, x1: Math.max(...xs) + .5, z0: Math.min(...zs) - .5, z1: Math.max(...zs) + .5 } };
  const lv = k => (S.skill && S.skill[k] && S.skill[k].lv) || 0;
  const met = () => Object.keys(S.met || {}).length;

  // ----- hens: the only additions that move -----
  const hens = [];
  function addHens() {
    const R_ = rect(), home = spot(R_.x1 + 1.6, R_.z1 - 1, .8) || { x: R_.x1 + 1.6, z: R_.z1 };
    for (let i = 0; i < 3; i++) {
      const c = ['#F4EAD8', '#B8743C', '#E8D8B8'][i];
      const g = build([[c, 0, .22, 0, .26, .22, .34], [c, 0, .36, .17, .16, .2, .16], [RED, 0, .49, .18, .05, .07, .1], [GOLD, 0, .36, .29, .06, .05, .09], [c, 0, .32, -.2, .16, .16, .1], [GOLD, -.07, .06, 0, .04, .12, .04], [GOLD, .07, .06, 0, .04, .12, .04]]);
      g.position.set(home.x + i * .4 - .4, hgt(home.x, home.z), home.z + (i % 2) * .5); scene.add(g);
      hens.push({ g, home, x: g.position.x, z: g.position.z, wait: Math.random() * 3, peck: 0, t: Math.random() * 9 });
    }
    return home;
  }
  function tickHens(dt) {
    const p = player.position;
    for (const h of hens) {
      const g = h.g; if (Math.abs(g.position.x - p.x) > 26 || Math.abs(g.position.z - p.z) > 26) continue;
      h.t += dt; h.wait -= dt;
      const fx = g.position.x - p.x, fz = g.position.z - p.z, near = Math.hypot(fx, fz);
      if (near < 1.3) { h.x = g.position.x + fx / (near || 1) * 1.2; h.z = g.position.z + fz / (near || 1) * 1.2; h.wait = 1.5; h.run = 1 }
      else if (h.wait < 0) { h.x = h.home.x + (Math.random() - .5) * 2.2; h.z = h.home.z + (Math.random() - .5) * 2.2; h.wait = 2 + Math.random() * 4; h.run = 0 }
      const dx = h.x - g.position.x, dz = h.z - g.position.z, d = Math.hypot(dx, dz);
      if (d > .08 && !collide(g.position.x + dx / d * .3, g.position.z + dz / d * .3)) {
        const v = Math.min(d, (h.run ? 2.4 : .6) * dt); g.position.x += dx / d * v; g.position.z += dz / d * v; g.rotation.y = Math.atan2(dx, dz); g.rotation.x = 0;
        g.position.y = hgt(g.position.x, g.position.z) + Math.abs(Math.sin(h.t * (h.run ? 20 : 11))) * .06;
      } else { g.position.y = hgt(g.position.x, g.position.z); g.rotation.x = Math.sin(h.t * 1.3) > .2 ? Math.max(0, Math.sin(h.t * 9)) * .7 : 0 }
    }
  }

  // ----- the list. when(): is it earned. make(): what appears, and where the sparkle goes -----
  const one = (boxes, at) => { const m = build(boxes); scene.add(m); return { m, at } };
  const GROW = [
    { id: 'edge', t: 'The field has a proper edge', d: 'Stones and flowers, now that the soil knows you.', when: () => lv('farm') >= 2, make() {
      const R_ = rect(), b = [];
      for (let x = R_.x0 - .3; x <= R_.x1 + .3; x += .55) for (const z of [R_.z0 - .35, R_.z1 + .35]) b.push(['#D8D0BE', x, hgt(x, z) + .13, z, .46, .28, .34, x * 3]);
      for (let z = R_.z0; z <= R_.z1; z += .55) for (const x of [R_.x0 - .35, R_.x1 + .35]) b.push(['#D8D0BE', x, hgt(x, z) + .13, z, .34, .28, .46, z * 3]);
      for (const [x, z] of [[R_.x0 - .7, R_.z0 - .7], [R_.x1 + .7, R_.z0 - .7], [R_.x0 - .7, R_.z1 + .7], [R_.x1 + .7, R_.z1 + .7]]) if (!collide(x, z)) b.push(...flowers(x, z, 11, .65));
      return one(b, { x: (R_.x0 + R_.x1) / 2, z: (R_.z0 + R_.z1) / 2 }) } },
    { id: 'hens', t: 'Three hens have moved in', d: 'Word is out that there is grain to be had here.', when: () => lv('farm') >= 3, make() { const h = addHens(); return { at: h } } },
    { id: 'harvest', t: 'The harvest is piling up', d: 'Crates of your own growing stand by the field.', when: () => lv('farm') >= 4, make() {
      const R_ = rect(), p = spot(R_.x0 - 1.8, R_.z0 + 1, 1); if (!p) return null; const y = hgt(p.x, p.z);
      return one([...crate(p.x, p.z, ORANGE), ...crate(p.x + .1, p.z + .75, LEAF), [STRAW, p.x - .85, y + .3, p.z + .2, .8, .6, .65, .3], [STRAW, p.x - .85, y + .72, p.z + .2, .6, .24, .48, .3]], p) } },
    { id: 'door', t: 'A light by the door', d: 'Your first order is filled, and the cottage looks lived in.', when: () => S.filled >= 1, make() {
      const p = spot(DOOR.x + 1.9, DOOR.z + .5, .35), q = spot(DOOR.x - 1.9, DOOR.z + .5, .35); if (!p) return null;
      return one([...lantern(p.x, p.z), ...flowers(p.x + .2, p.z + .35, 6, .35), ...(q ? flowers(q.x, q.z, 9, .45) : [])], p) } },
    { id: 'lanes', t: 'Lanterns along the lane', d: 'The neighbours like calling, so the way is lit.', when: () => met() >= 3, make() {
      const b = []; let first = null;
      for (const [ax, az] of [[(BIN.x + FIRE.x) / 2 + 1.4, (BIN.z + FIRE.z) / 2], [BOARD.x - 1.6, BOARD.z + 1.4], [FIRE.x - 2.4, FIRE.z + 1.8], [WOOD.x + .4, WOOD.z + 3]]) { const p = spot(ax, az, .35); if (p) { first = first || p; b.push(...lantern(p.x, p.z)) } }
      return first ? one(b, first) : null } },
    { id: 'colours', t: 'Your colours fly by the board', d: 'People speak well of Hollins End now.', when: () => S.standing >= 2, make() {
      const p = spot(BOARD.x + 1.7, BOARD.z - .4, .5), q = spot(BOARD.x - 1.9, BOARD.z - .6, .5); if (!p) return null;
      return one([...flag(p.x, p.z, RED), ...(q ? flag(q.x, q.z, BLUE) : [])], p) } },
    { id: 'bunting', t: 'Bunting in the yard', d: 'Four orders filled. It begins to feel like a fair all week.', when: () => S.filled >= 4, make() {
      const a = spot(FIRE.x - 3.2, FIRE.z - 1.2, .35), b = spot(FIRE.x + 3.2, FIRE.z - 1.2, .35); if (!a || !b) return null;
      return one(bunting(a, b), a) } },
    { id: 'bridge', t: 'The crossing is marked', d: 'A mended bridge deserves a lamp at each end.', when: () => !!S.bridge, make() {
      const b = []; let first = null;
      for (const x of [BX0 - .7, BX1 + .7]) for (const z of [BZ - 1.5, BZ + 1.5]) if (hgt(x, z) > -.1 && !collide(x, z)) { first = first || { x, z }; b.push(...lantern(x, z)) }
      return first ? one(b, first) : null } },
    { id: 'millyard', t: 'The mill is busy again', d: 'Sacks of flour wait for the carrier, and the yard has flowers.', when: () => S.mill >= 4, make() {
      const p = spot(MILL.x - 1.6, MILL.z + 3.2, .9), q = spot(MILL.x + .4, MILL.z + 4.4, .7); if (!p) return null;
      return one([...sacks(p.x, p.z), ...sacks(p.x - .2, p.z + .7), ...crate(p.x + 1.2, p.z + .2, CREAM), ...lantern(p.x - .9, p.z - .2), ...(q ? [...flowers(q.x, q.z, 12, .7), ...flag(q.x - .9, q.z, GOLD)] : [])], p) } }
  ];

  // ----- show what has been earned: quietly after loading, with a little ceremony during play -----
  const built = {}, popping = [];
  function check(quiet) {
    if (!running || CINE.on) return;
    S.grown = S.grown || {};
    for (const g of GROW) {
      if (built[g.id] || !g.when()) continue;
      const r = g.make(); if (!r) continue;
      built[g.id] = r;
      const news = !quiet && !S.grown[g.id]; S.grown[g.id] = 1;
      if (!news) continue;
      const y = hgt(r.at.x, r.at.z);
      sparkle({ x: r.at.x, y: y + .4, z: r.at.z }, 26, '#FFE39A', { r: 1.1, h: 1.4, up: 1.1, life: 1.4 }); ringFx(r.at, 2.4, '#FFE39A'); SND('level');
      banner(g.t, g.d, '#BFE8A0');
      if (r.m) popping.push({ m: r.m, t: 0, at: r.at, y });
      return;   // one at a time, so each gets its moment
    }
  }
  let was = false, clock = 0;
  const _fh = window.__fh;
  window.__fh = (dt, t) => {
    if (_fh) _fh(dt, t);
    tickHens(dt);
    for (let i = popping.length - 1; i >= 0; i--) {   // rises out of the ground with a little bounce
      const p = popping[i]; p.t += dt; const k = Math.min(1, p.t / .7), s = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * .12;
      p.m.scale.set(1, Math.max(.01, s), 1); p.m.position.y = p.y * (1 - p.m.scale.y);
      if (k >= 1) popping.splice(i, 1);
    }
    if ((clock += dt) < 1.5) return; clock = 0;
    if (running && !was) { was = true; check(true) }
    else if (running && !S.dlg && !S.boardOpen && !fading && !S.act) check(false);
  };
  window.__grow = { GROW, built, check, hens };
});
