// mod: interior. The cottage can be entered; the bed is where you sleep; the hearth and Gran's book are inside.
DEMESNE_MODS.push(function interiorMod() {
  const INT = { x: -5000, z: 0 };
  const isIn = (x, z) => Math.abs(x - INT.x) < 30 && Math.abs(z - INT.z) < 30;
  const room = new THREE.Group(); room.position.set(INT.x, 0, INT.z); scene.add(room);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 1, metalness: 0 }, o));
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const bx = (w, h, d, x, y, z, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = shadow; m.receiveShadow = true; room.add(m); return m; };
  const wood = M(0x8A6240), dark = M(0x5E4128), plank = tmat('planks.jpg', '#D0A878', { rep: 3 }), stone = M(0x8E867C), wall = M(0xCDB993), straw = M(0xD8BC70), cloth = M(0xA8483A), white = M(0xEEE6D2);
  // void backdrop + floor
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M(0x1E140E)); bg.rotation.x = -Math.PI / 2; bg.position.y = -.05; room.add(bg);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 6.2), plank); floor.rotation.x = -Math.PI / 2; floor.position.set(0, .01, 0); floor.receiveShadow = true; room.add(floor);
  // walls: tall at the back and sides, a low sill at the front so the camera can see in
  bx(7.6, 3.2, .3, 0, 0, -3.1, wall); bx(.3, 3.2, 6.5, -3.7, 0, 0, wall); bx(.3, 3.2, 6.5, 3.7, 0, 0, wall);
  bx(3, .5, .3, -2.3, 0, 3.1, wall); bx(3, .5, .3, 2.3, 0, 3.1, wall);
  [-3.7, 3.7].forEach(x => bx(.36, 3.3, .36, x, 0, -3.1, dark)); // corner posts
  bx(7.6, .22, .36, 0, 3.1, -3.1, dark); // beam
  // window on the back wall, glowing
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), new THREE.MeshBasicMaterial({ color: 0xBFD8E8 })); win.position.set(1.6, 1.8, -2.94); room.add(win);
  bx(1.4, .1, .12, 1.6, 2.28, -2.95, dark); bx(1.4, .1, .12, 1.6, 1.22, -2.95, dark); bx(.1, 1.1, .12, 1.6, 1.25, -2.95, dark);
  // bed (back-left)
  const BED = { x: -2.35, z: -1.9 };
  bx(2.3, .35, 1.5, BED.x, 0, BED.z, wood); bx(2.2, .22, 1.4, BED.x, .35, BED.z, straw); bx(1.6, .18, 1.4, BED.x + .3, .57, BED.z, cloth); bx(.55, .18, .9, BED.x - .85, .57, BED.z, white);
  bx(.14, .9, 1.5, BED.x - 1.16, 0, BED.z, dark); bx(.14, .6, 1.5, BED.x + 1.16, 0, BED.z, dark);
  // hearth (back-right) with fire and a cauldron
  const HEARTH = { x: 2.2, z: -2.4 };
  bx(2.2, 1.7, .9, HEARTH.x, 0, HEARTH.z - .15, stone); bx(1.1, .8, .5, HEARTH.x, .05, HEARTH.z + .05, M(0x1A100A));
  const flame = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .3), new THREE.MeshBasicMaterial({ color: 0xFFA040 })); flame.position.set(HEARTH.x, .38, HEARTH.z + .1); room.add(flame);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.3, .24, .3, 8), M(0x2A2A2E)); pot.position.set(HEARTH.x, .75, HEARTH.z + .12); room.add(pot);
  const fl = new THREE.PointLight(0xFF9A48, 1.3, 11, 2); fl.position.set(HEARTH.x, 1.1, HEARTH.z + .9); room.add(fl);
  const lamp = new THREE.PointLight(0xFFE0B0, .55, 14, 2); lamp.position.set(0, 2.6, 0); room.add(lamp);
  // table with Gran's book, two stools, shelf, chest, barrel, rug
  const TABLE = { x: 0.9, z: 0.5 };
  bx(1.7, .12, 1.0, TABLE.x, .75, TABLE.z, wood); [[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]].forEach(([dx, dz]) => bx(.12, .75, .12, TABLE.x + dx, 0, TABLE.z + dz, dark));
  bx(.5, .08, .38, TABLE.x - .2, .87, TABLE.z, M(0x6B2A2A)); bx(.46, .05, .34, TABLE.x - .2, .95, TABLE.z, white);
  bx(.45, .45, .45, TABLE.x - .6, 0, TABLE.z + .95, wood); bx(.45, .45, .45, TABLE.x + .7, 0, TABLE.z + .95, wood);
  bx(2.2, .1, .5, -.2, 1.6, -2.85, wood); bx(2.2, .1, .5, -.2, 2.2, -2.85, wood);
  [[-.9, 1.7], [-.2, 1.7], [.5, 2.3], [-.5, 2.3]].forEach(([x, y]) => bx(.3, .38, .3, x, y, -2.85, [M(0x7A9A6A), M(0xB8683A), M(0x6A7A9A)][Math.abs(Math.floor(x * 7)) % 3]));
  const CHEST = { x: 3.0, z: 0.4 }; bx(.8, .55, .55, CHEST.x, 0, CHEST.z, wood); bx(.84, .12, .6, CHEST.x, .55, CHEST.z, dark);
  bx(.8, 1.0, .8, -3.0, 0, 1.6, M(0x7A5A3A)); bx(.86, .08, .86, -3.0, 1.0, 1.6, dark);
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .03, 20), M(0x5E241C)); rug.position.set(-.4, .03, .7); room.add(rug);
  const mat = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, .6), M(0x6E5A3C)); mat.position.set(0, .03, 2.5); room.add(mat);
  // hanging herbs, because Gran
  for (let i = 0; i < 6; i++) bx(.12, .5 + (i % 3) * .1, .12, -2.9 + i * .45, 2.2 - (i % 3) * .1, 2.0 * 0 - 2.9 + .1, M([0x7A9A6A, 0xB8A060, 0x9A6A9A][i % 3]), false);

  // ---- collision and height inside
  const solidsIn = [[BED.x, BED.z, 1.2], [HEARTH.x, HEARTH.z, 1.1], [TABLE.x, TABLE.z, .95], [CHEST.x, CHEST.z, .5], [-3.0, 1.6, .5]];
  const _col = collide;
  collide = function (x, z) {
    if (isIn(x, z)) {
      const lx = x - INT.x, lz = z - INT.z;
      if (lx < -3.3 || lx > 3.3 || lz < -2.7 || lz > 2.85) return true;
      for (const [sx, sz, r] of solidsIn) if ((lx - sx) ** 2 + (lz - sz) ** 2 < r * r) return true;
      return false;
    }
    return _col(x, z);
  };
  const _h = hgt;
  hgt = function (x, z) { return isIn(x, z) ? 0 : _h(x, z); };

  // ---- entering and leaving
  function go(toIn) {
    if (fading) return; fading = true; const fd = $('fade'); fd.style.opacity = 1; SND('door', player.position);
    setTimeout(() => {
      if (toIn) { player.position.set(INT.x, 0, INT.z + 2.1); player.rotation.y = Math.PI }
      else { player.position.set(DOOR.x, _h(DOOR.x, DOOR.z + .8), DOOR.z + .8); player.rotation.y = 0 }
      camera.position.copy(player.position).add(camOff); camera.lookAt(player.position);
      hud();
      setTimeout(() => { fd.style.opacity = 0; fading = false }, 250);
    }, 450);
  }
  EXTRA_T.push((R_, d2) => {
    if (!isIn(player.position.x, player.position.z)) return;
    const W = (p) => ({ x: INT.x + p.x, z: INT.z + p.z });
    if (d2(W({ x: 0, z: 2.5 })) < 1.6) R_({ kind: 'house', house: 'exit', at: W({ x: 0, z: 2.9 }), label: 'Leave the cottage', tool: 4 });
    else if (d2(W(BED)) < 2.4) R_({ kind: 'house', house: 'bed', at: W(BED), label: 'Sleep in the bed', tool: 4 });
    else if (d2(W({ x: TABLE.x - .2, z: TABLE.z })) < 1.9) R_({ kind: 'house', house: 'book', at: W(TABLE), label: 'Open Gran’s grimoire' + (PAD.con ? '' : ' (G)'), tool: 4 });
    else if (d2(W({ x: HEARTH.x, z: HEARTH.z + .9 })) < 1.7) R_({ kind: 'house', house: 'hearth', at: W(HEARTH), label: 'Warm yourself and brew at the hearth', tool: 4 });
  });
  const _ti = targetInfo;
  targetInfo = function () { const T = _ti(); if (T && T.kind === 'door' && !isIn(player.position.x, player.position.z)) T.label = 'Enter the cottage'; return T };
  const _act = act;
  act = function (quiet) {
    if (!S.act && !fading && !S.dlg && !S.boardOpen) {
      const T = targetInfo();
      if (T && T.kind === 'door' && !isIn(player.position.x, player.position.z)) { go(true); return }
      if (T && T.kind === 'house') {
        if (T.house === 'exit') go(false);
        else if (T.house === 'bed') askSleep();
        else if (T.house === 'book') { try { window.__occult.openGrim(false) } catch (e) { toast('The book is blank') } }
        else if (T.house === 'hearth') {
          if (S.fireDay !== S.day) { S.fireDay = S.day; S.energy = Math.min(100, S.energy + 10); S.min += 20; popText({ x: player.position.x, y: 1.4, z: player.position.z }, '+10 energy', '#FFC98A'); SND('warm', player.position) }
          try { window.__occult.openGrim(true) } catch (e) { }
        }
        return;
      }
    }
    return _act(quiet);
  };
  // waking up in your own bed
  const _sl = sleep;
  sleep = function (f) {
    const was = isIn(player.position.x, player.position.z);
    _sl(f);
    if (was) setTimeout(() => { player.position.set(INT.x + BED.x + 1.7, 0, INT.z + BED.z + .6); player.rotation.y = Math.PI / 2 }, 1300);
  };
  // no rain or snow indoors; hearth flicker
  (function loop() {
    const inside = isIn(player.position.x, player.position.z);
    if (inside) { WX.rain = 0; const t = performance.now() / 1000; fl.intensity = 1.2 + .25 * Math.sin(t * 9) + .12 * Math.sin(t * 5.3); flame.scale.y = 1 + .25 * Math.sin(t * 11); }
    requestAnimationFrame(loop);
  })();
  window.__interior = { INT, go, isIn };
});
