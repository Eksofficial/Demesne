// mod: caves. The floors under the old mine each have a character of their own, four new kinds of creature with
// attacks you can read on the ground and step out of, two great ones that guard the way, a room with something in
// it on every floor, pools to fish, and finds that the cooking pot and the village care about.
DEMESNE_MODS.push(function cavesMod() {
  const NAMES = ['', 'The old mine', 'The Dripping Gallery', 'The Glowcap Grotto', 'The Amethyst Hollow', 'The Deep Seam'];
  window.__caveName = f => NAMES[f] || `Mine floor ${f}`;
  if (!S.caveBoss || typeof S.caveBoss !== 'object') S.caveBoss = {};
  if (!S.caveEv || typeof S.caveEv !== 'object') S.caveEv = {};
  SAVEX.push({ save() { }, load() { S.caveBoss = S.caveBoss || {}; S.caveEv = S.caveEv || {} } });
  const buff = k => !!(window.__buff && __buff(k));
  const rand = (a, b) => a + Math.random() * (b - a), irand = (a, b) => Math.floor(rand(a, b + 1));
  const give = (k, n, at, col) => { S[k] = (S[k] || 0) + n; popText(at, `+${n} ${ITEMS[k].n[n > 1 ? 1 : 0]}`, col || ITEMS[k].c, true); fly(k, at, Math.min(n, 3)) };

  // ---------- boxes ----------
  const own = []; // materials made for this floor, thrown away with it
  const M = (col, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: C(col), roughness: .85 }, o)); own.push(m); return m };
  const glow = (col, k) => M(col, { emissive: C(col), emissiveIntensity: k || .9, roughness: .3 });
  const bx = (g, m, x, y, z, sx, sy, sz, ry) => { const o = mesh(G.box, m, x, y, z, false); o.scale.set(sx, sy, sz); if (ry) o.rotation.y = ry; g.add(o); return o };
  const floorY = (x, z) => hgt(x, z) + .06;

  // ---------- warnings painted on the floor ----------
  const ringG = new THREE.RingGeometry(.9, 1, 32), discG = new THREE.CircleGeometry(1, 32), planeG = new THREE.PlaneGeometry(1, 1);
  const warnM = o => new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const edgeM = warnM(.95), fillM = warnM(.38), backM = warnM(.18);
  const pool = { circle: [], strip: [] };
  const tele = type => {
    let t = pool[type].find(t => !t.used);
    if (!t) {
      const g = new THREE.Group(), flat = (geo, m) => { const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.renderOrder = 4; g.add(o); return o };
      t = type === 'circle' ? { g, edge: flat(ringG, edgeM), back: flat(discG, backM), fill: flat(discG, fillM) } : { g, back: flat(planeG, backM), fill: flat(planeG, fillM) };
      scene.add(g); pool[type].push(t);
    }
    t.used = true; t.g.visible = true; return t;
  };
  const circleAt = (x, z, r) => { const t = tele('circle'); t.g.position.set(x, floorY(x, z) + .14, z); t.edge.scale.set(r, r, 1); t.back.scale.set(r, r, 1); t.fill.scale.set(.01, .01, 1); t.r = r; return t };
  const stripAt = (x, z, a, len, w) => { const t = tele('strip'); t.g.position.set(x, floorY(x, z) + .14, z); t.g.rotation.y = a; t.len = len; t.w = w; t.back.scale.set(w, len, 1); t.back.position.z = len / 2; t.fill.scale.set(w, .01, 1); t.fill.position.z = 0; return t };
  const fillTo = (t, k) => { if (!t) return; if (t.r) t.fill.scale.set(t.r * k + .01, t.r * k + .01, 1); else { t.fill.scale.set(t.w, t.len * k + .01, 1); t.fill.position.z = t.len * k / 2 } };
  const freeT = t => { if (t) { t.used = false; t.g.visible = false } };

  // ---------- the creatures ----------
  const C_ = { list: [], orbs: [], things: [], rain: [] };
  const BUILD = {
    gloop(g) {
      const a = M('#3EB89A', { transparent: true, opacity: .9, emissive: C('#0E4A3A'), emissiveIntensity: .7 }), b = M('#7AE0C4', { emissive: C('#1E6A54'), emissiveIntensity: .8 }), eye = M('#10241E');
      bx(g, a, 0, .22, 0, .8, .44, .8); bx(g, a, 0, .52, 0, .56, .24, .56); bx(g, b, -.12, .68, -.08, .2, .1, .2);
      bx(g, eye, -.16, .42, .41, .1, .14, .04); bx(g, eye, .16, .42, .41, .1, .14, .04);
    },
    spore(g) {
      const stem = M('#D8D0C0'), cap = M('#9A4A8A', { emissive: C('#3A0E3A'), emissiveIntensity: .7 }), dot = glow('#F0C8F8', .8), eye = M('#2A1426');
      bx(g, stem, 0, .3, 0, .42, .6, .42); bx(g, cap, 0, .68, 0, 1.0, .22, 1.0); bx(g, cap, 0, .88, 0, .7, .2, .7);
      for (const [x, y, z] of [[-.3, .8, .2], [.28, .8, -.22], [.05, 1.0, .08], [-.2, .8, -.34]]) bx(g, dot, x, y, z, .14, .08, .14);
      bx(g, eye, -.1, .38, .22, .08, .1, .03); bx(g, eye, .1, .38, .22, .08, .1, .03);
    },
    roller(g) {
      const sh = M('#7A5A3A'), sh2 = M('#A07848'), dk = M('#3A2A1E'), eye = glow('#FFD27A', 1.2);
      bx(g, sh, 0, .36, -.05, .76, .42, .9); bx(g, sh2, 0, .62, -.1, .5, .16, .66); bx(g, dk, 0, .66, -.1, .06, .12, .7);
      bx(g, dk, 0, .28, .48, .46, .26, .22); bx(g, sh2, 0, .42, .66, .12, .12, .26); bx(g, eye, -.14, .32, .6, .08, .08, .03); bx(g, eye, .14, .32, .6, .08, .08, .03);
      for (const s of [-1, 1]) for (const z of [-.3, 0, .28]) bx(g, dk, s * .42, .1, z, .22, .12, .1);
    },
    moth(g) {
      const bo = M('#C8B8E8', { emissive: C('#7A5AC0'), emissiveIntensity: .6 }), wm = M('#8A7AD0', { emissive: C('#3A2A7A'), emissiveIntensity: .8, transparent: true, opacity: .85 }), eye = glow('#FFF2A8', 1.4);
      bx(g, bo, 0, 0, 0, .22, .22, .46); bx(g, eye, -.07, .04, .25, .06, .06, .04); bx(g, eye, .07, .04, .25, .06, .06, .04);
      g.userData.w = [-1, 1].map(s => { const p = new THREE.Group(); g.add(p); bx(p, wm, s * .34, 0, -.02, .5, .05, .42); bx(p, wm, s * .26, 0, -.3, .32, .05, .2); p.userData.s = s; return p });
      g.userData.core = bo;
    },
    grumbler(g) {
      const sh = M('#6E625A'), sh2 = M('#8A7A6C'), moss = M('#5A8A4A'), cl = M('#A8684A'), eye = glow('#FFB040', 1.4), dk = M('#3A302A');
      bx(g, sh, 0, .9, 0, 2.3, .9, 1.7); bx(g, sh2, 0, 1.5, -.15, 1.6, .4, 1.2); bx(g, moss, -.4, 1.76, -.3, .7, .16, .6); bx(g, moss, .6, 1.42, .3, .4, .14, .4);
      for (const s of [-1, 1]) { bx(g, cl, s * 1.45, .8, .75, .65, .55, .7); bx(g, cl, s * 1.45, 1.12, 1.15, .55, .2, .3); bx(g, sh2, s * .42, 1.34, .92, .18, .3, .18); bx(g, eye, s * .42, 1.56, .96, .18, .16, .14); for (const z of [-.55, .05, .55]) bx(g, dk, s * 1.3, .3, z - .1, .6, .2, .2) }
    },
    elder(g) {
      const stem = M('#C8C0B0'), cap = M('#3A8A6A', { emissive: C('#0E3A2A'), emissiveIntensity: .8 }), dot = glow('#B8FFD8', 1.1), eye = glow('#FFD27A', 1.3), dk = M('#4A3A30');
      bx(g, stem, 0, .9, 0, 1.1, 1.8, 1.1); bx(g, dk, 0, .15, 0, 1.5, .3, 1.5); bx(g, cap, 0, 2.05, 0, 2.8, .5, 2.8); bx(g, cap, 0, 2.5, 0, 2.0, .45, 2.0); bx(g, cap, 0, 2.86, 0, 1.1, .3, 1.1);
      for (const [x, y, z] of [[-.9, 2.34, .8], [.8, 2.34, -.6], [.2, 3.04, .2], [-.6, 2.76, -.5], [1.0, 2.34, .9]]) bx(g, dot, x, y, z, .34, .14, .34);
      bx(g, eye, -.26, 1.3, .57, .2, .14, .04); bx(g, eye, .26, 1.3, .57, .2, .14, .04); bx(g, dk, 0, .9, .57, .5, .1, .04);
    }
  };
  const KIND = {
    gloop: { n: 'cave jelly', hp: 3, r: .5, xp: 8 }, spore: { n: 'spore-cap', hp: 4, r: .55, xp: 10 }, roller: { n: 'stone beetle', hp: 4, r: .6, xp: 12 },
    moth: { n: 'glimmer moth', hp: 2, r: .45, xp: 9 }, grumbler: { n: 'Old Grumbler', hp: 18, r: 1.6, xp: 60, boss: 1 }, elder: { n: 'the Glowcap Elder', hp: 24, r: 1.5, xp: 90, boss: 1 }
  };
  const spawn = (kind, x, z) => {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); BUILD[kind](body); g.position.set(x, floorY(x, z), z); scene.add(g);
    const K = KIND[kind], f = { kind, g, body, x, z, hp: K.hp, max: K.hp, r: K.r, alive: true, st: 'idle', t: rand(.5, 1.5), kb: { x: 0, z: 0 }, ph: rand(0, 6), K, n: 0 };
    C_.list.push(f); return f;
  };

  // ---------- being hurt ----------
  let safeT = 0;
  const _hp = hurtPlayer;
  hurtPlayer = function (n, from) { if (safeT > 0 || S.dlg) return;   // nothing bites while you are reading or fishing
    safeT = .9; return _hp(buff('guard') ? Math.ceil(n / 2) : n, from) };
  const P = () => player.position;
  const pdist = (x, z) => Math.hypot(P().x - x, P().z - z);
  const inCircle = (t, x, z) => { if (pdist(x, z) < t + .25 && !fading) return true; return false };

  // ---------- behaviour ----------
  const move = (f, dx, dz, lim) => { const nx = f.x + dx, nz = f.z + dz; if (!inMine(nx, nz, lim || .85)) return false; if (!f.K.boss && window.__cavePool && Math.hypot(nx - __cavePool.x, nz - __cavePool.z) < 1.3) return true; f.x = nx; f.z = nz; return true };
  const face = (f, x, z) => { f.g.rotation.y = Math.atan2(x - f.x, z - f.z) };
  const toward = (f, sp, dt, keep) => { const dx = P().x - f.x, dz = P().z - f.z, d = Math.hypot(dx, dz) || 1; const s = keep ? (d > keep + .4 ? 1 : d < keep - .4 ? -1 : 0) : (d > 1 ? 1 : 0); move(f, dx / d * sp * s * dt, dz / d * sp * s * dt); face(f, P().x, P().z) };
  const wind = (f, what, dur) => { f.st = 'wind'; f.atk = what; f.t = f.dur = dur };
  const rest = (f, dur) => { f.st = 'rest'; f.t = dur; freeT(f.tl); f.tl = null };
  const startStrip = (f, len, w, dur, what) => { f.a = Math.atan2(P().x - f.x, P().z - f.z); f.g.rotation.y = f.a; f.tl = stripAt(f.x, f.z, f.a, len, w); f.len = len; wind(f, what, dur); SND('rumble', f) };
  const startRing = (f, x, z, r, dur, what, snd) => { f.tx = x; f.tz = z; f.tr = r; f.tl = circleAt(x, z, r); wind(f, what, dur); SND(snd, { x, y: .4, z }) };
  const strike = (f, dmg) => {
    const fp = { x: f.tx, y: floorY(f.tx, f.tz) + .2, z: f.tz };
    emit(fp, 18, f.atk === 'puff' || f.atk === 'burst' ? ['#D8A0E0', '#B8FFD8', '#F4E0FF'] : ['#B8B0A4', '#7A6A5C'], { size: .1, up: 2, spread: f.tr, life: .8 });
    if (inCircle(f.tr, f.tx, f.tz)) hurtPlayer(dmg, { x: f.tx, z: f.tz });
  };
  const AI = {
    gloop(f, dt, d) {
      if (f.st === 'idle') { if (d < 7) toward(f, 1.1, dt); if (d < 5 && (f.t -= dt) <= 0) startRing(f, P().x, P().z, 1.05, .85, 'leap', 'squish') }
      else if (f.st === 'wind') { f.body.scale.set(1.25, .6, 1.25); face(f, f.tx, f.tz); if ((f.t -= dt) <= 0) { f.st = 'leap'; f.t = .45; f.sx = f.x; f.sz = f.z; f.body.scale.set(.85, 1.25, .85) } }
      else if (f.st === 'leap') { f.t -= dt; const k = Math.min(1, 1 - f.t / .45); f.x = f.sx + (f.tx - f.sx) * k; f.z = f.sz + (f.tz - f.sz) * k; f.lift = Math.sin(k * Math.PI) * 1.4; if (k >= 1) { f.lift = 0; strike(f, 5); SND('squish', f); rest(f, 1.3) } }
      else { f.body.scale.set(1.12, .82, 1.12); if ((f.t -= dt) <= 0) { f.st = 'idle'; f.t = rand(.4, 1.2); f.body.scale.set(1, 1, 1) } }
      if (f.st === 'idle') f.body.scale.y = 1 + Math.sin(performance.now() / 180 + f.ph) * .08;
    },
    spore(f, dt, d) {
      if (f.st === 'idle') { if (d < 8 && d > 1.6) toward(f, .6, dt); if (d < 3 && (f.t -= dt) <= 0) startRing(f, f.x, f.z, 2.2, 1.15, 'puff', 'swell') }
      else if (f.st === 'wind') { const k = 1 - f.t / f.dur; f.body.scale.setScalar(1 + k * .35); f.body.rotation.z = Math.sin(performance.now() / 40) * .05 * k; if ((f.t -= dt) <= 0) { strike(f, 6); SND('puff', f); f.body.scale.setScalar(.85); f.body.rotation.z = 0; rest(f, 2.2) } }
      else if ((f.t -= dt) <= 0) { f.st = 'idle'; f.t = .3; f.body.scale.setScalar(1) }
    },
    roller(f, dt, d) {
      if (f.st === 'idle') { if (d < 9) toward(f, 1.3, dt, 3.6); if (d < 6.5 && (f.t -= dt) <= 0) startStrip(f, 6, 1.1, 1, 'roll') }
      else if (f.st === 'wind') { f.body.position.x = Math.sin(performance.now() / 30) * .06; if ((f.t -= dt) <= 0) { f.st = 'roll'; f.t = .85; f.hit = 0; f.body.position.x = 0; freeT(f.tl); f.tl = null; SND('roll', f) } }
      else if (f.st === 'roll') {
        f.t -= dt; f.body.rotation.x += dt * 18;
        const ok = move(f, Math.sin(f.a) * 7 * dt, Math.cos(f.a) * 7 * dt, .84);
        if (!f.hit && pdist(f.x, f.z) < .9) { f.hit = 1; hurtPlayer(7, f) }
        if (!ok) { f.body.rotation.x = 0; f.st = 'dazed'; f.t = 2; SND('crack', f); camShake = Math.max(camShake, .2); popText({ x: f.x, y: floorY(f.x, f.z) + 1.3, z: f.z }, 'Dazed!', '#FFE07A', true) }
        else if (f.t <= 0) { f.body.rotation.x = 0; rest(f, 1.2) }
      } else if (f.st === 'dazed') { f.body.rotation.z = Math.sin(performance.now() / 120) * .2; if ((f.t -= dt) <= 0) { f.body.rotation.z = 0; f.st = 'idle'; f.t = .8 } }
      else if ((f.t -= dt) <= 0) { f.st = 'idle'; f.t = rand(.5, 1.2) }
    },
    moth(f, dt, d) {
      const w = f.body.userData.w, flap = Math.sin(performance.now() / 55 + f.ph) * .7; for (const p of w) p.rotation.z = flap * p.userData.s;
      f.lift = 1.15 + Math.sin(performance.now() / 300 + f.ph) * .15;
      if (f.st === 'idle') { if (d < 10) toward(f, 1.5, dt, 4.4); if (d < 7.5 && (f.t -= dt) <= 0) startStrip(f, 6.5, .45, 1, 'orb') }
      else if (f.st === 'wind') { f.body.userData.core.emissiveIntensity = .6 + (1 - f.t / f.dur) * 2.4; if ((f.t -= dt) <= 0) { fireOrb(f); f.body.userData.core.emissiveIntensity = .6; rest(f, 1.6) } }
      else if ((f.t -= dt) <= 0) { f.st = 'idle'; f.t = rand(.8, 1.6) }
    },
    grumbler(f, dt, d) {
      if (f.st === 'idle') { toward(f, 1.0, dt, 1.8); if ((f.t -= dt) <= 0) { if (f.n++ % 2 === 0 && d < 4) startRing(f, f.x, f.z, 3, 1.3, 'slam', 'roar'); else startStrip(f, 8, 2.4, 1.3, 'charge') } }
      else if (f.st === 'wind') { f.body.position.y = f.atk === 'slam' ? (1 - f.t / f.dur) * .6 : 0; f.body.position.x = f.atk === 'charge' ? Math.sin(performance.now() / 30) * .08 : 0; if ((f.t -= dt) <= 0) { f.body.position.set(0, 0, 0); if (f.atk === 'slam') { strike(f, 9); SND('thud', f); camShake = .35; rest(f, 1.9) } else { f.st = 'roll'; f.t = .9; f.hit = 0; freeT(f.tl); f.tl = null; SND('roll', f) } } }
      else if (f.st === 'roll') { f.t -= dt; const ok = move(f, Math.sin(f.a) * 7.5 * dt, Math.cos(f.a) * 7.5 * dt, .76); if (!f.hit && pdist(f.x, f.z) < 1.7) { f.hit = 1; hurtPlayer(9, f) } if (!ok) { f.st = 'dazed'; f.t = 2.6; SND('crack', f); camShake = .35; popText({ x: f.x, y: floorY(f.x, f.z) + 2.4, z: f.z }, 'Dazed! Strike now', '#FFE07A', true) } else if (f.t <= 0) rest(f, 1.5) }
      else if (f.st === 'dazed') { f.body.rotation.z = Math.sin(performance.now() / 140) * .1; if ((f.t -= dt) <= 0) { f.body.rotation.z = 0; f.st = 'idle'; f.t = .7 } }
      else if ((f.t -= dt) <= 0) { f.st = 'idle'; f.t = 1 }
    },
    elder(f, dt, d) {
      face(f, P().x, P().z);
      if (f.hp <= f.max / 2 && !f.called) { f.called = 1; for (const s of [-1, 1]) spawn('gloop', f.x + s * 2.2, f.z + 1.2); SND('roar', f); popText({ x: f.x, y: floorY(f.x, f.z) + 3.4, z: f.z }, 'It calls the jellies!', '#B8FFD8', true) }
      if (f.st === 'idle') { if ((f.t -= dt) <= 0 && d < 12) { if (f.n++ % 2 === 0) startRing(f, f.x, f.z, 3.6, 1.6, 'burst', 'swell'); else { const at = [[P().x, P().z], [P().x + rand(-2.4, 2.4), P().z + rand(-2.4, 2.4)], [P().x + rand(-2.4, 2.4), P().z + rand(-2.4, 2.4)]]; for (const [x, z] of at) C_.rain.push({ x, z, t: 1.25, dur: 1.25, tl: circleAt(x, z, 1.1) }); SND('rumble', f); wind(f, 'rain', 1.25) } } }
      else if (f.st === 'wind') { const k = 1 - f.t / f.dur; f.body.scale.set(1 + k * .08, 1 - k * .1, 1 + k * .08); if ((f.t -= dt) <= 0) { f.body.scale.set(1, 1, 1); if (f.atk === 'burst') { strike(f, 9); SND('puff', f); camShake = .3 } rest(f, 2.1) } }
      else if ((f.t -= dt) <= 0) { f.st = 'idle'; f.t = .8 }
    }
  };
  const orbG = new THREE.BoxGeometry(.26, .26, .26), orbM = new THREE.MeshBasicMaterial({ color: 0xc8a8ff });
  const fireOrb = f => { const m = new THREE.Mesh(orbG, orbM); scene.add(m); C_.orbs.push({ m, x: f.x, z: f.z, vx: Math.sin(f.a) * 3.6, vz: Math.cos(f.a) * 3.6, t: 2.2 }); SND('orb', f) };
  const dropOrb = o => { emit({ x: o.x, y: o.m.position.y, z: o.z }, 8, ['#C8A8FF', '#FFFFFF'], { size: .07, up: 1.5, life: .5 }); scene.remove(o.m); o.dead = true };

  // ---------- hitting back ----------
  const bar = document.createElement('div'); bar.id = 'bossBar'; bar.innerHTML = '<b></b><div><i></i></div>'; document.body.appendChild(bar);
  const css = document.createElement('style');
  css.textContent = `#bossBar{position:fixed;left:50%;top:146px;transform:translateX(-50%);width:min(380px,80vw);display:none;z-index:6;pointer-events:none;text-align:center;font:600 15px Georgia,serif;color:#FFE9C0;text-shadow:0 1px 4px #000}
#bossBar div{height:12px;margin-top:4px;border-radius:7px;background:rgba(0,0,0,.6);border:2px solid rgba(255,214,150,.45);overflow:hidden}#bossBar i{display:block;height:100%;background:linear-gradient(90deg,#B4432F,#F0904A)}`;
  document.head.appendChild(css);
  const hitFoe = f => {
    const y = floorY(f.x, f.z), fp = { x: f.x, y: y + (f.lift || 0) + Math.min(1.6, f.r), z: f.z };
    f.hp -= comboHit(fp) * (f.st === 'dazed' ? 2 : 1); SND('clang', fp); impact(f.g, fp, { punch: f.K.boss ? .1 : .3, shake: .18, stop: .07, col: '#E8F0D0' });
    emit(fp, 9, ['#E8E0C8', '#B8E0D0', '#8A7A6C'], { size: .09, up: 3, spread: .3 });
    if (!f.K.boss) { hpShow(fp, Math.max(0, f.hp), f.max); const d = pdist(f.x, f.z) || 1; f.kb.x = (f.x - P().x) / d * 5; f.kb.z = (f.z - P().z) / d * 5; if (f.st === 'wind' && f.kind !== 'roller') { rest(f, .5); f.body.scale.set(1, 1, 1) } }
    if (f.hp <= 0) kill(f, fp);
  };
  const kill = (f, fp) => {
    f.alive = false; f.die = 0; freeT(f.tl); f.tl = null; SND('crack', fp); camShake = .28; hitStop = Math.max(hitStop, .1);
    sparkle(fp, f.K.boss ? 60 : 20, '#D8FFE8', { r: f.r, h: 1, up: 1.4, life: 1.3 }); gainXP('mine', f.K.xp, fp);
    if (f.kind === 'gloop') give('gel', irand(1, 2), fp);
    else if (f.kind === 'spore') give('glowcap', irand(1, 2), fp);
    else if (f.kind === 'roller') { Math.random() < .12 ? give('amethyst', 1, fp) : give('stone', irand(1, 3), fp) }
    else if (f.kind === 'moth') { if (Math.random() < .3) give('pearl', 1, fp); else { const c = irand(6, 12); S.coins += c; popText(fp, `+${c} pennies`, '#F3B85A'); flyCoins(fp, c) } }
    else if (f.kind === 'grumbler') {
      S.caveBoss.g = S.day; give('crabmeat', 6, fp); S.coins += 150; flyCoins(fp, 150); window.__recipePage && __recipePage('Under its shell: a recipe page');
      setDownLadder({ x: f.x, z: f.z }); SND('level');
      banner('Old Grumbler is beaten', '150 pennies, and the old hoist by the mine ladder now goes straight to floor 3', '#F6D24A');
    } else if (f.kind === 'elder') {
      S.caveBoss.e = S.day; give('glowcap', 5, fp); give('pearl', 2, fp); S.coins += 300; flyCoins(fp, 150); window.__recipePage && __recipePage('Tucked in its roots: a recipe page'); SND('legend');
      banner('The Glowcap Elder sleeps', '300 pennies and its treasures. The old miner’s chest is yours', '#B8FFD8');
      for (const o of C_.list) if (o !== f && o.alive) kill(o, { x: o.x, y: floorY(o.x, o.z) + .5, z: o.z });
    }
    hud();
  };
  const _sl = slash;
  slash = function (at) {
    _sl(at); if (MFL.f === 1) return;
    const p = P(), fx = Math.sin(player.rotation.y), fz = Math.cos(player.rotation.y);
    for (const f of C_.list) { if (!f.alive) continue; const dx = f.x - p.x, dz = f.z - p.z, d = Math.hypot(dx, dz); if (d < 2.3 + f.r && (dx * fx + dz * fz) / (d || 1) > -.2) hitFoe(f) }
    for (const o of C_.orbs) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (!o.dead && d < 2.4 && (dx * fx + dz * fz) / (d || 1) > -.2) { SND('perfect', o); dropOrb(o) } }
  };
  { const _fh2 = foeHit; foeHit = function (f) { const was = f.alive; _fh2(f); if (was && !f.alive && f.type === 'crab' && Math.random() < .65) give('crabmeat', 1, { x: f.x, y: hgt(f.x, f.z) + .8, z: f.z }) } }

  // ---------- rooms: things to find ----------
  const solidsOf = [];
  const solid = (x, z, r) => { const s = { x, z, r }; solids.push(s); solidsOf.push(s) };
  const clearAround = (x, z, r) => { for (const rk of MFL.rocks.slice()) if (Math.hypot(rk.x - x, rk.z - z) < r) { if (rk.ladder) { const o = MFL.rocks.find(q => q !== rk && Math.hypot(q.x - x, q.z - z) >= r); if (o) o.ladder = 1; else continue } scene.remove(rk.g); MFL.rocks.splice(MFL.rocks.indexOf(rk), 1); let i = ROCKS.indexOf(rk); if (i >= 0) ROCKS.splice(i, 1); i = solids.indexOf(rk); if (i >= 0) solids.splice(i, 1) } };
  const taken = [];
  const spotFor = (minD) => {
    for (let i = 0; i < 40; i++) { const p = freeSpot(.6); if (!p) continue; if (taken.some(t => Math.hypot(t.x - p.x, t.z - p.z) < minD)) continue; if (Math.hypot(p.x - LADP.x, p.z - LADP.z) < 1.5) continue; return p }
    return null;
  };
  const thing = (type, p, g, label, use, r) => { g.position.set(p.x, floorY(p.x, p.z), p.z); scene.add(g); const t = { type, x: p.x, z: p.z, g, label, use, r: r || 2 }; C_.things.push(t); return t };
  const alive = () => C_.list.some(f => f.alive) || MFL.foes.some(f => f.alive);
  const done = () => { S.caveEv[MFL.f] = S.day };
  const CHIMES = [];
  const COLS = [['red', '#FF7A6A'], ['gold', '#FFD860'], ['green', '#6AE89A'], ['blue', '#7AB8FF']];
  let seq = [], seqAt = 0, seqShow = -1, seqT = 0, seen = false;
  const lit = (k, on) => { k.m.emissiveIntensity = on ? 2.6 : .35; k.g.scale.setScalar(on ? 1.18 : 1) };
  const playSeq = () => { seqAt = 0; seqShow = 0; seqT = .8 };
  const ring = k => {
    if (seqShow >= 0) return;
    lit(k, true); k.off = .4; SND('chime' + (k.i + 1), k);
    if (k.i !== seq[seqAt]) { toast('A sour note. Watch the crystals again'); SND('deny'); playSeq(); return }
    if (++seqAt < seq.length) return;
    for (const c of CHIMES) { c.live = false; lit(c, true) } done(); SND('level');
    const at = { x: k.x, y: floorY(k.x, k.z) + 1.4, z: k.z }; give('pearl', 1, at); give('amethyst', 1, at); sparkle(at, 30, '#E8E4FF', { r: 1, h: 1, up: 1.5, life: 1.4 }); banner('The crystals sing', 'Something rolls out from between them', '#B8C8FF'); hud();
  };
  const EVENTS = {
    chest(p) {
      const g = new THREE.Group(), w = M('#7A5230'), iron = M('#4A4A52'), gold = glow('#F6D24A', .5);
      bx(g, w, 0, .25, 0, .9, .5, .6); const lid = bx(g, w, 0, .6, 0, .94, .22, .64); bx(g, iron, -.3, .36, 0, .1, .74, .66); bx(g, iron, .3, .36, 0, .1, .74, .66); bx(g, gold, 0, .42, .32, .16, .18, .05);
      solid(p.x, p.z, .45);
      const t = thing('chest', p, g, () => t.open ? 'The chest is empty' : alive() ? 'A chest. Something guards it: clear the floor first' : 'Open the chest', () => {
        if (t.open || alive()) return; t.open = true; done(); lid.position.set(0, .82, -.3); lid.rotation.x = -.9; SND('chest', t);
        const at = { x: t.x, y: floorY(t.x, t.z) + 1, z: t.z }, c = 20 + MFL.f * 12 + irand(0, 20); S.coins += c; flyCoins(at, c); popText(at, `+${c} pennies`, '#F3B85A', true);
        give(['gel', 'glowcap', 'gel', 'pearl'][irand(0, 3)], irand(1, 2), at); if (Math.random() < .25) window.__recipePage && __recipePage('A recipe page in the chest'); sparkle(at, 24, '#FFE07A'); hud();
      });
    },
    shrine(p) {
      const g = new THREE.Group(), st = M('#8A867C'), mo = M('#5A7A4A'), fl = glow('#9FE8FF', 1.2);
      bx(g, st, 0, .15, 0, 1, .3, 1); bx(g, st, 0, .75, 0, .44, .9, .44); bx(g, mo, 0, 1.24, 0, .62, .12, .62); const f = bx(g, fl, 0, 1.55, 0, .18, .3, .18); solid(p.x, p.z, .45);
      const off = () => ['berries', 'nuts', 'mushrooms'].find(k => S[k] >= 2);
      const t = thing('shrine', p, g, () => t.used ? 'The little flame burns quietly' : off() ? `Leave 2 ${ITEMS[off()].n[1]} on the old stone` : 'An old stone. It would take 2 berries, nuts or mushrooms', () => {
        const k = off(); if (t.used || !k) return; t.used = true; done(); S[k] -= 2; const b = ['guard', 'strong', 'lantern', 'brisk'][irand(0, 3)]; S.buff = { k: b, from: 'shrine' }; f.scale.y *= 1.8;
        SND('shrine', t); sparkle({ x: t.x, y: floorY(t.x, t.z) + 1.5, z: t.z }, 30, '#9FE8FF', { r: .6, h: 1.2, up: 1.4, life: 1.5 }); banner(__BUFF[b].n, `A blessing: ${__BUFF[b].d}, until you sleep`, '#9FE8FF'); hud();
      });
    },
    satchel(p) {
      const g = new THREE.Group(), l = M('#8A6038'), d = M('#5A3A20'), lamp = glow('#FFB040', 1.2);
      bx(g, l, 0, .18, 0, .55, .36, .4); bx(g, d, 0, .38, .02, .58, .1, .44); bx(g, d, .5, .12, .2, .14, .2, .14); bx(g, lamp, .5, .28, .2, .1, .12, .1);
      const t = thing('satchel', p, g, () => 'Look in the lost miner’s satchel', () => {
        done(); SND('find', t); const at = { x: t.x, y: floorY(t.x, t.z) + 1, z: t.z };
        if (!(window.__recipePage && __recipePage('In a miner’s satchel'))) { give('copper', 3, at); give('amethyst', 1, at) } else toast('A recipe page, folded small, and a stub of candle');
        scene.remove(t.g); C_.things.splice(C_.things.indexOf(t), 1); hud();
      });
    },
    spring(p) {
      const g = new THREE.Group(), st = M('#7A8088'), wa = glow('#7AD8F0', .6);
      for (let i = 0; i < 8; i++) { const a = i * .785; bx(g, st, Math.cos(a) * .6, .14, Math.sin(a) * .6, .32, .28, .32, -a) } bx(g, wa, 0, .14, 0, .9, .1, .9); solid(p.x, p.z, .6);
      const t = thing('spring', p, g, () => t.used ? 'The spring bubbles gently' : 'Drink from the warm spring', () => {
        if (t.used) return; t.used = true; done(); const top = window.__cap ? __cap() : 100, n = Math.max(0, Math.min(45, top - S.energy)); S.energy += n; SND('water', t, .8);
        popText(P(), `+${Math.round(n)} energy`, '#9FE8FF', true); sparkle(P(), 20, '#9FE8FF'); hud();
      });
    },
    chimes() {
      const n = MFL.f >= 4 ? 4 : 3, ps = [];
      for (let i = 0; i < n; i++) { const p = spotFor(1.9); if (!p) break; clearAround(p.x, p.z, 1.2); taken.push(p); ps.push(p) }
      if (ps.length < 3) return;
      ps.forEach((p, i) => {
        const g = new THREE.Group(), m = glow(COLS[i][1], .35), st = M('#6E665C');
        bx(g, st, 0, .12, 0, .6, .24, .6); bx(g, m, 0, .72, 0, .26, 1.0, .26).rotation.z = .08; bx(g, m, .18, .48, .1, .16, .55, .16).rotation.z = -.3; solid(p.x, p.z, .35);
        const t = thing('chime', p, g, () => t.live ? `Strike the ${COLS[i][0]} crystal` : 'The crystal hums', () => t.live && ring(t), 1.9);
        t.i = i; t.m = m; t.live = true; CHIMES.push(t);
      });
      seq = []; for (let i = 0; i < n + (MFL.f >= 5 ? 1 : 0); i++) { let k; do k = irand(0, ps.length - 1); while (k === seq[i - 1]); seq.push(k) }
      seqShow = -1; seen = false;
    }
  };
  const patch = () => {
    for (let i = 0; i < 4; i++) {
      const p = spotFor(1.1); if (!p) continue; taken.push(p);
      const g = new THREE.Group(), st = M('#D8F0DC'), cap = glow('#5CE8A0', .8);
      for (const [x, z, s] of [[0, 0, 1], [.28, .12, .65], [-.2, .24, .5]]) { bx(g, st, x, .14 * s, z, .09 * s, .28 * s, .09 * s); bx(g, cap, x, .32 * s, z, .34 * s, .14 * s, .34 * s) }
      const t = thing('cap', p, g, () => 'Pick the glowcap', () => { give('glowcap', 1, { x: t.x, y: floorY(t.x, t.z) + .8, z: t.z }); SND('harvest', t); gainXP('forage', 4); scene.remove(t.g); C_.things.splice(C_.things.indexOf(t), 1); hud(); S.caveEv['cap' + MFL.f] = S.day }, 1.6);
    }
  };
  const pondAt = p => {
    const g = new THREE.Group(), wa = M('#1E5A6A', { roughness: .15, metalness: .2, emissive: C('#0A2A34'), emissiveIntensity: .8 }), st = M('#6E665C');
    const d = new THREE.Mesh(discG, wa); d.rotation.x = -Math.PI / 2; d.scale.set(1.45, 1.15, 1); d.position.y = .06; g.add(d);
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; bx(g, st, Math.cos(a) * 1.55, .08, Math.sin(a) * 1.25, .36 + (i % 3) * .08, .18 + (i % 2) * .08, .34, -a) }
    g.position.set(p.x, floorY(p.x, p.z), p.z); scene.add(g); C_.pond = g; solid(p.x, p.z, .95); window.__cavePool = { x: p.x, z: p.z };
  };

  // ---------- what each floor looks like ----------
  const deco = f => {
    const add = (mk, n, r) => { for (let i = 0; i < n; i++) { const p = spotFor(r || .8); if (!p) continue; const g = new THREE.Group(); mk(g, i); g.position.set(p.x, floorY(p.x, p.z), p.z); MFL.deco.add(g) } };
    if (f === 2) { const a = mat('#6A7884'), b = mat('#8A9AA4'), wa = mat('#2E6A78', { roughness: .15, emissive: C('#0A3040'), emissiveIntensity: .6 }); add((g, i) => { const h = .4 + (i % 3) * .25; bx(g, a, 0, h / 2, 0, .34, h, .34); bx(g, b, 0, h + .12, 0, .18, .26, .18); bx(g, a, .3, .12, .1, .2, .24, .2) }, 10); add(g => { bx(g, wa, 0, .02, 0, .9, .02, .6); bx(g, wa, .3, .025, .25, .5, .02, .5) }, 7) }
    if (f === 3) { const st = mat('#C8D8C0'), c1 = mat('#3AD890', { emissive: C('#1A8A58'), emissiveIntensity: .9 }), c2 = mat('#4AB8D8', { emissive: C('#1A6A8A'), emissiveIntensity: .9 }); add((g, i) => { const h = .5 + (i % 4) * .3, c = i % 3 ? c1 : c2; bx(g, st, 0, h / 2, 0, .12, h, .12); bx(g, c, 0, h + .06, 0, .46, .14, .46); bx(g, c, 0, h + .17, 0, .24, .1, .24) }, 12) }
    if (f === 4) { const a = mat('#A070E0', { emissive: C('#4A1A8A'), emissiveIntensity: 1, roughness: .25 }), b = mat('#C8A0F8', { emissive: C('#6A3AB0'), emissiveIntensity: 1, roughness: .25 }); add((g, i) => { bx(g, a, 0, .34, 0, .18, .7 + (i % 3) * .2, .18).rotation.z = .2; bx(g, b, .2, .2, .08, .13, .46, .13).rotation.z = -.45; bx(g, a, -.18, .16, -.06, .12, .36, .12).rotation.z = .5 }, 14) }
    if (f === 5) { const r = mat('#4A4038'), au = mat('#F6C84A', { emissive: C('#8A5A0A'), emissiveIntensity: .8, roughness: .3 }), fire = mat('#FF9A3A', { emissive: C('#FF7A1A'), emissiveIntensity: 1.4 }); add((g, i) => { bx(g, r, 0, .2, 0, .7, .4, .5, i); bx(g, au, .1, .42, .08, .3, .1, .14, i); bx(g, au, -.18, .3, .24, .14, .14, .08) }, 9); add(g => { bx(g, r, 0, .35, 0, .16, .7, .16); bx(g, r, 0, .75, 0, .42, .14, .42); bx(g, fire, 0, .94, 0, .22, .26, .22) }, 4) }
  };

  // ---------- building and clearing a floor ----------
  const clearMine = () => {
    for (const f of C_.list) { scene.remove(f.g); freeT(f.tl) } C_.list.length = 0;
    for (const o of C_.orbs) scene.remove(o.m); C_.orbs.length = 0;
    for (const r of C_.rain) freeT(r.tl); C_.rain.length = 0;
    for (const t of C_.things) scene.remove(t.g); C_.things.length = 0; CHIMES.length = 0; seqShow = -1;
    if (C_.pond) { scene.remove(C_.pond); C_.pond = null } window.__cavePool = null;
    for (const s of solidsOf) { const i = solids.indexOf(s); if (i >= 0) solids.splice(i, 1) } solidsOf.length = 0;
    for (const m of own) m.dispose(); own.length = 0; taken.length = 0; bar.style.display = 'none';
  };
  const _cf = clearFloor; clearFloor = function () { _cf(); clearMine() };
  const MIX = { 2: { bat: 2, gloop: 2 }, 3: { gloop: 2, spore: 2, crab: 1 }, 4: { roller: 2, moth: 2, bat: 1 }, 5: { moth: 1, roller: 1, spore: 1, gloop: 1, crab: 1 } };
  const _bf = buildFloor;
  buildFloor = function (f) {
    _bf(f);
    for (const o of MFL.foes) { scene.remove(o.g); const j = solids.indexOf(o); if (j >= 0) solids.splice(j, 1) } MFL.foes = [];
    taken.push(UPP, ARRP); if (MFL.chest) taken.push(MFL.chest);
    const bossKind = f === 3 && !S.caveBoss.g ? 'grumbler' : f === 5 && !S.caveBoss.e ? 'elder' : null;
    if (bossKind) {
      const p = { x: MINE.x + 1.2, z: MINE.z - .6 }; clearAround(p.x, p.z, 3.2); taken.push({ x: p.x, z: p.z }, { x: p.x + 1.6, z: p.z }, { x: p.x - 1.6, z: p.z }, { x: p.x, z: p.z + 1.6 });
      for (const r of MFL.rocks) r.ladder = 0;
      spawn(bossKind, p.x, p.z).t = 2.5;
    }
    if (f === 2 || f === 4 || Math.random() < .25) { const p = spotFor(3); if (p) { clearAround(p.x, p.z, 2); taken.push(p); pondAt(p) } }
    const mix = bossKind ? (f === 3 ? { bat: 1 } : { moth: 1 }) : MIX[f] || {};
    for (const k in mix) for (let i = 0; i < mix[k]; i++) {
      const p = spotFor(1.8); if (!p) continue; taken.push(p);
      if (k === 'bat') MFL.foes.push(makeBat(p.x, p.z)); else if (k === 'crab') MFL.foes.push(makeCrab(p.x, p.z)); else spawn(k, p.x, p.z).t = rand(1.2, 2.5);
    }
    if (!bossKind && S.caveEv[f] !== S.day) {
      // each floor leans to something different, and the same room twice in a row is rare
      const all = ['chest', 'shrine', 'satchel', 'spring', 'chimes'], k = all[(S.day * 3 + f * 2 + (Math.random() < .3 ? irand(1, 4) : 0)) % all.length];
      if (k === 'chimes') EVENTS.chimes(); else { const p = spotFor(2); if (p) { clearAround(p.x, p.z, 1.4); taken.push(p); EVENTS[k](p) } }
    }
    if (S.caveEv['cap' + f] !== S.day && (f === 3 || Math.random() < .35)) patch();
    deco(f);
  };
  // the old miner's chest waits behind the Elder
  const _oc = openChest; openChest = function () { if (C_.list.some(f => f.kind === 'elder' && f.alive)) { toast('The Elder sits between you and the chest'); return } return _oc() };

  // ---------- the hoist: once Grumbler is beaten, floor 3 is a short ride away ----------
  const hoist = new THREE.Group(), HP = { x: LADP.x + 2.1, z: LADP.z - .6 };
  { const w = mat('#8A6A44'), ir = mat('#4A4A52'), rope = mat('#C8B080'); bx(hoist, w, -.45, .7, 0, .16, 1.4, .16); bx(hoist, w, .45, .7, 0, .16, 1.4, .16); bx(hoist, w, 0, 1.44, 0, 1.1, .14, .2); bx(hoist, ir, 0, 1.2, 0, .5, .22, .22); bx(hoist, rope, 0, .8, 0, .06, .7, .06); bx(hoist, w, 0, .42, 0, .5, .1, .5) }
  hoist.position.set(HP.x, hgt(HP.x, HP.z), HP.z); hoist.visible = false; scene.add(hoist);

  EXTRA_T.push((R_, d2) => {
    if (MFL.f === 1) { if (hoist.visible && d2(HP) < 3) R_({ kind: 'cavething', t: { use: () => { if (!S.sword) return toast('Better bring a sword'); goFloor(3) } }, at: HP, label: 'Ride the old hoist to floor 3', tool: 4 }); return }
    let foe = null, bd = 1e9; for (const f of C_.list) { if (!f.alive) continue; const d = Math.hypot(f.x - P().x, f.z - P().z) - f.r; if (d < 2.3 && d < bd) { bd = d; foe = f } }
    if (foe) R_(S.sword ? { kind: 'foe', f: foe, at: foe, label: `Fight ${foe.K.boss ? foe.K.n : 'the ' + foe.K.n}`, tool: 6, cost: 1 } : { label: 'You need a sword down here', none: true });
    let t = null, td = 1e9; for (const q of C_.things) { const d = d2(q); if (d < q.r * q.r && d < td) { td = d; t = q } }
    if (t && !(foe && bd < 1.2)) R_({ kind: 'cavething', t, at: t, label: t.label(), tool: 4 });
  });
  const _fa = finishAct;
  finishAct = function (A) { if (A.T && A.T.kind === 'cavething') { A.T.t.use(); return } return _fa(A) };

  // ---------- every frame underground ----------
  let spk = 0;
  const step = (dt, time) => {
    safeT -= dt;
    if (MFL.f === 1) { hoist.visible = !!(S.caveBoss.g && (S.mineCleared || S.mineDeep > 1) && Math.hypot(P().x - HP.x, P().z - HP.z) < 60); if (C_.list.length || C_.things.length) clearMine(); return }
    if (fading || S.dlg || !running) return;
    let boss = null;
    for (const f of C_.list) {
      if (!f.alive) { f.die += dt; const s = Math.max(0, 1 - f.die * (f.K.boss ? 1 : 2.5)); f.g.scale.setScalar(s || .001); f.g.visible = s > 0; continue }
      const d = pdist(f.x, f.z);
      if (f.kb.x || f.kb.z) { move(f, f.kb.x * dt, f.kb.z * dt); f.kb.x *= Math.exp(-dt * 7); f.kb.z *= Math.exp(-dt * 7) }
      AI[f.kind](f, dt, d);
      if (f.st === 'wind') fillTo(f.tl, 1 - Math.max(0, f.t) / f.dur);
      // you cannot stand inside the big ones
      if (f.K.boss && d < f.r && d > .01) { const nx = f.x + (P().x - f.x) / d * f.r, nz = f.z + (P().z - f.z) / d * f.r; if (inMine(nx, nz, .93)) { P().x = nx; P().z = nz } }
      f.g.position.set(f.x, floorY(f.x, f.z) + (f.lift || 0), f.z);
      if (f.K.boss) boss = f;
    }
    if (boss) { bar.style.display = 'block'; bar.firstChild.textContent = boss.K.n[0].toUpperCase() + boss.K.n.slice(1); bar.querySelector('i').style.width = Math.max(0, boss.hp / boss.max * 100) + '%' } else bar.style.display = 'none';
    for (const o of C_.orbs) { if (o.dead) continue; o.x += o.vx * dt; o.z += o.vz * dt; o.t -= dt; o.m.position.set(o.x, floorY(o.x, o.z) + .8, o.z); o.m.rotation.y += dt * 9; o.m.rotation.x += dt * 7; if (pdist(o.x, o.z) < .6) { hurtPlayer(5, o); dropOrb(o) } else if (o.t <= 0 || !inMine(o.x, o.z, .95)) dropOrb(o) }
    for (let i = C_.orbs.length - 1; i >= 0; i--) if (C_.orbs[i].dead) C_.orbs.splice(i, 1);
    for (let i = C_.rain.length - 1; i >= 0; i--) { const r = C_.rain[i]; r.t -= dt; fillTo(r.tl, 1 - Math.max(0, r.t) / r.dur); if (r.t > 0) continue; const at = { x: r.x, y: floorY(r.x, r.z) + .2, z: r.z }; emit(at, 16, ['#B8B0A4', '#7A6A5C', '#E8E0D0'], { size: .14, up: 2.5, spread: .8 }); SND('crack', at); camShake = Math.max(camShake, .15); if (inCircle(1.1, r.x, r.z)) hurtPlayer(7, r); freeT(r.tl); C_.rain.splice(i, 1) }
    if (CHIMES.length && CHIMES[0].live) {
      if (!seen && CHIMES.some(c => pdist(c.x, c.z) < 3.5)) { seen = true; toast('The crystals chime in turn. Remember the order, then strike them', 5); playSeq() }
      if (seqShow >= 0) { seqT -= dt; if (seqT <= 0) { if (seqShow % 2) lit(CHIMES[seq[(seqShow / 2) | 0]], false); else if (seqShow / 2 < seq.length) { const c = CHIMES[seq[seqShow / 2]]; lit(c, true); SND('chime' + (c.i + 1), c) } seqT = seqShow % 2 ? .22 : .5; seqShow++; if (seqShow >= seq.length * 2) seqShow = -1 } }
    }
    for (const c of CHIMES) if (c.off > 0 && (c.off -= dt) <= 0 && c.live) lit(c, false);
    spk -= dt; if (spk < 0) { spk = .5; const r = MFL.rocks.find(r => r.ladder && r.alive); if (r && buff('lantern')) sparkle({ x: r.x, y: hgt(r.x, r.z) + 1, z: r.z }, 6, '#FFF2A8', { r: .4, h: .5, up: .8, life: .9 }) }
  };
  const _fh = window.__fh;
  window.__fh = function (dt, time) { if (_fh) _fh(dt, time); step(dt, time) };
  // leaving by any road takes the floor with it
  { const _lg = loadGame; loadGame = function () { if (MFL.f > 1) leaveDeepNow(); return _lg() } }

  // ---------- short lessons ----------
  if (window.__biotut) {
    const U = () => useName(), touch = () => matchMedia('(pointer:coarse)').matches;
    const nearP = (o, r) => Math.hypot(player.position.x - o.x, player.position.z - o.z) < r;
    __biotut.TIPS.unshift(
      { id: 'cavefoe', early: 1, t: 'Watch the floor', h: () => `A red ring or strip shows where a blow will land. Step out of it, then strike (${U()}, with the sword) while the creature catches its breath. If you are worn out you only climb back up.`, when: () => MFL.f > 1 },
      { id: 'caveroom', early: 1, t: 'Down here', h: () => `Every floor hides something: chests, old stones, springs, singing crystals. Walk up and press ${U()}. Some floors have a pool for a fishing rod.`, when: () => MFL.f > 1 && C_.things.some(t => nearP(t, 4)) },
      { id: 'boss', early: 1, t: 'A great one', h: () => `It guards the way down. Keep out of the red shapes and strike after each attack. A meal with Stout heart or Strong arm helps.`, when: () => C_.list.some(f => f.K.boss && f.alive) },
      { id: 'cook2', early: 1, t: 'The cooking pot', h: () => `Press ${U()} by the fire. Stir well for a finer dish. Each meal carries an effect until you sleep, so choose with the day in mind. New dishes come to you as you gather.`, when: () => S.pot && nearP(FIRE, 4) },
      { id: 'meals', early: 1, t: 'A meal’s effect', h: () => `The green mark by your energy shows the effect of your last meal. Eating a different dish replaces it. ${touch() ? 'Tap the mark to read it.' : PAD.con ? 'Your cookbook in the journal lists them all.' : 'Click the mark to read it.'}`, when: () => !!S.buff },
      { id: 'reel', early: 1, t: 'Fishing', h: () => `When the float dips, press ${U()}. Then hold to pull the green net right and let go to drift left, keeping the fish inside. Every kind fights differently.`, when: () => S.rod && window.__fishing && !!__fishing.where() },
      { id: 'fishlog', early: 1, t: 'The fish log', h: () => `Fish live in the river, the marsh, the Frostpeak ice and cave pools, and change with season, weather and hour. Open the journal (${PAD.con ? 'Triangle' : touch() ? 'the book button' : keyName(BIND.journal).toUpperCase()}) and choose Fish log for clues.`, when: () => (S.fished || 0) >= 2 }
    );
  }
  window.__caves = { C: C_, step, spawn, hitFoe, events: EVENTS, chimes: CHIMES, seq: () => seq, ring, HP, hoist };
});
