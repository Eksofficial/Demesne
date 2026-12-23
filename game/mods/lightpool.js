// mod: light pool. The world has 20-odd point lights (fires, lamps, windows, mine torches, the player's fill light).
// three.js makes every lit pixel work through every point light, lit or not, so they are expensive even at zero brightness.
// Here the game's own lights are hidden from the renderer and only a few stand-in lights are drawn: each one copies the
// colour, brightness, reach and place of one of the strongest game lights near where the camera is looking.
// The game code keeps setting brightness on its own lights exactly as before; it never needs to know.
DEMESNE_MODS.push(function lightPool() {
  const COUNT = () => [3, 6, 8][CFG.q] || 6;          // Low, Medium, High
  const proxies = [];
  function ensure(n) {
    while (proxies.length < n) { const l = new THREE.PointLight(0xffffff, 0, 1, 2); l.castShadow = false; l.userData.proxy = 1; l.userData.src = null; l.userData.k = 0; scene.add(l); proxies.push(l) }
    while (proxies.length > n) scene.remove(proxies.pop());
  }
  let lights = [], scanT = 0;
  function scan() {
    lights = [];
    scene.traverse(o => { if (o.isPointLight && !o.userData.proxy && !o.castShadow) { lights.push(o); o.visible = false } });
  }
  const shown = o => { for (let p = o.parent; p; p = p.parent) if (!p.visible) return false; return true };
  const wp = new THREE.Vector3(), dir = new THREE.Vector3(), focus = new THREE.Vector3();
  function tick(dt) {
    scanT -= dt; if (scanT <= 0) { scanT = 1; scan() }
    ensure(COUNT());
    // the spot the camera is looking at (the player, or the subject of a cutscene)
    camera.getWorldDirection(dir); const gy = player.position.y; let t = dir.y < -.05 ? (camera.position.y - gy) / -dir.y : 15; t = Math.max(2, Math.min(40, t));
    focus.copy(camera.position).addScaledVector(dir, t);
    const cand = [];
    for (const o of lights) {
      if (!(o.intensity > .002) || !shown(o)) continue;
      o.getWorldPosition(wp); const d = Math.hypot(wp.x - focus.x, wp.z - focus.z), reach = (o.distance || 30) + 22;
      if (d > reach) continue;
      cand.push([o.intensity * (1 - d / reach) * (o.parent === player ? 1.5 : 1), o]);
    }
    cand.sort((a, b) => b[0] - a[0]);
    const want = new Set(cand.slice(0, proxies.length).map(c => c[1]));
    const taken = new Set();
    for (const p of proxies) { const u = p.userData; if (u.src && want.has(u.src)) taken.add(u.src) }
    for (const p of proxies) {
      const u = p.userData;
      if (u.src && !want.has(u.src)) { u.k -= dt * 5; if (u.k <= 0) { u.k = 0; u.src = null } }
      if (!u.src) { for (const o of want) if (!taken.has(o)) { u.src = o; u.k = 0; taken.add(o); break } }
      if (u.src) {
        if (want.has(u.src)) u.k = Math.min(1, u.k + dt * 5);
        const o = u.src; o.getWorldPosition(p.position); p.color.copy(o.color); p.distance = o.distance; p.decay = o.decay; p.intensity = o.intensity * u.k;
        // lamplight on fresh snow burns out to white, so it is turned down as the snow lies (SNOWU.w is 0 underground and indoors)
        p.intensity *= 1 - .88 * SNOWU.w;
      } else p.intensity = 0;
    }
  }
  scan(); ensure(COUNT());
  const _fh = window.__fh; window.__fh = (dt, t) => { if (_fh) _fh(dt, t); try { tick(dt) } catch (e) { if (!window.__lpe) { window.__lpe = 1; console.log('lightpool', e) } } };
  window.__lightPool = { proxies, lights: () => lights, scan };
});
