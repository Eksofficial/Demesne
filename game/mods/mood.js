// Mood pass: warm windows against cool rain, depth haze, a forest camp with a fire ring.
DEMESNE_MODS.push(function mood() {
  const rr = mulberry(77), RN = (a, b) => a + (b - a) * rr();
  // soft radial light-pool texture
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64) }
  const poolTex = new THREE.CanvasTexture(cv);
  const pools = [];
  function pool(x, z, r, col) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: poolTex, color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1); m.position.set(x, hgt(x, z) + .09, z); m.frustumCulled = false; scene.add(m); pools.push(m); return m;
  }
  // cottage: warm pool of light spilling from the windows, plus one lamp
  const doorL = new THREE.PointLight(new THREE.Color('#FFB460'), 0, 10, 2); doorL.position.set(HOUSE.x, 1.6, HOUSE.z + 3.6); scene.add(doorL);
  pool(HOUSE.x, HOUSE.z + 4.2, 3.6, 0xFFB868); pool(HOUSE.x - 3.2, HOUSE.z + 1.2, 2.2, 0xFFB868); pool(HOUSE.x + 3.2, HOUSE.z + 1.2, 2.2, 0xFFB868);

  // forest camp with a stone fire ring, a dirt patch and log seats
  let camp = null, campL = null; const campFlames = [];
  try {
    const ok = (x, z) => !blockedTree(x, z) && mtnH(x, z) < .3 && Math.abs(x - riverX(z)) > RW + 5 && POIT.every(t => (x - t[0]) ** 2 + (z - t[1]) ** 2 > (4 + t[2]) ** 2);
    let best = null;
    for (let k = 0; k < 4000 && !best; k++) {
      const a = k * 2.399, d = 14 + k * .02 * 3, x = -26 + Math.cos(a) * d * .9, z = 4 + Math.sin(a) * d * .9; if (!ok(x, z)) continue;
      let good = true, lo = 1e9, hi = -1e9; for (let i = -2; i <= 2 && good; i++) for (let j = -2; j <= 2; j++) { const px = x + i * 1.2, pz = z + j * 1.2; if (blockedTree(px, pz)) { good = false; break } const h = hgt(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h) }
      if (good && hi - lo < .7) best = { x, z, y: hgt(x, z) };
    }
    if (best) {
      camp = best; const { x, z, y } = best;
      // dirt patch draped on terrain
      const N = 28, pos = [x, y + .06, z], col = [], idx = [], cc = new THREE.Color('#6A5236').convertSRGBToLinear(); col.push(cc.r, cc.g, cc.b);
      for (let i = 0; i < N; i++) { const a = i / N * 6.283, r = 2.1 + .5 * Math.sin(i * 1.7) + .25 * Math.sin(i * 4.1), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r * .85; pos.push(px, hgt(px, pz) + .06, pz); cc.set(i % 3 ? '#74593B' : '#5C4630').convertSRGBToLinear(); col.push(cc.r, cc.g, cc.b); idx.push(0, 1 + (i + 1) % N, 1 + i) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const dm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); dm.receiveShadow = true; dm.frustumCulled = false; scene.add(dm);
      // ash ring + stones
      const stones = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + RN(-.12, .12), r = .78 + RN(-.06, .06); stones.push([x + Math.cos(a) * r, hgt(x, z) - .05, z + Math.sin(a) * r, RN(.4, .55), RN(0, 6.28), RN(.7, 1)]) }
      instModel('Rock_3', stones, { pal: {}, jit: .05 });
      // logs to sit on
      for (const [dx, dz, ry] of [[-1.9, .5, 1.3], [1.7, 1, -.7], [.2, -2, 0]]) { const m = model('WoodLog', 0, { s: .62, center: true }); m.position.set(x + dx, hgt(x + dx, z + dz), z + dz); m.rotation.y = ry; scene.add(m) }
      // little fire
      const fm = new THREE.MeshStandardMaterial({ color: new THREE.Color('#FFB24A'), emissive: new THREE.Color('#FF8A1E'), emissiveIntensity: 2.2, flatShading: true }), cm = new THREE.MeshStandardMaterial({ color: new THREE.Color('#FFE7A0'), emissive: new THREE.Color('#FFD27A'), emissiveIntensity: 2.6 });
      const gf = VOXP.gf || (VOXP.gf = VOXP.geo.flame(2, 1));
      [[0, 0, .6, .24, fm], [.1, .04, .4, .15, fm], [0, 0, .32, .12, cm]].forEach(([dx, dz, h, r, mt]) => { const f = new THREE.Mesh(gf, mt); f.position.set(x + dx, y + .15 + h / 2, z + dz); f.scale.set(r, h, r); f.userData.h = h; f.userData.y = y + .15; scene.add(f); flames.push(f) });
      campL = new THREE.PointLight(new THREE.Color('#FF9A3C'), 1.6, 9, 2); campL.position.set(x, y + 1, z); campL.visible = false; scene.add(campL); // light pool draws it
      pool(x, z, 4.2, 0xFF9A48);
      clearRect2(x - 6.5, z - 6.5, x + 6.5, z + 6.5);
      solids.push({ x, z, r: .9 }); taken.push([x, z, 4]);
    }
  } catch (e) { console.log('camp failed', e) }
  function clearRect2(x0, z0, x1, z1) {
    for (const px of INSTS) { let ch = false; for (let i = 0; i < px.mats.length / 16; i++) { const x = px.mats[i * 16 + 12], z = px.mats[i * 16 + 14]; if (x > x0 && x < x1 && z > z0 && z < z1 && px.mats[i * 16 + 15] === 1) { px.mats.fill(0, i * 16, i * 16 + 16); px.mats[i * 16 + 15] = 1; ch = true } } if (ch) fillInst(px) }
    for (const s of solids) if (s.x > x0 && s.x < x1 && s.z > z0 && s.z < z1 && !s.box) s.gone = true;
  }
  // the mine: a black skirt hides the grass, trees and sky around the cave floor, and the light drops to torchlight
  let mask = null;
  function buildMask() {
    const ex = 9.7 * MS, ez = 7.7 * MS, sh = new THREE.Shape(); sh.moveTo(-90, -90); sh.lineTo(90, -90); sh.lineTo(90, 90); sh.lineTo(-90, 90); sh.lineTo(-90, -90);
    const hole = new THREE.Path(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; i ? hole.lineTo(Math.cos(a) * ex, Math.sin(a) * ez) : hole.moveTo(ex, 0) } sh.holes.push(hole);
    mask = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0x050407, transparent: true, opacity: 0, depthWrite: true, fog: false }));
    mask.rotation.x = -Math.PI / 2; mask.position.set(MINE.x, hgt(MINE.x, MINE.z) + 1.6, MINE.z); mask.frustumCulled = false; mask.renderOrder = 5; scene.add(mask);
  }
  let vegHidden = false;
  function tickMine() {
    const ck = typeof caveK === 'number' ? caveK : 0;
    if (!mask) buildMask(); mask.visible = ck > .02; mask.material.opacity = Math.min(1, ck * 1.6);
    const hide = ck > .45; if (hide !== vegHidden) { vegHidden = hide; for (const px of INSTS) px.im.visible = !hide; for (const px of INSTS) if (px.lo) px.lo.visible = !hide; for (const px of INSTS) if (px.hi) px.hi.visible = !hide }
    { const L2 = window.__life2; if (L2) { const out = ck < .05; for (const o of L2.mist) o.visible = out; if (!out) L2.leaves.visible = false } }
    if (ck > .01) {
      sun.intensity *= 1 - .97 * ck; hemi.intensity *= 1 - .9 * ck;
      const dk = new THREE.Color('#07060A'); scene.background.lerp(dk, ck); post.uniforms.fogTop.value.lerp(dk, ck); post.uniforms.fogBot.value.lerp(dk, ck);
    }
  }
  const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
  function tick(dt, time) {
    const h = S.min / 60, rain = window.__mood.f !== undefined ? window.__mood.f : (WX.rain || 0), fog = S.weather === 'fog' ? 1 : 0;
    const dark = Math.max(sst(16.5, 19.5, h), 1 - sst(5, 7.5, h));                   // dusk, night, dawn
    const gloom = Math.min(1, Math.max(dark, rain * .9, fog * .6));
    // windows and lamps burn warmer when the day is grey
    uWin.value *= 1 + 1.1 * Math.min(1, rain + fog * .7) * (1 - dark * .5);
    // depth haze in rain: distant trees fade into layered cool planes
    if (rain > .02) { post.uniforms.wfog.value = Math.max(post.uniforms.wfog.value, .8 * rain); const cool = new THREE.Color('#7F98A2'); post.uniforms.fogTop.value.lerp(cool, .5 * rain); post.uniforms.fogBot.value.lerp(cool, .5 * rain) }
    tickMine();
    const inside = player.position.x < -1000, fl = .9 + .1 * Math.sin(time * 9) * Math.sin(time * 5.3);
    doorL.intensity = inside ? 0 : 1.7 * gloom * (.95 + .05 * Math.sin(time * 3));
    pools.forEach((m, i) => { const camp_ = i >= 3; m.material.opacity = inside ? 0 : (camp_ ? .5 : .55) * gloom * (camp_ ? fl : 1) * (.94 + .06 * Math.sin(time * 2 + i)) * (1 - .8 * SNOWU.w) });
    if (campL) campL.intensity = inside ? 0 : (.9 + 1.4 * gloom) * fl;
  }
  const _fh = window.__fh; window.__fh = (dt, t) => { if (_fh) _fh(dt, t); try { tick(dt, t) } catch (e) { if (!window.__mde) { window.__mde = 1; console.log('mood', e) } } };
  // perf probe: draw calls / triangles of the last full frame (all passes)
  renderer.info.autoReset = false; const _fh2 = window.__fh; window.__fh = (dt, t) => { renderer.info.reset(); if (_fh2) _fh2(dt, t) };
  window.__perf = () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, lights: scene.children.filter(o => o.isLight).length });
  // F3 (or ?perf in the address): frame-rate readout with draw calls and triangles per frame
  {
    const el = document.createElement('div'); el.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99999;font:12px/1.35 monospace;color:#9F9;background:rgba(0,0,0,.6);padding:4px 8px;border-radius:4px;pointer-events:none;display:none;white-space:pre';
    document.body.appendChild(el); let on = /[?&]perf/.test(location.search), n = 0, t0 = performance.now(), worst = 0, last = performance.now();
    const show = () => { el.style.display = on ? 'block' : 'none' }; show();
    addEventListener('keydown', e => { if (e.key === 'F3') { on = !on; show(); e.preventDefault() } });
    const _fh3 = window.__fh; window.__fh = (dt, t) => {
      if (_fh3) _fh3(dt, t); const now = performance.now(); worst = Math.max(worst, now - last); last = now; n++;
      if (on && now - t0 > 500) { const p = window.__perf(); el.textContent = Math.round(n * 1000 / (now - t0)) + ' fps  worst ' + Math.round(worst) + ' ms\n' + p.calls + ' calls  ' + (p.tris / 1e6).toFixed(2) + 'M tris  q' + CFG.q; n = 0; t0 = now; worst = 0 }
    };
  }
  window.__mood = { camp: () => camp, f: undefined };
});
