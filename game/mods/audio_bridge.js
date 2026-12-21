// mod: audio_bridge. Functions pushed to DEMESNE_MODS run inside the game's scope (index.html re-evaluates their source there).
// Routes the game's old synthesised audio (AU / SND) to Demesne Audio (audio/dau.js). The old AU code stays in index.html but is bypassed:
// we replace its public methods (init, play, update, setVol, toggleMusic, toggleSound) so nothing creates the old AudioContext.
// Add ?dau=0 to the URL to fall back to the old audio. Open the page with ?studio=1 to live-link with audio/studio.html.
DEMESNE_MODS.push(function audioBridge() {
  if (typeof AU === 'undefined' || !AU || !window.DAU || /[?&]dau=0/.test(location.search)) return;
  const D = window.DAU;
  let ready = false, inited = false, musicOn = true, soundOn = true, rooDay = -1, lastP = null, spd = 0, paddockT = 0;
  const VOL = { master: 1, music: 1, sfx: 1, amb: 1 };
  const bridge = window.__dauBridge = { D, get ready() { return ready; }, VOL };

  // ---- project: the studio-saved one (if the designer pressed "use in game"), else the shipped default ----
  const projP = (async () => {
    let pj = null;
    try { if (!/[?&]dauDefault=1/.test(location.search)) { const ls = localStorage.getItem('dau.gameProject'); if (ls) pj = JSON.parse(ls); } } catch (e) { pj = null; }
    if (!pj) { try { pj = await (await fetch('audio/default_project.json')).json(); } catch (e) { console.warn('DAU: default project missing', e); } }
    if (pj) { patchZones(pj); D.loadProject(pj); }
    return pj;
  })();
  function patchZones(pj) {   // the shipped zones use the same numbers; this keeps them glued to the real world if constants change
    const z = pj.zones || {};
    if (z.mine) { z.mine.x = MINE.x; z.mine.z = MINE.z; }
    if (z.cottage) { z.cottage.x = HOUSE.x; z.cottage.z = HOUSE.z; }
  }

  // ---- occlusion: 2D raycast against the game's solids (house/mill boxes, rocks, trees) ----
  function segBox(x0, z0, x1, z1, b) {
    let t0 = 0, t1 = 1; const dx = x1 - x0, dz = z1 - z0;
    for (const [p, q] of [[-dx, x0 - b[0]], [dx, b[1] - x0], [-dz, z0 - b[2]], [dz, b[3] - z0]]) {
      if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } }
    }
    return true;
  }
  function segCircle(x0, z0, x1, z1, cx, cz, r) {
    const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1; let t = ((cx - x0) * dx + (cz - z0) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = x0 + dx * t - cx, pz = z0 + dz * t - cz; return px * px + pz * pz < r * r;
  }
  function occlusion(ep, lp) {
    const x0 = ep.x, z0 = ep.z, x1 = lp.x, z1 = lp.z; if ((x0 - x1) * (x0 - x1) + (z0 - z1) * (z0 - z1) < 1.5) return { occlusion: 0, obstruction: 0 };
    const minx = Math.min(x0, x1) - 1, maxx = Math.max(x0, x1) + 1, minz = Math.min(z0, z1) - 1, maxz = Math.max(z0, z1) + 1;
    let ko = 1, kb = 1;
    for (const s of solids) {
      if (s.gone) continue;
      if (s.box) {
        const b = s.box; if (b[1] < minx || b[0] > maxx || b[3] < minz || b[2] > maxz) continue;
        if (segBox(x0, z0, x1, z1, b)) { if (s.fence) kb *= .88; else if (b[1] - b[0] > 4 && b[3] - b[2] > 4) ko *= .12; else ko *= .5; }
      } else {
        if (s.alive === false && s.fall !== undefined) continue; if (s.x < minx || s.x > maxx || s.z < minz || s.z > maxz) continue;
        if (segCircle(x0, z0, x1, z1, s.x, s.z, s.r)) kb *= s.kind ? .85 : .93;
      }
    }
    return { occlusion: 1 - ko, obstruction: Math.min(.6, 1 - kb) };
  }

  // ---- emitters: positions come from the game's own constants; the project only says what plays where ----
  function overrides() {
    let sx = 0, sz = 0, n = 0; for (const s of sheep) { sx += s.position.x; sz += s.position.z; n++; }
    return {
      fire: { x: FIRE.x, y: .6, z: FIRE.z }, mill: { x: MILL.x + 2, y: 1, z: MILL.z }, mine: { x: MINE.x, y: 1, z: MINE.z - 3 }, mine_drips: { x: MINE.x, y: 2.5, z: MINE.z - 2 },
      house: { x: HOUSE.x, y: 2, z: HOUSE.z }, river: { x: riverX(player.position.z), y: 0, z: player.position.z }, paddock: n ? { x: sx / n, y: 0, z: sz / n } : {},
      birds: { x: player.position.x, y: 0, z: player.position.z },
      valleys: { x: player.position.x, y: 0, z: player.position.z }
    };
  }
  function placeEmitters() { patchZones(D.getProject()); D.spawnProjectEmitters(overrides()); }
  D.onProjectUpdate = () => { if (ready) placeEmitters(); };

  function applyVol() {
    D.setBusUserGain('master', VOL.master);
    D.setBusUserGain('music', musicOn ? VOL.music : 0);
    for (const b of ['sfx', 'voice', 'ui']) D.setBusUserGain(b, soundOn ? VOL.sfx : 0);
    D.setBusUserGain('ambience', soundOn ? VOL.amb : 0);
  }

  // ---- unlock: a pad's synthetic click does not count as a gesture, so resume on any real one ----
  const locked = () => !!D.ctx && D.ctx.state !== 'running';
  for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchstart', 'touchend']) addEventListener(e, () => { if (locked()) D.resume(); }, { capture: true, passive: true });
  let hint = null;
  setInterval(() => {
    const want = locked() && PAD.con && (soundOn || musicOn);
    if (want && !hint) {
      hint = document.createElement('div'); hint.id = 'soundHint'; hint.textContent = 'Click once for sound';
      hint.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:60;pointer-events:none;padding:7px 12px;border-radius:8px;background:rgba(20,12,9,.85);color:#FFF3DC;font:13px Georgia,serif';
      document.body.appendChild(hint);
    } else if (!want && hint) { hint.remove(); hint = null; }
  }, 500);

  // ---- replace the old AU surface ----
  AU.init = function () {
    if (inited) return D.resume();
    inited = true;
    const p = D.init();
    projP.then(async () => {
      // looping beds (ambience, music) must have their recordings decoded before they start, or they would start on the synth fallback and stay on it
      try { const P = D.getProject(), need = Object.keys(P.sounds || {}).filter(k => P.sounds[k].loop === true && P.sounds[k].source && P.sounds[k].source.type === 'file').map(k => P.sounds[k].source.asset); await Promise.race([Promise.all(need.map(n => D.loadAsset(n))), new Promise(r => setTimeout(r, 15000))]); } catch (e) { }
      D.setOcclusionProvider(occlusion); applyVol(); placeEmitters(); ready = true;
    });
    return p;
  };
  AU.play = function (n, a0, a1) {
    if (!ready || !soundOn) return;
    try {
      const pos = a0 && typeof a0 === 'object' && a0.x != null ? { x: a0.x, y: (a0.y || 0) + .6, z: a0.z } : null;
      switch (n) {
        case 'step': D.post('step', null, { Surface: a0 || 'grass' }); break;
        case 'blip': D.post('blip', null, { Speaker: a0 || 'default' }); break;
        case 'water': D.post('water', pos, { dur: a1 || .5 }); break;
        case 'combo': D.post('combo', pos, { comboLevel: a1 || 0 }); break;
        default: D.post(n, pos);
      }
    } catch (e) { window.__auErr = n + ': ' + e; }
  };
  let paused = false;
  AU.update = function (dt, pl) {
    if (!ready) return;
    // muffle the world behind a dialog or menu (fishing is play, not a menu)
    const inMenu = running && menuOpen() && S.dlg !== 'fish';
    if (inMenu !== paused) { paused = inMenu; D.setSnapshot(paused ? 'Paused' : null); }
    const T = D.ctx ? D.ctx.currentTime : 0, hr = window.__hr == null ? 12 : window.__hr, night = hr < 5.3 || hr >= 20, dusk = hr >= 19 && hr < 20 ? (hr - 19) : night ? 1 : 0, ck = window.__caveK || 0;
    // listener: ears at head height, facing along the camera's ground heading
    let fx = 0, fz = -1; try { camera.getWorldDirection(bridge._v || (bridge._v = new THREE.Vector3())); const d = bridge._v, m = Math.hypot(d.x, d.z); if (m > .05) { fx = d.x / m; fz = d.z / m; } } catch (e) { }
    D.setListener(pl.x, pl.y + 1.6, pl.z, fx, 0, fz, 0, 1, 0);
    // RTPCs
    D.setRTPC('rain', window.__rainV || 0); D.setRTPC('wind', .5 + .4 * Math.sin(T * .21) * Math.sin(T * .13 + 1));
    const bk = window.__bioK || { m: 0, f: 0 };
    D.setRTPC('marsh', bk.m); D.setRTPC('frost', bk.f); D.setRTPC('aurora', window.__aurora ? Math.min(1, bk.f * 2 + .15) : 0);
    D.setRTPC('night', night ? 1 : 0); D.setRTPC('crickets', dusk * (1 - ck) * (1 - bk.f)); D.setRTPC('cave', ck); D.setRTPC('millRunning', window.__mill ? 1 : 0);
    D.setRTPC('timeOfDay', hr); D.setRTPC('distanceToFire', Math.hypot(pl.x - FIRE.x, pl.z - FIRE.z));
    if (lastP) spd = Math.hypot(pl.x - lastP.x, pl.z - lastP.z) / Math.max(dt, 1e-3); lastP = { x: pl.x, z: pl.z }; D.setRTPC('playerSpeed', Math.min(8, spd));
    // states
    D.setState('Weather', { rain: 'Rain', fog: 'Fog', snow: 'Snow' }[S.weather] || 'Clear');
    D.setState('Place', ck > .5 ? 'Mine' : Math.hypot(pl.x - HOUSE.x, pl.z - HOUSE.z) < 5.5 ? 'House' : 'Outdoors');
    D.setState('TimeOfDay', night ? 'Night' : 'Day');
    // moving emitters
    D.moveEmitter('river', riverX(pl.z), 0, pl.z, dt); D.moveEmitter('birds', pl.x, 0, pl.z, dt); D.moveEmitter('valleys', pl.x, 0, pl.z, dt);
    paddockT -= dt; if (paddockT < 0 && sheep.length) { paddockT = 4; let sx = 0, sz = 0; for (const s of sheep) { sx += s.position.x; sz += s.position.z; } D.moveEmitter('paddock', sx / sheep.length, 0, sz / sheep.length, 4); }
    // the rooster crows once a morning
    if (hr >= 5.5 && hr < 6.5 && rooDay !== window.__day) { rooDay = window.__day; D.post('rooster', { x: HOUSE.x + 5, y: 1.6, z: HOUSE.z + 3 }); }
    D.tick(dt);
  };
  AU.setVol = function (v) { Object.assign(VOL, v); if (ready || inited) applyVol(); };
  AU.toggleMusic = function () { musicOn = !musicOn; if (inited) applyVol(); return musicOn; };
  AU.toggleSound = function () { soundOn = !soundOn; if (inited) applyVol(); return soundOn; };
  if (/[?&]studio=1/.test(location.search)) D.connect({ role: 'game' });
});
