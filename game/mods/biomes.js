// mod: biomes. The Sunken Marsh (north) and Frostpeak (east): new ores, woods, forage, gates, moods.
DEMESNE_MODS.push(function biomesMod() {
  const rr = mulberry(31337), RN = (a, b) => a + (b - a) * rr(), pk = a => a[Math.floor(rr() * a.length) % a.length];
  const MARSH = BIO[0], FROST = BIO[1];
  const hr = () => S.min / 60;

  // ---------- items ----------
  const NEW = {
    bogiron: { n: ['lump of bog iron', 'lumps of bog iron'], p: 36, c: '#8A6A52' },
    silver: { n: ['silver ore', 'silver ore'], p: 80, c: '#CFD8E3' },
    frostglass: { n: ['frost crystal', 'frost crystals'], p: 130, c: '#8FD8F2' },
    willow: { n: ['willow bundle', 'willow bundles'], p: 11, c: '#9DB06A' },
    frostwood: { n: ['frostwood log', 'frostwood logs'], p: 18, c: '#B9CFE0' },
    cattails: { n: ['cattail shoot', 'cattail shoots'], p: 13, c: '#8C6A3C' },
    bogberries: { n: ['bog cranberry', 'bog cranberries'], p: 19, c: '#C2394E' },
    snowcaps: { n: ['snowcap mushroom', 'snowcap mushrooms'], p: 24, c: '#E6EEF5' },
    wispglass: { n: ['jar of wisp-light', 'jars of wisp-light'], p: 90, c: '#BFFFE0' }
  };
  Object.assign(ITEMS, NEW);
  Object.assign(NEWICON, {
    bogiron: '<path d="M2 15 L5 8 L11 5 L17 9 L18 15 L10 18z" fill="#8A6A52"/><path d="M5 8 L11 5 L13 10 L7 11z" fill="#B48A68"/><circle cx="12" cy="13" r="1.6" fill="#D0703A"/>',
    silver: '<path d="M2 16 L4 10 L10 8 L17 11 L16 17z" fill="#8E867C"/><path d="M6 11 L9 3 L12 11z" fill="#E8EEF6"/><path d="M11 12 L15 5 L17 13z" fill="#B8C4D2"/>',
    frostglass: '<path d="M10 1 L15 8 L10 19 L5 8z" fill="#8FD8F2"/><path d="M10 1 L10 19 L5 8z" fill="#C8F0FF"/>',
    willow: '<path d="M4 17 L13 3 M7 18 L15 5 M10 18 L17 8" stroke="#9DB06A" stroke-width="2.2" fill="none"/><path d="M6 13 L14 16" stroke="#8A6A3A" stroke-width="2.4"/>',
    frostwood: '<rect x="2" y="7" width="14" height="8" rx="2" fill="#8FA4B8"/><ellipse cx="15.5" cy="11" rx="2.6" ry="4" fill="#DCEAF4"/><path d="M4 9 h8" stroke="#E8F4FF" stroke-width="1.4"/>',
    cattails: '<path d="M7 19 V6 M13 19 V9" stroke="#6E9A4A" stroke-width="1.8"/><rect x="5.2" y="3" width="3.6" height="8" rx="1.8" fill="#8C6A3C"/><rect x="11.4" y="6" width="3.2" height="7" rx="1.6" fill="#A87E48"/>',
    bogberries: '<path d="M10 9 L8 2 M10 9 L14 4" stroke="#6E8A4A" stroke-width="1.5" fill="none"/><circle cx="6.5" cy="13" r="4" fill="#C2394E"/><circle cx="13.5" cy="12" r="4" fill="#A82A40"/><circle cx="10" cy="16" r="3.4" fill="#D8506A"/><circle cx="5.5" cy="11.5" r="1" fill="#fff8"/>',
    snowcaps: '<rect x="8" y="10" width="4" height="8" fill="#C8B8A0"/><path d="M2 11 Q10 -1 18 11z" fill="#E6EEF5"/><path d="M5 9 Q10 6 15 9" stroke="#9AB4CC" stroke-width="1.4" fill="none"/>',
    wispglass: '<rect x="5" y="6" width="10" height="12" rx="3" fill="#BFFFE0" opacity=".55"/><rect x="7" y="3" width="6" height="3" fill="#A8784C"/><circle cx="10" cy="12" r="3" fill="#F0FFF8"/>'
  });
  for (const k in NEW) pixelate(iconSvg(k), 20).then(u => { if (u) PXI[k] = u }).catch(() => { });
  const ensure = () => { for (const k in NEW) if (typeof S[k] !== 'number') S[k] = 0; S.gate = S.gate || { marsh: 0, frost: 0 }; S.bioSeen = S.bioSeen || {} };
  ensure();
  Object.assign(FORAGE, { cattails: 'cattail shoots', bogberries: 'bog cranberries', snowcaps: 'snowcap mushrooms' });
  try { BAGCAT.push(['Marsh and Frostpeak', ['bogiron', 'silver', 'frostglass', 'willow', 'frostwood', 'cattails', 'bogberries', 'snowcaps', 'wispglass']]) } catch (e) { }

  // ---------- ores ----------
  Object.assign(RKD, {
    bogiron: { hp: 16, item: 'bogiron', n: [1, 2], col: ['#8A6A52', '#5A4A3A', '#B08A6A', '#6E665C'], xp: 8, tint: '#6A5A48' },
    silver: { hp: 26, item: 'silver', n: [1, 2], col: ['#DDE6F0', '#8E96A2', '#F4F8FC', '#6E7480'], xp: 14, tint: '#8A929C' },
    frostglass: { hp: 34, item: 'frostglass', n: [1, 1], col: ['#8FD8F2', '#C8F0FF', '#5AA8D8', '#E8FAFF'], xp: 20, tint: '#8AA8BC' }
  });
  oreM.bogiron = mat('#8A5A3A', { roughness: .6, emissive: C('#2A1408'), emissiveIntensity: .25 });
  oreM.silver = mat('#D8E2EE', { roughness: .22, metalness: .3, emissive: C('#4A5A6C'), emissiveIntensity: .45 });
  oreM.frostglass = mat('#8FE0FF', { roughness: .12, emissive: C('#2FA8D8'), emissiveIntensity: .9 });
  const GLOWS = [oreM.frostglass];

  // ---------- helpers ----------
  const placed = [];
  const dry = (r, margin, tries, minGap, wet) => {
    for (let k = 0; k < (tries || 120); k++) {
      const x = RN(r.x0 + margin, r.x1 - margin), z = RN(r.z0 + margin, r.z1 - margin), y = hgt(x, z);
      if (!wet && y < -.12) continue;
      if (Math.abs(x - riverX(z)) < RW + 1.2) continue;
      const gap = minGap || 2.4, track = gap >= 2; if (track && placed.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < gap ** 2)) continue;
      try { if (collide(x, z)) continue } catch (e) { }
      if (track) placed.push([x, z]); return { x, z, y };
    }
    return null;
  };

  // ---------- woods: willow (marsh, sharper axe) and frost pine (frostpeak, iron axe) ----------
  TREES.willow = ['CommonTree_2', 'CommonTree_4', 'CommonTree_5'];
  TREES.frostpine = ['PineTree_1', 'PineTree_3'];
  const WILLOW = ['#B2ABB8', '#A39CAA', '#BEB6B6', '#97929F'], SNOWPINE = ['#CFE0EA', '#B8D0DE', '#A3C0D2', '#DCE9F0'];
  const makeBiomeTree = (x, z, kind, rar, drop, pal) => {
    const t = makeTree(x, z, kind);
    t.rar = rar; t.hp = Math.round(TREEHP * RARHP[rar]); t.drop = drop; t.leaf = pal;
    // willows are a tired silver-green: their leaves are baked into the voxel colours, so those get tinted too
    t.g.traverse(o => { if (o.isMesh && /Green|Orange|Yellow/.test(o.material.name)) o.material.color = C(pk(pal)) });
    return t;
  };
  // everything a valley owns is hidden while you are far away: the work is only ever drawn where you are
  const CULL = { marsh: [], frost: [] };
  for (let i = 0; i < 16; i++) { const p = dry(MARSH, 8, 160, 4); if (p) CULL.marsh.push(makeBiomeTree(p.x, p.z, 'willow', 1, 'willow', WILLOW)) }
  for (let i = 0; i < 14; i++) { const p = dry(FROST, 8, 160, 4); if (p) CULL.frost.push(makeBiomeTree(p.x, p.z, 'frostpine', 2, 'frostwood', SNOWPINE)) }

  // ---------- ores placed in the wild ----------
  const placeOres = () => {
    for (let i = 0; i < 9; i++) { const p = dry(MARSH, 8, 160, 5); if (p) CULL.marsh.push(makeRock(p.x, p.z, 'bogiron')) }
    for (let i = 0; i < 9; i++) { const p = dry(FROST, 8, 160, 5); if (p) CULL.frost.push(makeRock(p.x, p.z, 'silver')) }
    for (let i = 0; i < 6; i++) { const p = dry(FROST, 10, 160, 6); if (p) CULL.frost.push(makeRock(p.x, p.z, 'frostglass')) }
  };
  placeOres();

  // ---------- scenery (instanced) ----------
  const inst = (nm, list, pal, shadow) => { if (list.length) instModel(nm, list, { pal, shadow: !!shadow, jit: .1 }) };
  {
    const L = {};
    const put = (nm, r, n, pal, s0, s1, margin, wet, gap) => { const arr = (L[nm + JSON.stringify(pal)] = L[nm + JSON.stringify(pal)] || { nm, pal, a: [] }).a; for (let i = 0; i < n; i++) { const p = dry(r, margin || 3, 40, gap || .9, wet); if (p) arr.push([p.x, p.y - .04, p.z, RN(s0, s1), RN(0, 6.28)]) } };
    // the meadow grass and flowers the world scattered here give the game away: keep a third, bleached
    const straw = ['#8C8266', '#77705A', '#9A9276'].map(h => new THREE.Color(h).convertSRGBToLinear());
    for (const px of INSTS) {
      if (!/Green|Petal|Orange|Yellow/.test(px.material.name || '')) continue;
      let hit = false;
      for (let i = 0; i < px.mats.length / 16; i++) {
        if (bioAt(px.mats[i * 16 + 12], px.mats[i * 16 + 14]) !== 'marsh') continue; hit = true;
        if (i % 3) { px.mats.fill(0, i * 16, i * 16 + 16); px.mats[i * 16 + 15] = 1 } else straw[i % 9 / 3 | 0].toArray(px.cols, i * 3);
      }
      if (hit) fillInst(px);
    }
    // marsh: reeds, tussock, willow-green bushes, cranberry scrub, mossy boulders
    put('vx_Spike', MARSH, 240, { Petal: ['#7A5A34', '#8C6A3C', '#6A6450', '#9A8660'], Green: ['#B09A72', '#927E5E', '#BCA880'] }, 1.4, 2.3, 3, true, .8);
    put('vx_Spike2', MARSH, 120, { Petal: ['#7A5A34', '#6A6450'], Green: ['#A8946C', '#8A7A5A'] }, 1.3, 2, 3, true, .8);
    put('Plant_1', MARSH, 90, { Green: ['#706A54', '#7E765E', '#5A5848'] }, .6, 1, 3, false, .6);
    put('Plant_3', MARSH, 50, { Green: ['#706A54', '#7E765E', '#5A5848'] }, .6, 1, 3, false, .6);
    put('Bush_1', MARSH, 10, { Green: ['#706A54', '#7E765E', '#5A5848'] }, .6, 1, 3, false, 2);
    put('BushBerries_1', MARSH, 12, {}, .7, 1, 3, false, 2.4);
    put('Rock_Moss_4', MARSH, 22, {}, 1.2, 2.6, 4, false, 2.2);
    put('Flowers', MARSH, 30, { Petal: ['#E8E4F0'] }, .5, .8, 3, false, .8);
    // frostpeak: snow-heavy pines, boulders, ice spires
    put('PineTree_1', FROST, 70, { Green: SNOWPINE }, .8, 1.25, 3, false, 2.4);
    put('PineTree_3', FROST, 50, { Green: SNOWPINE }, .8, 1.25, 3, false, 2.4);
    put('Rock_3', FROST, 26, {}, 1.6, 3.4, 4, false, 3);
    put('Rock_5', FROST, 22, {}, 1.4, 3, 4, false, 3);
    put('vx_Spike', FROST, 80, { Petal: ['#9FD8F0', '#C8EEFF', '#7EB8E8', '#E4F6FF'] }, .8, 1.6, 3, false, 1.4);
    put('vx_Spike3', FROST, 50, { Petal: ['#9FD8F0', '#7EB8E8'] }, .8, 1.5, 3, false, 1.4);
    put('Plant_1', FROST, 60, { Green: ['#8FA89A', '#A8BEB2', '#7E9A8E'] }, .5, .9, 3, false, .8);
    for (const k in L) { const o = L[k]; const trees = /Pine/.test(o.nm); inst(o.nm, o.a, o.pal, trees || /Bush|Rock/.test(o.nm)) }
    // the scrub's leaves are tinted here, not through a palette: a palette would draw differently from rnd() and move everything placed later
    const berry = new Set(mparts('BushBerries_1').map(p => p.g)), scrub = ['#6A7448', '#77804E', '#5E6A44'].map(C);
    for (const px of INSTS) if (px.material.name === 'Green' && berry.has(px.im.geometry)) { for (let i = 0; i < px.cols.length / 3; i++) { const c = scrub[i % 3]; px.cols[i * 3] *= c.r; px.cols[i * 3 + 1] *= c.g; px.cols[i * 3 + 2] *= c.b } fillInst(px) }
  }

  // ---------- what makes it a marsh: lily pads, duckweed, drowned snags and low mist ----------
  const marshExtra = [];
  {
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
    const many = (geo, color, list) => {
      const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: C(color), roughness: 1, flatShading: true }), list.length);
      list.forEach((q, i) => { E.set(q.rx || 0, q.ry || 0, q.rz || 0); Q.setFromEuler(E); P.set(q.x, q.y, q.z); Sc.set(q.sx || 1, q.sy || 1, q.sz || 1); M4.compose(P, Q, Sc); im.setMatrixAt(i, M4) });
      im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; scene.add(im); marshExtra.push(im); return im;
    };
    const wetAt = (n, deep) => { const out = []; for (let i = 0; i < n * 14 && out.length < n; i++) { const x = RN(MARSH.x0 + 4, MARSH.x1 - 4), z = RN(MARSH.z0 + 4, MARSH.z1 - 4); if (hgt(x, z) < deep) out.push({ x, z }) } return out };
    // peat-stained water: a dark glaze just over the shared river water, only in this valley
    const glaze = new THREE.Mesh(new THREE.PlaneGeometry(MARSH.x1 - MARSH.x0, MARSH.z1 - MARSH.z0), new THREE.MeshBasicMaterial({ color: C('#1C2A20'), transparent: true, opacity: .68, depthWrite: false }));
    glaze.rotation.x = -Math.PI / 2; glaze.position.set((MARSH.x0 + MARSH.x1) / 2, -.54, (MARSH.z0 + MARSH.z1) / 2); glaze.renderOrder = 2; scene.add(glaze); marshExtra.push(glaze);
    const WY = -.53, flat = new THREE.CylinderGeometry(.34, .34, .04, 7, 1, false, .5, 5.6);
    many(flat, '#56703F', wetAt(150, -.6).map(p => { const s = RN(.6, 1.4); return { x: p.x, y: WY, z: p.z, ry: RN(0, 6.28), sx: s, sz: s } }));
    const weed = []; for (const p of wetAt(60, -.6)) for (let k = 0; k < 9; k++) { const s = RN(.5, 1.3); weed.push({ x: p.x + RN(-.9, .9), y: WY - .005, z: p.z + RN(-.9, .9), ry: RN(0, 6.28), sx: s, sz: s }) }
    many(new THREE.BoxGeometry(.2, .02, .2), '#8E9A45', weed);
    const snag = [], limb = [];
    for (let i = 0; i < 24; i++) {
      const p = dry(MARSH, 6, 60, 2.6, true); if (!p) continue;
      const h = RN(2, 4.2), y = Math.max(p.y, -.75), lean = RN(-.14, .14);
      snag.push({ x: p.x, y: y + h / 2, z: p.z, rz: lean, ry: RN(0, 6.28), sy: h });
      for (let k = 0; k < 2; k++) { const d = k ? 1 : -1, l = RN(.6, 1.3); limb.push({ x: p.x + d * l * .35, y: y + h * RN(.55, .92), z: p.z, rz: -d * RN(.6, 1.1), sy: l }) }
      solids.push({ x: p.x, z: p.z, r: .15 });
    }
    many(new THREE.BoxGeometry(.26, 1, .26), '#6D675F', snag); many(new THREE.BoxGeometry(.13, 1, .13), '#7A746A', limb);
  }
  const mistTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(225,238,232,.9)'); g.addColorStop(1, 'rgba(225,238,232,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })();
  const mists = [];
  for (let i = 0; i < 22; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: .2 }));
    const x = RN(MARSH.x0 + 5, MARSH.x1 - 5), z = RN(MARSH.z0 + 5, MARSH.z1 - 5); s.scale.set(RN(7, 12), RN(1.6, 2.6), 1); s.position.set(x, .35, z); scene.add(s);
    marshExtra.push(s); mists.push({ s, x, ph: RN(0, 6.28) });
  }
  const _fh5 = window.__fh; let mt = 0;
  window.__fh = function (dt, time) { if (_fh5) _fh5(dt, time); if (window.__bioNear && window.__bioNear.marsh === false) return; mt += dt; for (const m of mists) m.s.position.x = m.x + Math.sin(mt * .08 + m.ph) * 3 };

  // ---------- gates: each valley has to be opened ----------
  const GATE = {
    marsh: { x: -8.5, z: -55, w: 11, name: 'The Sunken Marsh', cost: { logs: 40, stone: 25, coins: 1200 }, sub: 'A boardwalk over the bog, with willow and bog iron beyond' },
    frost: { x: 57, z: -18, w: 12, name: 'Frostpeak', cost: { coins: 1500 }, tool: 3, sub: 'A high white valley of silver and frost crystal' }
  };
  const gateObjs = {};
  const logM = () => 'WoodLog';
  for (const id in GATE) {
    const G = GATE[id], objs = [], sol = [];
    if (S.gate[id]) continue;
    if (id === 'marsh') {
      for (let i = 0; i < 7; i++) { const x = G.x - G.w / 2 + 1 + i * (G.w - 2) / 6, z = G.z + RN(-.6, .6); const g = model('WoodLog', RN(1.4, 2), { center: true }); g.userData.inner.rotation.y = RN(0, 6.28); ownMats(g); g.position.set(x, hgt(x, z) + .1, z); scene.add(g); objs.push(g); const s = { x, z, r: 1, gate: id }; solids.push(s); sol.push(s) }
      for (let i = 0; i < 6; i++) { const x = G.x - G.w / 2 + 1.5 + i * (G.w - 3) / 5, z = G.z + RN(-1.2, 1.2); const g = model('vx_Bramble', RN(1, 1.4), { center: true }); ownMats(g); g.position.set(x, hgt(x, z), z); scene.add(g); objs.push(g) }
    } else {
      for (let i = 0; i < 6; i++) { const z = G.z - G.w / 2 + 1.2 + i * (G.w - 2.4) / 5, x = G.x + RN(-.8, .8); const g = model(pk(['Rock_3', 'Rock_5']), RN(2.4, 3.4), { center: true }); g.userData.inner.rotation.y = RN(0, 6.28); ownMats(g); g.position.set(x, hgt(x, z) - .1, z); scene.add(g); objs.push(g); const s = { x, z, r: 1.7, gate: id }; solids.push(s); sol.push(s) }
    }
    gateObjs[id] = { objs, sol };
  }
  const boardwalk = () => {
    const G = GATE.marsh, pm = mat('#8A6A44'), g = new THREE.Group();
    for (let z = G.z - 12; z <= G.z + 11; z += .55) { const p = new THREE.Mesh(new THREE.BoxGeometry(2.6, .12, .42), pm); const x = G.x + Math.sin(z * .3) * .5; p.position.set(x, Math.max(hgt(x, z), -.1) + .08, z); p.castShadow = p.receiveShadow = true; g.add(p) }
    scene.add(g); boardG = g;
  };
  let boardG = null;
  const openGate = (id, quiet) => {
    S.gate[id] = 1; const o = gateObjs[id]; if (o) { o.objs.forEach(g => scene.remove(g)); o.sol.forEach(s => { s.gone = true; s.r = 0 }) }
    if (id === 'marsh') boardwalk();
    if (!quiet) { SND('gate'); camShake = .25; banner(GATE[id].name + ' is open', GATE[id].sub, '#BFE8A0') }
  };
  if (S.gate.marsh) boardwalk();
  const gateReq = id => {
    const G = GATE[id], c = G.cost, miss = [];
    if (G.tool && (S.pickT || 1) < G.tool) miss.push('the iron pickaxe');
    for (const k in c) { const have = k === 'coins' ? S.coins : S[k]; if (have < c[k]) miss.push(k === 'coins' ? c[k] + ' pennies' : c[k] + ' ' + k) }
    return miss;
  };
  EXTRA_T.push((R_, d2) => {
    for (const id in GATE) {
      if (S.gate[id]) continue; const G = GATE[id];
      if (d2(G) < (G.w / 2 + 2.5) ** 2) {
        const miss = gateReq(id), cs = Object.entries(G.cost).map(([k, v]) => v + ' ' + (k === 'coins' ? 'pennies' : k)).join(', ');
        const nm = id === 'marsh' ? 'Lay a boardwalk over the bog' : 'Clear the rockfall';
        R_(miss.length ? { label: `${nm}: needs ${miss.join(', ')}`, none: true } : { kind: 'biogate', id, label: `${nm} (${cs})`, tool: 4, cost: 8, at: G });
        return;
      }
    }
  });
  const _fa = finishAct;
  finishAct = function (A) {
    const T = A.T;
    if (T && T.kind === 'biogate') {
      const G = GATE[T.id]; if (gateReq(T.id).length) return;
      S.energy = Math.max(0, S.energy - (T.cost || 0)); S.min += 6;
      for (const k in G.cost) { if (k === 'coins') S.coins -= G.cost[k]; else S[k] -= G.cost[k] }
      openGate(T.id); hud(); return;
    }
    const tr = T && T.kind === 'tree' && T.t.drop && T.t.alive ? S.logs : null, rk = T && T.kind === 'rock' && T.r.alive ? T.r : null;
    _fa(A);
    if (tr != null && !T.t.alive) { const d = S.logs - tr; if (d > 0) { S.logs = tr; S[T.t.drop] += d; discover(T.t.drop); hud() } }
    if (rk && !rk.alive && window.__aurora && (rk.kind === 'silver' || rk.kind === 'frostglass')) { S[RKD[rk.kind].item]++; popText({ x: rk.x, y: hgt(rk.x, rk.z) + 1.2, z: rk.z }, 'Aurora bonus +1', '#BFFFE0', true); hud() }
  };

  // ---------- forage in the valleys ----------
  const mk = (src, tint, s) => { const g = protos[src].clone(); ownMats(g); g.traverse(o => { if (o.isMesh && o.material.color) o.material.color.multiplyScalar(1).lerp(C(tint), .55) }); return g };
  try {
    protos.cattails = (() => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = model(['vx_Spike', 'vx_Spike2'][i % 2], .55, { center: true }); ownMats(m); m.position.set(RN(-.2, .2), 0, RN(-.2, .2)); g.add(m) } return g })();
    protos.bogberries = model('BushBerries_1', .8, { center: true, mats: { Green: '#6F8048' } });
    protos.snowcaps = mk('mushrooms', '#E8F0F8');
  } catch (e) { console.log('biome protos', e) }
  const bioSpot = (kind, r) => {
    const p = dry(r, 5, 100, 1.6); if (!p || !protos[kind]) return;
    const g = protos[kind].clone(); g.position.set(p.x, hgt(p.x, p.z), p.z); g.rotation.y = RN(0, 6.28); scene.add(g);
    spots.push({ kind, x: p.x, z: p.z, g, alive: true, east: true, sp: RN(0, 1.5) });
  };
  const _ms = morningSpots;
  morningSpots = function () {
    _ms();
    if (S.gate.marsh) { for (let i = 0; i < 9; i++) bioSpot(i % 2 ? 'cattails' : 'bogberries', MARSH); for (let i = 0; i < 3; i++) bioSpot('dig', MARSH) }
    if (S.gate.frost) { for (let i = 0; i < 8; i++) bioSpot('snowcaps', FROST); for (let i = 0; i < 3; i++) bioSpot('dig', FROST) }
  };

  // ---------- moods: fog, grade, glow, first-visit banners ----------
  const cMarsh = new THREE.Color('#6F8C8A'), cFrost = new THREE.Color('#B7CCE0');
  const _fh = window.__fh; let tt = 0;
  window.__fh = function (dt, time) {
    if (_fh) _fh(dt, time);
    tt += dt; const p = player.position;
    const wm = MARSH && bioAt(p.x, p.z) === 'marsh' ? bioW(p.x, p.z) : 0, wf = bioAt(p.x, p.z) === 'frost' ? bioW(p.x, p.z) : 0;
    window.__bioK = { m: wm, f: wf };
    try {
      if (wm > .02) {
        post.uniforms.wfog.value = Math.max(post.uniforms.wfog.value, .95 * wm);
        post.uniforms.fogTop.value.lerp(cMarsh, .85 * wm); post.uniforms.fogBot.value.lerp(cMarsh, .85 * wm);
        const u = crt.uniforms; u.gS.value.x *= 1 - .2 * wm; u.gS.value.y *= 1 - .02 * wm; u.gS.value.z *= 1 + .04 * wm; u.gH.value.x *= 1 - .18 * wm; u.gH.value.y *= 1 - .01 * wm; u.gH.value.z *= 1 - .02 * wm;
      }
      if (wf > .02) {
        post.uniforms.wfog.value = Math.max(post.uniforms.wfog.value, .5 * wf);
        post.uniforms.fogTop.value.lerp(cFrost, .65 * wf); post.uniforms.fogBot.value.lerp(cFrost, .65 * wf);
        const u = crt.uniforms; u.gS.value.x *= 1 - .1 * wf; u.gS.value.z *= 1 + .12 * wf; u.gH.value.x *= 1 - .08 * wf; u.gH.value.z *= 1 + .1 * wf;
      }
    } catch (e) { }
    // pulse the crystal glow
    const pu = .7 + .3 * Math.sin(tt * 2.2) + (window.__aurora ? .5 : 0); GLOWS.forEach(m => { m.emissiveIntensity = pu });
    if (((tt * 10) | 0) % 10 === 0) ensure();
    // first time in each valley
    if (running && !S.dlg && !CINE.on) {
      if (wm > .6 && !S.bioSeen.marsh) { S.bioSeen.marsh = 1; banner('The Sunken Marsh', 'Mist, peat and willow. Bog iron lies in the mud', '#A9C98A') }
      if (wf > .6 && !S.bioSeen.frost) { S.bioSeen.frost = 1; banner('Frostpeak', 'Silver and frost crystal need the iron pickaxe', '#BFE0F4') }
    }
  };
  const _lg = loadGame; loadGame = function () { const r = _lg(); ensure(); for (const id in GATE) if (S.gate[id] && !GATE[id].done) { GATE[id].done = 1; openGate(id, true) } return r };

  // ---------- two new villagers ----------
  const NV = [
    { id: 'sedge', name: 'Sedge the fen-wife', m: 'vMage', hide: /^(Spellbook|Spellbook_open|1H_Wand|2H_Staff|Mage_Hat)$/, tint: [.86, 1.02, .82], des: .8, coif: '#6E7A4A', bg: '#4A6A5A', rect: MARSH, home: [14, -84] },
    { id: 'alder', name: 'Brother Alder', m: 'vKnight', hide: /^(1H_Sword_Offhand|Badge_Shield|Rectangle_Shield|Round_Shield|Spike_Shield|1H_Sword|2H_Sword|Knight_Helmet)$/, tint: [.9, 1.0, 1.14], des: .7, coif: '#B8C8D8', bg: '#6A7A9A', rect: FROST, home: [94, -30] }
  ];
  Object.assign(VTASTE, {
    sedge: { love: ['wispglass', 'bogberries', 'pie'], like: ['cattails', 'mushrooms', 'berries', 'garlic', 'kale', 'willow'], hate: ['silver', 'carp'],
      say: { love: 'Oh! The bog gives, and so do you. I’ll keep this one for the long nights.', like: 'Now that’s a fine thing to find on a doorstep.', ok: 'Mm. Thank you, child.', hate: 'The marsh would eat that. I’ll let it.' } },
    alder: { love: ['silver', 'frostglass', 'pottage'], like: ['frostwood', 'snowcaps', 'stew', 'pasty', 'logs'], hate: ['eel', 'wispglass'],
      say: { love: 'Providence. Pure providence. Bless you, friend.', like: 'A kindness. The cold is gentler for it.', ok: 'Thank you. The Lord sees small gifts too.', hate: 'I will pray over this. Perhaps it can be forgiven.' } }
  });
  const talk = {
    sedge: [
      ['You’ll want to tread where the reeds are thick. The bog keeps what it swallows.', 'I am Sedge. Gran sent me herbs once, in the old days. She never sent a letter.'],
      ['Bog iron is soft before the fire and hard in the hand. Bring me a lump and I’ll tell you how to read it.', 'The lights on the water? Don’t follow them, child. But don’t scorn them either. Jar one, and it’ll keep you company.'],
      ['Mist this thick is a gift. The marsh hides, and so does anyone who’s earned it.', 'Your gran stood where you’re standing, and said much the same thing.'],
      ['You’ve been good company. The marsh is less lonely with you in it.', 'Come at dusk. The wisps are shy of crowds but they like you.']
    ],
    alder: [
      ['Peace upon you. It is a long climb, and few make it.', 'I am Brother Alder. I keep the old hermitage. The rock keeps its silver, and I keep my silence. Mostly.'],
      ['The cold clarifies. A man has little else to think about.', 'Silver for the abbey’s chalice, they said. The abbey is rubble now. The silver is still here.'],
      ['On clear still nights the sky itself lights up, green and violet. Stand under it with a pickaxe and the stone gives twice.', 'I do not call it a miracle. I merely do not dispute it.'],
      ['You carry warmth in with you. I had forgotten that people could.', 'If the lord comes asking about the silver, I have never met you.']
    ]
  };
  const mkVill = (o) => {
    const g = new THREE.Group(), body = rigged(o.m); body.traverse(c => { if (o.hide.test(c.name)) c.visible = false });
    periodize(body, o.tint, o.des); addCoif(body, o.coif); body.scale.setScalar(.95); g.add(body);
    const mixer = new THREE.AnimationMixer(body), CL = clipsOf(MD[o.m].anims.length ? o.m : 'Rogue_slim'), A = {};
    for (const n of ['Idle', 'Walking_A', 'Interact', 'Cheer']) if (CL[n]) A[n] = mixer.clipAction(CL[n]);
    const x = o.home[0], z = o.home[1];
    const v = Object.assign({ g, body, mixer, A, cur: 'Idle', x, z, tx: x, tz: z, wait: RN(1, 4), r: .42, talking: false, cheer: false, home: { x, z }, rad: 1.4, stay: true }, { id: o.id, name: o.name, m: o.m, hide: o.hide, tint: o.tint, des: o.des, coif: o.coif, bg: o.bg });
    if (A.Idle) { A.Idle.play(); mixer.update(Math.random() * 2) }
    g.position.set(v.x, hgt(v.x, v.z), v.z); g.rotation.y = .4; scene.add(g); solids.push(v); VILL.push(v);
    const b = document.createElement('div'); b.className = 'vbub'; b.textContent = '!'; document.body.appendChild(b); v.bub = b;
    return v;
  };
  for (const o of NV) {
    // find a dry, clear spot near the chosen home
    let hx = o.home[0], hz = o.home[1];
    for (let k = 0; k < 200; k++) { const x = o.home[0] + RN(-8, 8), z = o.home[1] + RN(-8, 8); if (hgt(x, z) > -.1 && !collide(x, z) && Math.abs(x - riverX(z)) > RW + 2) { hx = x; hz = z; break } }
    o.home = [hx, hz]; CULL[o.rect === MARSH ? 'marsh' : 'frost'].push(mkVill(o));
  }
  const _vl = vLines;
  vLines = function (v) {
    if (!talk[v.id]) return _vl(v);
    const fr = S.fr[v.id] || 0, T = talk[v.id], tier = Math.min(T.length - 1, Math.floor(fr / 3)), L = T[tier].slice();
    if (S.weather === 'rain') L.push(v.id === 'sedge' ? 'Rain is welcome. The marsh drinks and gives back mist.' : 'Rain on the rock is the sound of waiting.');
    if (hr() >= 19 || hr() < 5.5) L.push(v.id === 'sedge' ? 'Mind the lights tonight. They’re out.' : 'Look up, if the sky is clear.');
    return { L, after: null };
  };
  // gifts must know them; friend dots on the map are fine as they are
  const _first = v => v.name.split(' ').pop();

  // ---------- event: will-o'-the-wisps in the marsh at night or in fog ----------
  const wispTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(230,255,240,1)'); g.addColorStop(.25, 'rgba(160,255,210,.75)'); g.addColorStop(1, 'rgba(120,255,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t })();
  const wisps = [];
  const wispMat = () => new THREE.SpriteMaterial({ map: wispTex, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const rollWisps = () => {
    for (const w of wisps) scene.remove(w.s); wisps.length = 0;
    if (!S.gate.marsh) return;
    for (let i = 0; i < 6; i++) {
      const p = dry(MARSH, 7, 80, 2, true); if (!p) continue; placed.pop();
      const s = new THREE.Sprite(wispMat()); s.scale.set(1.1, 1.1, 1); s.position.set(p.x, hgt(p.x, p.z) + 1.1, p.z); scene.add(s);
      const l = new THREE.PointLight(0x9FFFD0, 0, 5, 2); l.visible = false; s.add(l);
      wisps.push({ s, l, x: p.x, z: p.z, ox: p.x, oz: p.z, ph: RN(0, 6.28), alive: true });
    }
  };
  let wispDay = -1;
  const nightish = () => hr() >= 19.5 || hr() < 5.3 || S.weather === 'fog';
  EXTRA_T.push((R_, d2) => {
    for (const w of wisps) { if (!w.alive || w.s.material.opacity < .3) continue; if (d2(w) < 2.6 * 2.6) { R_({ kind: 'wisp', w, label: 'Jar the will-o’-the-wisp', tool: 4, cost: 2, at: w }); return } }
  });
  const _fa2 = finishAct;
  finishAct = function (A) {
    const T = A.T;
    if (T && T.kind === 'wisp') {
      const w = T.w; if (!w.alive) return; S.energy = Math.max(0, S.energy - 2); w.alive = false;
      S.wispglass++; const pp = { x: w.x, y: w.s.position.y, z: w.z }; popText(pp, '+1 jar of wisp-light', '#BFFFE0', true); try { fly('wispglass', pp, 1); sparkle(pp, 20, '#BFFFE0') } catch (e) { }
      if (discover('wispglass')) banner('New find: wisp-light', 'Added to your journal', '#BFFFE0'); gainXP('forage', 10); SND('wisp'); hud(); return;
    }
    return _fa2(A);
  };
  // ---------- event: aurora nights over Frostpeak ----------
  const aur = document.createElement('div');
  aur.id = 'auroraFx';
  aur.style.cssText = 'position:fixed;left:0;right:0;top:0;height:68%;overflow:hidden;pointer-events:none;z-index:3;opacity:0;mix-blend-mode:screen;transition:opacity 1.5s';
  aur.innerHTML = '<i class="sky"></i><i class="c1"></i><i class="c2"></i>';
  document.body.appendChild(aur);
  const css = document.createElement('style'); css.textContent = `#auroraFx{-webkit-mask-image:linear-gradient(180deg,#000 35%,transparent);mask-image:linear-gradient(180deg,#000 35%,transparent)}
  #auroraFx i{position:absolute;top:-12%;bottom:0;left:-30%;right:-30%;filter:blur(6px);will-change:transform}
  #auroraFx .sky{background:linear-gradient(180deg,rgba(40,255,160,.5),rgba(70,130,255,.3) 55%,rgba(150,60,220,.12))}
  #auroraFx .c1{background:repeating-linear-gradient(97deg,transparent 0 3%,rgba(80,255,180,.75) 5%,rgba(80,255,180,.1) 8%,transparent 11% 14%);animation:aur1 13s ease-in-out infinite alternate}
  #auroraFx .c2{background:repeating-linear-gradient(83deg,transparent 0 6%,rgba(190,100,255,.6) 9%,rgba(90,200,255,.12) 12%,transparent 16% 21%);animation:aur2 19s ease-in-out infinite alternate}
  @keyframes aur1{from{transform:translateX(-7%) skewX(-9deg) scaleY(.9)}to{transform:translateX(9%) skewX(7deg) scaleY(1.1)}}
  @keyframes aur2{from{transform:translateX(8%) skewX(10deg) scaleY(1.08)}to{transform:translateX(-8%) skewX(-6deg) scaleY(.92)}}`; document.head.appendChild(css); aur.id = 'auroraFx';
  let lastDay = -1, auroraAnn = -1;
  const _fh3 = window.__fh;
  window.__fh = function (dt, time) {
    if (_fh3) _fh3(dt, time);
    if (!running) return;
    if (S.day !== wispDay) { wispDay = S.day; rollWisps() }
    const night = hr() >= 20 || hr() < 5.3;
    window.__aurora = night && S.day % 6 === 0 && S.day > 2;
    const k = (window.__bioK && window.__bioK.f) || 0;
    aur.style.opacity = window.__aurora ? String(Math.min(1, k * 1.6)) : '0'; aur.style.display = window.__aurora ? '' : 'none';
    if (window.__aurora && k > .5 && auroraAnn !== S.day && !S.dlg && !CINE.on) { auroraAnn = S.day; banner('The aurora', 'Silver and frost crystal give a little extra tonight', '#BFFFE0') }
    // wisp drift, fade in at night / fog
    const on = nightish(), mk2 = (window.__bioK && window.__bioK.m) || 0;
    for (const w of wisps) {
      const target = on && w.alive ? 1 : 0, s = w.s.material;
      s.opacity += (target - s.opacity) * Math.min(1, dt * 1.5);
      w.ph += dt * .7; w.x = w.ox + Math.sin(w.ph) * 1.6; w.z = w.oz + Math.cos(w.ph * .8) * 1.6;
      w.s.position.set(w.x, Math.max(hgt(w.x, w.z), -.2) + 1.0 + Math.sin(w.ph * 2.1) * .25, w.z);
      w.l.intensity = 1.1 * s.opacity;
      // they shy away from a player who comes close and fast
      if (w.alive && Math.hypot(player.position.x - w.x, player.position.z - w.z) < 1.1) { w.ox += (w.x - player.position.x) * dt * 1.2; w.oz += (w.z - player.position.z) * dt * 1.2 }
    }
  };

  // distance culling: once a second, show a valley's trees, ores, folk and wisps only when you are within reach of it
  const rectDist = (r, x, z) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
  let cullT = 0; window.__bioNear = { marsh: true, frost: true };
  const _fh4 = window.__fh;
  window.__fh = function (dt, time) {
    if (_fh4) _fh4(dt, time);
    cullT -= dt; if (cullT > 0) return; cullT = .7;
    const p = player.position;
    for (const id of ['marsh', 'frost']) {
      const near = rectDist(id === 'marsh' ? MARSH : FROST, p.x, p.z) < 60;
      if (window.__bioNear[id] === near) continue; window.__bioNear[id] = near;
      for (const o of CULL[id]) { const g = o.g; if (g) g.visible = near; if (o.bub && !near) o.bub.style.display = 'none' }
      if (id === 'marsh') { for (const w of wisps) w.s.visible = near; if (boardG) boardG.visible = near; for (const o of marshExtra) o.visible = near }
      const go = gateObjs[id]; if (go) go.objs.forEach(g => { g.visible = true });
    }
  };
  const wispNear = () => wisps.some(w => w.alive && w.s.material.opacity > .35 && Math.hypot(player.position.x - w.x, player.position.z - w.z) < 9);
  window.__biomes = { MARSH, FROST, GATE, openGate, gateReq, wispNear, S: () => S.gate };
});
