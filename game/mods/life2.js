// Ambient life and polish: falling leaves / petals, river mist, rain splashes, water ripples, footprints, interior dust, breathing, title-screen orbit, painted UI frame.
DEMESNE_MODS.push(function life2() {
  const V3 = THREE.Vector3, WATERY = -.55;
  const inside = () => window.__interior && __interior.isIn(player.position.x, player.position.z);
  const sstp = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
  const rnd = Math.random;

  // ---------- falling leaves (autumn) and blossom petals (spring)
  let leafInit = 0; const NL = 150, lgy = new Float32Array(150), lp = new Float32Array(NL * 3), lc = new Float32Array(NL * 3), lv = [];
  const LCOL = { aut: ['#E8832A', '#F2B63A', '#C9552A', '#D99A3A', '#B8472A'], spr: ['#F6C6D8', '#FFE6EE', '#F2A8C4', '#FFF4C0'] };
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  const lm = new THREE.PointsMaterial({ size: .3, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true });
  const leaves = new THREE.Points(lg, lm); leaves.frustumCulled = false; scene.add(leaves);
  const lcol = new THREE.Color();
  function recolor(set) { for (let i = 0; i < NL; i++) { lcol.set(LCOL[set][i % LCOL[set].length]).convertSRGBToLinear(); lc.set([lcol.r, lcol.g, lcol.b], i * 3) } lg.attributes.color.needsUpdate = true }
  for (let i = 0; i < NL; i++) { lp[i * 3] = rnd() * 28 - 14; lp[i * 3 + 1] = rnd() * 12; lp[i * 3 + 2] = rnd() * 28 - 14; lv.push({ f: .5 + rnd() * .7, ph: rnd() * 6.28, sw: .5 + rnd() }) }
  let leafSet = '';
  function tickLeaves(dt, t) {
    const si = seasonIdx(S.day), want = si === 0 ? 'aut' : si === 2 ? 'spr' : '', rain = (window.__rainV || 0);
    const bk = window.__bioK, away = bk && bk.m + bk.f > .3;   // no orchard leaves out in the valleys
    const tgt = want && !away && !inside() && rain < .4 ? (want === 'aut' ? .95 : .8) : 0; lm.opacity += (tgt - lm.opacity) * Math.min(1, dt * 1.5); leaves.visible = lm.opacity > .02; if (!leaves.visible) return;
    if (want && want !== leafSet) { leafSet = want; recolor(want) }
    const p = player.position, wind = .9 + .6 * Math.sin(t * .23);
    // leaves live in world space: they drift past a standing player and stay behind when you walk, wrapping around a box centred on you
    if (!leafInit) { leafInit = 1; for (let i = 0; i < NL; i++) { lp[i * 3] += p.x; lp[i * 3 + 2] += p.z; lgy[i] = hgt(lp[i * 3], lp[i * 3 + 2]); lp[i * 3 + 1] += lgy[i] } }
    leaves.position.set(0, 0, 0);
    for (let i = 0; i < NL; i++) {
      const v = lv[i]; lp[i * 3 + 1] -= v.f * dt * (want === 'spr' ? .6 : 1); lp[i * 3] += (wind + Math.sin(t * v.sw + v.ph) * .9) * dt * .9; lp[i * 3 + 2] += Math.cos(t * v.sw * .8 + v.ph) * .5 * dt;
      let rx = lp[i * 3] - p.x, rz = lp[i * 3 + 2] - p.z;
      if (lp[i * 3 + 1] < lgy[i] - .2) { lp[i * 3] = p.x - 14 + rnd() * 28; lp[i * 3 + 2] = p.z - 14 + rnd() * 28; lgy[i] = hgt(lp[i * 3], lp[i * 3 + 2]); lp[i * 3 + 1] = lgy[i] + 9 + rnd() * 4; continue }
      if (rx > 14 || rx < -14 || rz > 14 || rz < -14) { if (rx > 14) rx -= 28; else if (rx < -14) rx += 28; if (rz > 14) rz -= 28; else if (rz < -14) rz += 28; lp[i * 3] = p.x + rx; lp[i * 3 + 2] = p.z + rz; const g = hgt(lp[i * 3], lp[i * 3 + 2]); lp[i * 3 + 1] += g - lgy[i]; lgy[i] = g }
    }
    lg.attributes.position.needsUpdate = true;
  }

  // ---------- river mist at dawn (and in fog weather)
  const mc = document.createElement('canvas'); mc.width = mc.height = 64; { const g = mc.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64) }
  const mtex = new THREE.CanvasTexture(mc), NM = 26, mist = [];
  for (let i = 0; i < NM; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mtex, transparent: true, opacity: 0, depthWrite: false, color: 0xF6EEFA })); s.scale.set(10 + rnd() * 6, 4.5 + rnd() * 2.5, 1); s.userData = { ph: rnd() * 6.28, off: rnd() * 6 - 3 }; scene.add(s); mist.push(s) }
  function tickMist(dt, t) {
    const h = S.min / 60, dawn = window.__mistForce ? 1 : sstp(4.8, 6.2, h) * (1 - sstp(8.2, 10.5, h)), fog = S.weather === 'fog' ? .8 : 0, k = Math.max(dawn * .75, fog) * (1 - (window.__rainV || 0) * .6) * (inside() ? 0 : 1);
    const p = player.position, step = 3.4, z0 = Math.floor(p.z / step) * step;
    mist.forEach((s, i) => { const z = z0 + (i - NM / 2) * step, x = riverX(z) + s.userData.off + Math.sin(t * .15 + s.userData.ph) * 1.6; s.position.set(x, .9 + .2 * Math.sin(t * .3 + s.userData.ph), z); const near = 1 - sstp(24, 38, Math.hypot(x - p.x, z - p.z)); s.material.opacity += (k * 1.15 * near - s.material.opacity) * Math.min(1, dt * 2); s.visible = s.material.opacity > .01 });
  }

  // ---------- rings: rain splashes and river ripples (one pool)
  const NR = 56, rings = [], rg = new THREE.RingGeometry(.55, .75, 18); rg.rotateX(-Math.PI / 2);
  for (let i = 0; i < NR; i++) { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.userData = { t: 9, life: 1, s0: .3, s1: 1.2, a: .5 }; scene.add(m); rings.push(m) }
  let ri = 0; const ring = (x, y, z, s0, s1, life, a) => { const m = rings[ri = (ri + 1) % NR], u = m.userData; m.position.set(x, y + .03, z); u.t = 0; u.life = life; u.s0 = s0; u.s1 = s1; u.a = a; m.visible = true };
  let rainAcc = 0, ripT = 0;
  function tickRings(dt, t) {
    const p = player.position, rain = window.__rainV || 0;
    if (rain > .2 && !inside()) { rainAcc += rain * 45 * dt; while (rainAcc > 1) { rainAcc--; const a = rnd() * 6.28, r = 2 + rnd() * 11, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, over = Math.abs(x - riverX(z)) < RW; ring(x, over ? WATERY : hgt(x, z), z, .08, over ? .5 : .32, .45, over ? .55 : .4) } }
    ripT -= dt; if (ripT < 0 && !inside()) { ripT = .5 + rnd() * 1.2; const z = p.z + (rnd() - .5) * 26, x = riverX(z) + (rnd() - .5) * (RW * 1.6); if (Math.hypot(x - p.x, z - p.z) < 22) ring(x, WATERY, z, .15, 1.1 + rnd() * .6, 1.8, .45) }
    for (const m of rings) { const u = m.userData; if (!m.visible) continue; u.t += dt; const k = u.t / u.life; if (k >= 1) { m.visible = false; continue } const s = u.s0 + (u.s1 - u.s0) * Math.sqrt(k); m.scale.set(s, 1, s); m.material.opacity = u.a * (1 - k) }
  }

  // ---------- footprints in snow and mud
  const NF = 70, prints = [], fgeo = new THREE.PlaneGeometry(.28, .46); fgeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < NF; i++) { const m = new THREE.Mesh(fgeo, new THREE.MeshBasicMaterial({ color: 0x40485E, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.visible = false; m.userData = { age: 99 }; scene.add(m); prints.push(m) }
  let fi = 0, lastP = null, side = 1;
  function tickPrints(dt) {
    const p = player.position, si = seasonIdx(S.day), snow = (si === 1 || S.weather === 'snow'), mud = (window.__rainV || 0) > .3;
    for (const m of prints) { if (!m.visible) continue; m.userData.age += dt; const k = m.userData.age / (snow ? 40 : 18); if (k >= 1) { m.visible = false; continue } m.material.opacity = .6 * (1 - k) }
    if (inside() || !(snow || mud)) { lastP = null; return }
    if (!lastP) { lastP = new V3(p.x, 0, p.z); return }
    const dx = p.x - lastP.x, dz = p.z - lastP.z, d = Math.hypot(dx, dz); if (d < .75) return;
    if (d > 3) { lastP.set(p.x, 0, p.z); return }
    const nx = -dz / d, nz = dx / d, m = prints[fi = (fi + 1) % NF]; side = -side;
    const x = p.x + nx * .13 * side, z = p.z + nz * .13 * side;
    m.position.set(x, hgt(x, z) + .035, z); m.rotation.y = Math.atan2(dx, dz); m.material.color.set(snow ? 0x4A5878 : 0x3A2A1E); m.userData.age = 0; m.material.opacity = .6; m.visible = true; lastP.set(p.x, 0, p.z);
  }

  // ---------- dust motes in the cottage
  const ND = 60, dp = new Float32Array(ND * 3), dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xFFE6B0, size: .05, transparent: true, opacity: .7, depthWrite: false })); dust.frustumCulled = false; dust.visible = false; scene.add(dust);
  for (let i = 0; i < ND; i++) { dp[i * 3] = rnd() * 7 - 3.5; dp[i * 3 + 1] = rnd() * 2.6; dp[i * 3 + 2] = rnd() * 6 - 3 }
  const sunbeam = new THREE.PointLight(0xFFD9A0, 0, 7, 1.6); scene.add(sunbeam);
  function tickDust(dt, t) {
    const inn = inside(); dust.visible = inn; if (!inn) { sunbeam.intensity = 0; return }
    const c = __interior.INT; dust.position.set(c.x, 0, c.z);
    for (let i = 0; i < ND; i++) { dp[i * 3] += Math.sin(t * .4 + i) * .05 * dt; dp[i * 3 + 1] += (.05 + .04 * Math.sin(t * .5 + i * 2)) * dt; dp[i * 3 + 2] += Math.cos(t * .3 + i) * .05 * dt; if (dp[i * 3 + 1] > 2.7) dp[i * 3 + 1] = 0 }
    dg.attributes.position.needsUpdate = true;
    const h = S.min / 60, day = h > 7 && h < 19 ? 1 : 0; sunbeam.position.set(c.x - 2.5, 2.2, c.z - 2); sunbeam.intensity = (day ? 1.1 : .35) * (.9 + .1 * Math.sin(t * 1.3));
  }

  // ---------- breathing: a slow rise of the chest on the player and everyone nearby
  const bones = new Map();
  function breathe(g, t, ph) { let b = bones.get(g); if (b === undefined) { b = null; g.traverse(c => { if (!b && c.isBone && c.name === 'chest') b = c }); bones.set(g, b) } if (b) b.scale.set(1 + .012 * Math.sin(t * 2.1 + ph), 1 + .03 * Math.sin(t * 2.1 + ph), 1 + .012 * Math.sin(t * 2.1 + ph)) }
  function tickBreath(t) { breathe(player, t, 0); (VILL || []).forEach((v, i) => v.g && breathe(v.g, t, i * 1.7)) }

  // ---------- title screen: the camera drifts slowly around the farm
  const camHome = camOff.clone(), camTarget = new V3(); let orbA = 0;
  function tickTitle(dt) {
    const t = $('start'), onTitle0 = window.__t0 = [t && t.style.display, running], onTitle = t && t.style.display !== 'none' && !running;
    if (onTitle) { orbA += dt * .14; camOff.lerp(new V3(Math.sin(orbA) * 18, 11 + Math.sin(orbA * .7) * 1.8, Math.cos(orbA) * 18), Math.min(1, dt * 1.2)) }
    else if (!CINE.on) { const z = inside() ? Math.min(1, CFG.camz) : CFG.camz; camTarget.set(0, 10.6 * z, 9.6 * z); if (camOff.distanceToSquared(camTarget) > .0004) camOff.lerp(camTarget, Math.min(1, dt * 2.5)) }
  }

  const _fh = window.__fh;
  window.__fh = (dt, t) => { if (_fh) _fh(dt, t); try { tickLeaves(dt, t); tickMist(dt, t); tickRings(dt, t); tickPrints(dt); tickDust(dt, t); tickBreath(t); tickTitle(dt); if (window.__nobend) PBEND.value.set(0, -999, 0); else PBEND.value.copy(player.position) } catch (e) { if (!window.__l2e) { window.__l2e = 1; console.log('life2', e) } } };

  // ---------- painted UI frame: parchment grain, double rule, corner studs
  const css = document.createElement('style');
  const grain = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .9  0 0 0 0 .75  0 0 0 0 .55  0 0 0 .09 0'/></filter><rect width='120' height='120' filter='url(%23n)'/></svg>\")";
  css.textContent = `.p{background-image:${grain},linear-gradient(180deg,rgba(255,225,170,.06),rgba(0,0,0,.16)) !important;border:2px solid #7A5A3A !important;box-shadow:inset 0 0 0 2px rgba(20,12,8,.55),inset 0 0 0 3px rgba(235,200,140,.28),inset 0 12px 24px rgba(255,220,160,.05),0 6px 22px rgba(0,0,0,.5) !important}
.dlg{position:fixed}.dlg::before,.dlg::after{content:'';position:absolute;width:12px;height:12px;background:radial-gradient(circle at 35% 35%,#F2D58A,#9A6E2E 70%);border-radius:50%;box-shadow:0 1px 2px rgba(0,0,0,.6);top:6px;left:6px;pointer-events:none}.dlg::after{left:auto;right:6px}
#hotbar button,#hot button,#hot>*{background-image:${grain} !important}
h2{text-shadow:0 2px 0 rgba(0,0,0,.45),0 0 14px rgba(255,200,120,.18)}`;
  document.head.appendChild(css);
  window.__life2 = { ring, leaves, rings, prints, mist, dust, get orb() { return camOff.toArray().map(v => +v.toFixed(1)) } };
});
