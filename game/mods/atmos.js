// mod: atmos. Cloud shadows drifting over the land, voxel clouds and stars for the wide shots, glowing lamp posts,
// the standing stone and barrow waking at night, and glowing crystals in the mine.
DEMESNE_MODS.push(function atmosMod() {
  const nightK = () => { const h = S.min / 60; return h >= 21 || h < 5 ? 1 : h >= 18.5 ? (h - 18.5) / 2.5 : h < 7 ? 1 - (h - 5) / 2 : 0 };
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })();
  const sprite = (col, size, op) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: op || 1 })); m.scale.setScalar(size); return m };
  const pool = (col, r, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: op || 1 })); m.rotation.x = -Math.PI / 2; return m };

  // ---------- sky: cloud shadows (in the post pass), voxel clouds and stars for the wide shots ----------
  const ivp = new THREE.Matrix4();
  const clouds = new THREE.Group(); scene.add(clouds);
  const cmat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, fog: false });
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * 6.283 + Math.random() * .4, r = 70 + Math.random() * 50, g = new THREE.Group(), n = 6 + Math.floor(Math.random() * 7);
    for (let k = 0; k < n; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), cmat), w = 5 + Math.random() * 6; b.scale.set(w, 2.2 + Math.random() * 1.6, 4 + Math.random() * 4); b.position.set((k - n / 2) * 5.2 + Math.random() * 2, Math.random() * 1.6, (Math.random() - .5) * 6); g.add(b) }
    g.position.set(Math.cos(a) * r, 34 + Math.random() * 10, Math.sin(a) * r); g.userData = { a, r, sp: .006 + Math.random() * .006 }; clouds.add(g);
  }
  const starG = new THREE.BufferGeometry(), sp = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i++) { const a = Math.random() * 6.283, e = .25 + Math.random() * 1.2, r = 150; sp.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3) }
  starG.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xFFF2D0, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);

  // ---------- lamp posts ----------
  const lamps = [];
  try {
    const H = HOUSE; for (const [lx, lz] of [[H.x + 3.3, H.z + 3.8], [FIRE.x - 2.8, FIRE.z + 1.2], [BIN.x + 2.6, BIN.z + 1.6]]) {
      const y = hgt(lx, lz), g = new THREE.Group(); g.position.set(lx, y, lz); scene.add(g);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(.2, .26, .2), new THREE.MeshBasicMaterial({ color: 0xFFD27A, fog: false })); lamp.position.y = 2.0; g.add(lamp);
      const s = sprite(0xFFB45A, 2.6, 0); s.position.y = 2.0; g.add(s);
      const p = pool(0xFF9A48, 2.8, 0); p.position.y = .07; g.add(p);
      const L = new THREE.PointLight(0xFFAA55, 0, 9, 2); L.position.y = 2.1; g.add(L);
      lamps.push({ lamp, s, p, L, ph: Math.random() * 6 });
    }
  } catch (e) { console.error('lamps', e) }

  // ---------- the standing stone and the door in the hill ----------
  const stoneFx = [];
  try {
    const mk = (g, y, col, r, ph) => { const s = sprite(col, r, 0); s.position.y = y; g.add(s); const L = new THREE.PointLight(col, 0, 7, 2); L.position.y = y; g.add(L); const p = pool(col, r * .9, 0); p.position.y = .08; g.add(p); stoneFx.push({ s, L, p, ph, base: 1 }) };
    mk(STN.g, 1.8, 0x7FC4FF, 3.4, 0);
    mk(BRW.g, 1.4, 0x8FFFD0, 3.8, 2);
    mk(SHR.g, 1.0, 0xFFC27A, 2.0, 4);
  } catch (e) { console.error('stone fx', e) }

  // ---------- glowing crystals in the mine ----------
  const crystals = [], mlights = [];
  try {
    const PAL = [[0x1FC8B8, 0x5CF0DC], [0x5C7CFF, 0x9CB4FF], [0x9A4CFF, 0xC48CFF], [0x2CD870, 0x78F0A8]];
    const inMineSpot = (x, z) => { try { return !collide(x, z) } catch (e) { return true } };
    const add = (x, z, big) => {
      const y = hgt(x, z), pc = PAL[Math.floor(Math.random() * PAL.length)], g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.random() * 6.28;
      const n = big ? 5 : 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const h = (big ? .8 : .35) + Math.random() * (big ? 1.1 : .6), w = (big ? .22 : .13) + Math.random() * .08, ox = (Math.random() - .5) * (big ? .9 : .45), oz = (Math.random() - .5) * (big ? .9 : .45);
        const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * .7, w), new THREE.MeshBasicMaterial({ color: pc[0], fog: false })), tip = new THREE.Mesh(new THREE.BoxGeometry(w * .62, h * .4, w * .62), new THREE.MeshBasicMaterial({ color: pc[1], fog: false }));
        base.position.set(ox, h * .35, oz); tip.position.set(ox, h * .7 + h * .15, oz); base.rotation.set((Math.random() - .5) * .35, Math.random() * 3, (Math.random() - .5) * .35); tip.rotation.copy(base.rotation); g.add(base, tip);
      }
      const s = sprite(pc[0], big ? 4.2 : 2.0, .4); s.position.y = big ? .8 : .4; g.add(s);
      const p = pool(pc[0], big ? 3.2 : 1.5, .35); p.position.y = .06; g.add(p);
      MINEG.g.add(g); crystals.push({ g, s, p, ph: Math.random() * 6 });
      if (big && mlights.length < 5) { const L = new THREE.PointLight(pc[0], 0, 11, 2); L.position.set(x, y + 1.0, z); scene.add(L); mlights.push({ L, ph: Math.random() * 6 }) }
    };
    let placed = 0, tries = 0;
    while (placed < 22 && tries++ < 300) {
      const a = Math.random() * 6.283; if (Math.abs(((a - Math.PI + 9.42) % 6.283) - 3.14) < .55 && false) continue;
      if (Math.abs(a - Math.PI) < .5) continue;
      const rr = .5 + Math.random() * .42, x = MINE.x + Math.cos(a) * rr * 9.4 * MS, z = MINE.z + Math.sin(a) * rr * 7.4 * MS;
      if (!inMineSpot(x, z)) continue; if (Math.hypot(x - (MINE.x + 3.6), z - (MINE.z - 3.9)) < 1.6) continue;
      add(x, z, placed < 6); placed++;
    }
  } catch (e) { console.error('crystals', e) }

  // ---------- no grass or bushes growing through the mine floor ----------
  try {
    for (const px of INSTS) { let ch = false; for (let i = 0; i < px.mats.length / 16; i++) { const x = px.mats[i * 16 + 12], z = px.mats[i * 16 + 14]; if (inMine(x, z, 1.04)) { px.mats.fill(0, i * 16, i * 16 + 16); px.mats[i * 16 + 15] = 1; ch = true } } if (ch) fillInst(px) }
  } catch (e) { console.error('mine clear', e) }

  // ---------- one loop for all of it ----------
  let last = performance.now();
  (function loop() {
    const now = performance.now(), t = now / 1000; last = now;
    const nk = nightK(), rain = (typeof WX !== 'undefined' && WX.rain) || 0, ck = typeof caveK === 'number' ? caveK : 0;
    // cloud shadows: only in daylight, gentler under rain (it is all cloud then), none in the mine
    const day = 1 - nk * .85;
    try { ivp.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse).invert(); post.uniforms.ivp.value.copy(ivp); post.uniforms.cld.value = Math.max(0, day * (1 - ck) * (1 - .6 * rain)) } catch (e) { }
    clouds.children.forEach(g => { const u = g.userData; u.a += u.sp * .016; g.position.x = player.position.x + Math.cos(u.a) * u.r; g.position.z = player.position.z + Math.sin(u.a) * u.r });
    cmat.color.setRGB(.55 + .45 * day - .25 * rain, .55 + .45 * day - .25 * rain, .62 + .38 * day - .2 * rain); clouds.visible = ck < .3;
    stars.position.copy(player.position); stars.material.opacity = Math.max(0, nk - .3) * (1 - rain) * (1 - ck);
    // lamps come on at dusk, with a slow breath so they feel alive
    const sn = 1 - .8 * SNOWU.w; // additive glow on snow goes flat white
    lamps.forEach(o => { const f = Math.min(1, nk * 1.6), fl = 1 + .06 * Math.sin(t * 3.1 + o.ph) + .04 * Math.sin(t * 7.3 + o.ph); o.s.material.opacity = f * .9 * fl * (.4 + .6 * sn); o.p.material.opacity = f * .55 * fl * sn; o.L.intensity = f * 1.1 * fl; o.lamp.material.color.setRGB(1, .72 + .2 * f, .35 + .2 * (1 - f)) });
    // the stones wake at night: slow pulses, brighter on a full moon
    let full = 0; try { const m = __occult.moon(); full = m === 4 ? 1 : 0 } catch (e) { }
    stoneFx.forEach(o => { const f = Math.min(1, nk * 1.4) * (.55 + .45 * Math.sin(t * .9 + o.ph)) * (1 + .4 * full); o.s.material.opacity = .8 * f; o.p.material.opacity = .6 * f; o.L.intensity = 1.0 * f });
    // mine crystals shimmer; their lights run only when the mine is near
    const dm = Math.hypot(player.position.x - MINE.x, player.position.z - MINE.z), near = dm < 45 && MINEG.g.visible;
    crystals.forEach(o => { const q = .8 + .2 * Math.sin(t * 1.7 + o.ph) + .06 * Math.sin(t * 6.3 + o.ph); o.s.material.opacity = .5 * q; o.p.material.opacity = .32 * q });
    mlights.forEach(o => { o.L.intensity = near ? (1.0 + .3 * Math.sin(t * 1.3 + o.ph)) * (.6 + .4 * Math.max(ck, .35)) : 0 });
    requestAnimationFrame(loop);
  })();
});
