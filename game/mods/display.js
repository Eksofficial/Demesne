// mod: display. Settings sliders for the screen shader and pixel size, a cleaner night, and the dev teleport that goes both ways.
DEMESNE_MODS.push(function displayMod() {
  if (CFG.shd === undefined) CFG.shd = 20;
  if (CFG.pxs === undefined) CFG.pxs = 1.0;   // 0 = automatic
  const P0 = Object.assign({}, FX[6]);
  const nightF = h => h >= 21 || h < 5 ? 1 : h >= 19 ? (h - 19) / 2 : h < 6.5 ? 1 - (h - 5) / 1.5 : 0;
  // ---- quality preset: 0 low, 1 medium, 2 high (stored in the browser)
  try { CFG.q = +(localStorage.getItem('dem_q') || 2) } catch (e) { CFG.q = 2 }
  try { CFG.camz = +(localStorage.getItem('dem_camz') || 1.4) } catch (e) { CFG.camz = 1.4 }
  for (const k of ['shd', 'pxs', 'sft']) { try { const v = localStorage.getItem('dem_' + k); if (v !== null) CFG[k] = +v } catch (e) { } }
  CFG.look = 0;   // the cartoon looks were tried and dropped
  // looks: 0 voxel (crisp pixels), 1 cozy cartoon (smooth, soft cel bands, pastel), 2 soft toy (smoothed, clay-like, glowing)
  const LOOKS = [{ n: 'Voxel', snap: P0.snap, pal: 1, dith: 1, toon: 0, soft: 0, sat: 0, bloom: 1, ao: 1, pix: 1.2 },
    { n: 'Cozy cartoon', snap: 0, pal: 0, dith: 0, toon: .5, soft: .6, sat: .2, bloom: 1.25, ao: 1, pix: 1.0 },
    { n: 'Soft toy', snap: 0, pal: 0, dith: 0, toon: .2, soft: 1.6, sat: .12, bloom: 1.7, ao: 1.35, pix: 1.0 }];
  let lastQ = -1;
  function qApply() {
    if (CFG.q === lastQ) return; lastQ = CFG.q;
    const sz = CFG.q === 0 ? 1024 : CFG.q === 2 ? 4096 : 2048;   // High gets a sharper sun shadow; mods/lightpool.js also gives it more lamp lights
    if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null } }
    crt.uniforms.hq.value = CFG.q >= 1 ? 1 : 0;
  }
  // ---- colour grade: tints shadows and highlights by season and hour (autumn gold, winter violet-pink, spring fresh, dusk warm, night blue)
  const GR = {
    aut: { S: [.88, .95, 1.0], H: [1.04, 1.02, .93], sat: 1.04, con: 1.07 },
    win: { S: [1.0, .86, 1.16], H: [.9, .95, 1.04], sat: 1.12, con: 1.0 },
    spr: { S: [.88, 1.0, 1.02], H: [1.0, 1.04, .96], sat: 1.05, con: 1.04 },
    dusk: { S: [.96, .88, 1.08], H: [1.15, .96, .76], sat: 1.14, con: 1.05 },
    night: { S: [.66, .82, 1.34], H: [.82, .94, 1.22], sat: .82, con: 1.05 }
  };
  const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sstp = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
  function gradeNow(nf) {
    const t = S.day - 1 + S.min / 1440;                       // day as a fraction
    const w = sstp(13.5, 15, t), sp = sstp(27.5, 29, t);       // autumn -> winter -> spring
    const sea = (k) => mixA(mixA(GR.aut[k], GR.win[k], w), GR.spr[k], sp);
    const seaN = k => { const a = GR.aut[k] + (GR.win[k] - GR.aut[k]) * w; return a + (GR.spr[k] - a) * sp };
    const h = S.min / 60, dusk = Math.max(sstp(16.3, 18.8, h) * (1 - sstp(19.2, 20.6, h)), (1 - sstp(6.2, 8, h)) * sstp(4.6, 6, h));
    let Sh = sea('S'), Hi = sea('H'), sat = seaN('sat'), con = seaN('con');
    Sh = mixA(Sh, GR.dusk.S, dusk * .8); Hi = mixA(Hi, GR.dusk.H, dusk * .85); sat += (GR.dusk.sat - sat) * dusk; con += (GR.dusk.con - con) * dusk;
    Sh = mixA(Sh, GR.night.S, nf); Hi = mixA(Hi, GR.night.H, nf); sat += (GR.night.sat - sat) * nf; con += (GR.night.con - con) * nf;
    return { Sh, Hi, sat, con };
  }
  function apply() {
    qApply();
    const k = CFG.shd / 100, h = S.min / 60, nf = nightF(h);
    { const g = gradeNow(nf), u = crt.uniforms; const gk = k + (1 - k) * nf * .85; u.gS.value.set(...mixA([1, 1, 1], g.Sh, gk)); u.gH.value.set(...mixA([1, 1, 1], g.Hi, gk)); u.gC.value = 1 + (g.con - 1) * k; GR._sat = g.sat }
    crt.uniforms.fw.value = .17; crt.uniforms.fc.value = .5;
    const LK = LOOKS[CFG.look] || LOOKS[0];
    { const t = S.day - 1 + S.min / 1440, wn = sstp(13.5, 15, t) * (1 - sstp(27.5, 29, t)); crt.uniforms.pal.value = P0.pal * k * (1 - .9 * nf) * (1 - .85 * wn) * LK.pal; crt.uniforms.snap.value = LK.snap; crt.uniforms.toon.value = LK.toon * k; crt.uniforms.soft.value = LK.soft * k }          // the warm palette turns muddy in the dark, so it fades out at night
    crt.uniforms.tilt.value = 1.1 * k;
    crt.uniforms.vig.value = P0.vig * (.3 + .7 * k) + nf * .08;
    crt.uniforms.satv.value = 1 + (P0.sat - 1) * k * (1 - .35 * nf) + (GR._sat - 1) * k + LK.sat * k;
    post.uniforms.dith.value = P0.dith * k * LK.dith;
    const sf = (CFG.sft === undefined ? 30 : CFG.sft) / 100; post.uniforms.ao.value = CFG.q === 0 ? 0 : .6 * sf * LK.ao; post.uniforms.bloom.value = CFG.q === 0 ? 0 : .8 * sf * (.6 + .6 * nf) * LK.bloom;
    // warm light bouncing back from the ground, on the side the sun does not reach
    const dx = sun.position.x - sun.target.position.x, dz = sun.position.z - sun.target.position.z;
    bounce.position.set(sun.target.position.x - dx * .8, 3, sun.target.position.z - dz * .8 - 4); bounce.target.position.copy(sun.target.position); bounce.intensity = .32 * sf * (1 - nf) * (sun.intensity > .05 ? 1 : 0);
  }
  // a soft light that follows her, so she never disappears into canopy shadow
  const pl = new THREE.PointLight(0xFFE2B8, .55, 7, 1.6); pl.position.set(0, 2.6, .8); player.add(pl);
  const bounce = new THREE.DirectionalLight(0xFFB679, 0); scene.add(bounce); scene.add(bounce.target);
  let lastPix = null;
  function pixApply() { const want = CFG.look > 0 ? LOOKS[CFG.look].pix : CFG.pxs > 0 ? CFG.pxs : P0.pix; if (want !== lastPix) { lastPix = want; FX[6].pix = want; resize() } }
  (function loop() { apply(); pixApply(); requestAnimationFrame(loop) })();
  // settings sliders
  const _rs = renderSettings;
  renderSettings = function () {
    _rs();
    const vl = $('volList'); if (!vl) return;
    const wrap = document.createElement('div'); wrap.id = 'dispRows';
    wrap.innerHTML = '<h3>Screen</h3>' +
      `<label class="vrow"><span>Shader</span><input type="range" min="0" max="100" step="5" value="${CFG.shd}" data-disp="shd"><b>${CFG.shd}</b></label>` +
      `<label class="vrow"><span>Pixel size</span><input type="range" min="0" max="40" step="2" value="${Math.round((CFG.pxs || 0) * 10)}" data-disp="pxs"><b>${CFG.pxs > 0 ? CFG.pxs.toFixed(1) : 'auto'}</b></label>` +
      `<label class="vrow"><span>Soft light</span><input type="range" min="0" max="100" step="5" value="${CFG.sft === undefined ? 30 : CFG.sft}" data-disp="sft"><b>${CFG.sft === undefined ? 30 : CFG.sft}</b></label>` +
      `<label class="vrow"><span>Camera</span><input type="range" min="70" max="200" step="5" value="${Math.round(CFG.camz * 100)}" data-disp="camz"><b>${CFG.camz.toFixed(2)}</b></label>` +
      `<label class="vrow"><span>Quality</span><input type="range" min="0" max="2" step="1" value="${CFG.q}" data-disp="q"><b>${['Low', 'Medium', 'High'][CFG.q]}</b></label>` +
      '<p class="knote">Shader: 0 is clean, 100 is the full look. Soft light adds contact shadows, glow and bounced light. Bigger pixels run faster on slow machines.</p>';
    const old = $('dispRows'); if (old) old.remove();
    vl.parentNode.insertBefore(wrap, vl.nextSibling);
    wrap.addEventListener('input', e => {
      const r = e.target; if (!r.dataset || !r.dataset.disp) return;
      const b = r.parentNode.querySelector('b');
      if (r.dataset.disp === 'shd') { CFG.shd = +r.value; b.textContent = r.value }
      else if (r.dataset.disp === 'look') { CFG.look = +r.value; b.textContent = LOOKS[CFG.look].n; try { localStorage.setItem('dem_look', CFG.look) } catch (x) { } }
      else if (r.dataset.disp === 'camz') { CFG.camz = +r.value / 100; b.textContent = CFG.camz.toFixed(2); try { localStorage.setItem('dem_camz', CFG.camz) } catch (x) { } }
      else if (r.dataset.disp === 'q') { CFG.q = +r.value; b.textContent = ['Low', 'Medium', 'High'][CFG.q]; try { localStorage.setItem('dem_q', CFG.q) } catch (x) { } }
      else if (r.dataset.disp === 'sft') { CFG.sft = +r.value; b.textContent = r.value }
      else { const v = +r.value / 10; CFG.pxs = v < 1 ? 0 : v; b.textContent = CFG.pxs > 0 ? CFG.pxs.toFixed(1) : 'auto' }
      if (['shd', 'pxs', 'sft'].includes(r.dataset.disp)) { try { localStorage.setItem('dem_' + r.dataset.disp, CFG[r.dataset.disp]) } catch (x) { } }
      saveCfg();
    });
  };
  // the dev button: mine on odd clicks, back to the house on even clicks
  const bt = $('bTest');
  if (bt) {
    const old = bt.onclick; let n = 0;
    bt.onclick = function () {
      if (!running || CINE.on) return;
      n++;
      if (n % 2 === 0) {
        if (S.dlg) closeDlg(); if (MFL && MFL.f > 1) leaveDeepNow();
        const I = window.__interior; if (I && I.isIn(player.position.x, player.position.z)) { /* fine: leave from anywhere */ }
        player.position.set(DOOR.x, hgt(DOOR.x, DOOR.z + 1), DOOR.z + 1); player.rotation.y = 0; S.act = null;
        camera.position.copy(player.position).add(camOff); camera.lookAt(player.position);
        toast('Test: back at the cottage', 2.2); hud(); canvas.focus();
      } else old.apply(this, arguments);
    };
    bt.title = 'Test: teleport to the mine (click again to come home)';
  }
});
