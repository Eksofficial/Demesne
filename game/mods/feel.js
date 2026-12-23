// mod: feel. What you gather bursts out of the thing you hit, bounces, and comes to you; pennies count up
// instead of jumping; the shipping crate keeps a running total for the visit.
DEMESNE_MODS.push(function feelMod() {
  // ----- physical pickups: a small shared pool, so a busy harvest never piles up draw calls -----
  const box = new THREE.BoxGeometry(1, 1, 1), MATS = {};
  const look = k => k === 'logs' ? { c: '#A8713F', s: [.42, .17, .17] } : { c: (ITEMS[k] && ITEMS[k].c) || '#FFE39A', s: [.21, .21, .21] };
  const matFor = c => MATS[c] || (MATS[c] = new THREE.MeshStandardMaterial({ color: C(c), roughness: .8, emissive: C(c), emissiveIntensity: .22 }));
  const pool = [], live = [];
  function loot(k, at, n) {
    const L = look(k), count = Math.max(1, Math.min(6, n)), group = { k, n, left: count, told: false };
    for (let i = 0; i < count; i++) {
      if (live.length >= 30) { group.left--; continue }
      const m = pool.pop() || new THREE.Mesh(box, matFor(L.c));
      m.material = matFor(L.c); m.scale.set(...L.s); m.position.set(at.x, (at.y || 0) + .45, at.z); m.castShadow = false; scene.add(m);
      const a = Math.random() * 6.283, sp = 1.3 + Math.random() * 1.5;
      live.push({ m, group, s: L.s, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 3.6 + Math.random() * 2, t: -i * .045, spin: (Math.random() - .5) * 14 });
    }
    hud();
    if (group.left <= 0) fly(k, at, n);
  }
  function arrive(i) {
    const d = live[i], G_ = d.group; live.splice(i, 1); scene.remove(d.m); pool.push(d.m);
    SND('pop', player.position); sparkle({ x: player.position.x, y: player.position.y + .7, z: player.position.z }, 2, look(G_.k).c, { r: .25, h: .3, life: .4 });
    if (!G_.told) { G_.told = true; fly(G_.k, player.position, Math.min(3, G_.n)) }
    bump('it-' + G_.k);
  }
  function tickLoot(dt) {
    const p = player.position;
    for (let i = live.length - 1; i >= 0; i--) {
      const d = live[i], m = d.m; d.t += dt; if (d.t < 0) continue;
      const dx = p.x - m.position.x, dy = p.y + .9 - m.position.y, dz = p.z - m.position.z, dist = Math.hypot(dx, dy, dz);
      if (d.t > 2 || dist > 22 || (d.t > .5 && dist < .45)) { arrive(i); continue }
      if (d.t < .5) {   // thrown clear, and a bounce
        d.vy -= 16 * dt; m.position.x += d.vx * dt; m.position.z += d.vz * dt; m.position.y += d.vy * dt;
        const g = hgt(m.position.x, m.position.z) + d.s[1] / 2;
        if (m.position.y < g) { m.position.y = g; d.vy = Math.abs(d.vy) * .45; d.vx *= .6; d.vz *= .6; d.spin *= .5 }
      } else {          // then drawn to her, faster and faster
        const v = Math.min(dist, (3 + (d.t - .5) * 34) * dt) / (dist || 1);
        m.position.x += dx * v; m.position.y += dy * v; m.position.z += dz * v;
      }
      m.rotation.y += d.spin * dt; m.rotation.x += d.spin * .5 * dt;
      const k = d.t > .5 ? Math.max(.45, Math.min(1, dist / 1.6)) : 1; m.scale.set(d.s[0] * k, d.s[1] * k, d.s[2] * k);
    }
  }
  window.__loot = loot;

  // ----- pennies count up and down -----
  let shown = null, told = 0;
  const el = () => $('cv');
  const _hud = hud;
  hud = function () { _hud(); if (shown === null || !running) shown = S.coins; else el().textContent = Math.round(shown).toLocaleString() };
  function tickCoins(dt) {
    if (shown === null || shown === S.coins) return;
    if (!running) shown = S.coins;
    else { const d = S.coins - shown, step = Math.sign(d) * Math.max(1, Math.abs(d) * Math.min(1, dt * 6)); shown = Math.abs(step) >= Math.abs(d) ? S.coins : shown + step; if (d > 0 && (told += dt) > .07) { told = 0; SND('tick') } }
    el().textContent = Math.round(shown).toLocaleString();
  }

  // ----- the crate adds up what you have sold this visit -----
  let visit = 0, from = 0, at = 0;
  const _od = openDlg; openDlg = function (id) { if (id === 'sell') { visit = from = 0 } return _od.apply(this, arguments) };
  const _paid = paid; paid = function (v, msg) { if (S.dlg === 'sell') { from = visit; visit += v; at = performance.now() } return _paid(v, msg) };
  const _rsl = renderSell;
  renderSell = function () {
    _rsl();
    if (!visit) return;
    const row = document.createElement('div'); row.className = 'sold'; row.setAttribute('role', 'status'); $('slBody').prepend(row);
    const paint = () => { const k = Math.min(1, (performance.now() - at) / 600); row.textContent = `Sold this visit: ${Math.round(from + (visit - from) * k).toLocaleString()} pennies`; if (k < 1 && row.isConnected) requestAnimationFrame(paint) };
    paint();
  };
  const css = document.createElement('style');
  css.textContent = `#slBody .sold{text-align:center;font:600 18px Fredoka,system-ui,sans-serif;color:#FFE07A;margin:2px 0 8px;animation:soldpop .25s ease}
@keyframes soldpop{from{transform:scale(1.18)}to{transform:scale(1)}}`;
  document.head.appendChild(css);

  const _fh = window.__fh;
  window.__fh = (dt, t) => { if (_fh) _fh(dt, t); tickLoot(dt); tickCoins(dt) };
  window.__feel = { loot, live };
});
