// mod: display. Settings sliders for the screen shader and pixel size, a cleaner night, and the dev teleport that goes both ways.
DEMESNE_MODS.push(function displayMod() {
  if (CFG.shd === undefined) CFG.shd = 85;
  if (CFG.pxs === undefined) CFG.pxs = 1.2;   // 0 = automatic
  const P0 = Object.assign({}, FX[6]);
  const nightF = h => h >= 21 || h < 5 ? 1 : h >= 19 ? (h - 19) / 2 : h < 6.5 ? 1 - (h - 5) / 1.5 : 0;
  function apply() {
    const k = CFG.shd / 100, h = S.min / 60, nf = nightF(h);
    crt.uniforms.pal.value = P0.pal * k * (1 - .9 * nf);          // the warm palette turns muddy in the dark, so it fades out at night
    crt.uniforms.tilt.value = P0.tilt * k;
    crt.uniforms.vig.value = P0.vig * (.3 + .7 * k) + nf * .08;
    crt.uniforms.satv.value = 1 + (P0.sat - 1) * k * (1 - .35 * nf);
    post.uniforms.dith.value = P0.dith * k;
    const sf = (CFG.sft === undefined ? 100 : CFG.sft) / 100; post.uniforms.ao.value = .6 * sf; post.uniforms.bloom.value = .8 * sf * (.6 + .6 * nf);
    // warm light bouncing back from the ground, on the side the sun does not reach
    const dx = sun.position.x - sun.target.position.x, dz = sun.position.z - sun.target.position.z;
    bounce.position.set(sun.target.position.x - dx * .8, 3, sun.target.position.z - dz * .8 - 4); bounce.target.position.copy(sun.target.position); bounce.intensity = .32 * sf * (1 - nf) * (sun.intensity > .05 ? 1 : 0);
  }
  // a soft light that follows her, so she never disappears into canopy shadow
  const pl = new THREE.PointLight(0xFFE2B8, .55, 7, 1.6); pl.position.set(0, 2.6, .8); player.add(pl);
  const bounce = new THREE.DirectionalLight(0xFFB679, 0); scene.add(bounce); scene.add(bounce.target);
  let lastPix = null;
  function pixApply() { const want = CFG.pxs > 0 ? CFG.pxs : P0.pix; if (want !== lastPix) { lastPix = want; FX[6].pix = want; resize() } }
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
      `<label class="vrow"><span>Soft light</span><input type="range" min="0" max="100" step="5" value="${CFG.sft === undefined ? 100 : CFG.sft}" data-disp="sft"><b>${CFG.sft === undefined ? 100 : CFG.sft}</b></label>` +
      '<p class="knote">Shader: 0 is clean, 100 is the full look. Soft light adds contact shadows, glow and bounced light. Bigger pixels run faster on slow machines.</p>';
    const old = $('dispRows'); if (old) old.remove();
    vl.parentNode.insertBefore(wrap, vl.nextSibling);
    wrap.addEventListener('input', e => {
      const r = e.target; if (!r.dataset || !r.dataset.disp) return;
      const b = r.parentNode.querySelector('b');
      if (r.dataset.disp === 'shd') { CFG.shd = +r.value; b.textContent = r.value }
      else if (r.dataset.disp === 'sft') { CFG.sft = +r.value; b.textContent = r.value }
      else { const v = +r.value / 10; CFG.pxs = v < 1 ? 0 : v; b.textContent = CFG.pxs > 0 ? CFG.pxs.toFixed(1) : 'auto' }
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
