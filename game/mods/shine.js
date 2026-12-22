// mod: shine. Soft beams of light through the trees at either end of the day and down into the mine, and foam
// that rides the river round its bends.
DEMESNE_MODS.push(function shineMod() {
  // ---------- light shafts: a few additive planes, pooled, never a real volume ----------
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = 32; c.height = 64; const x = c.getContext('2d');
    for (let j = 0; j < 64; j++) for (let i = 0; i < 32; i++) {
      const across = Math.pow(Math.max(0, 1 - Math.abs(i - 15.5) / 15.5), 1.6), along = Math.min(1, j / 20) * Math.min(1, (63 - j) / 14);
      const streak = .75 + .25 * Math.sin(i * 1.1) * Math.sin(i * .47 + 2);
      x.fillStyle = `rgba(255,255,255,${(across * along * streak).toFixed(3)})`; x.fillRect(i, j, 1, 1);
    }
    const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.LinearFilter; return t;
  })();
  const geo = new THREE.PlaneGeometry(1, 1);
  const POOL = 9, beams = [];
  for (let i = 0; i < POOL; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide }));
    m.visible = false; m.renderOrder = 6; scene.add(m); beams.push({ m, key: null, a: 0, want: 0, x: 0, y: 0, z: 0, w: 1.6, h: 9, ph: i * 1.7, peak: .2, cave: false });
  }
  const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s) };
  const underground = () => (window.__caveK || 0) > .5;

  // where the beams should be just now
  function wanted() {
    const p = player.position, out = [];
    if (underground()) {
      // shafts through cracks in the roof, fixed to the floor of the mine
      for (const [dx, dz, w] of [[-5.5, -3, 1.7], [4.5, 1.5, 1.3], [-1, 4.5, 1], [7, -4.5, 1.5]]) out.push({ key: `c${MFL.f}:${dx}`, x: MINE.x + dx, z: MINE.z + dz, w, h: 8, cave: true, col: MFL.f >= 3 ? 0x9fd8ff : 0xffe2b0, peak: .4 });
      return out;
    }
    const h = S.min / 60, low = h < 10.5 ? Math.min(1, (10.5 - h) / 2) : h > 16 && h < 19.6 ? Math.min(1, (h - 16) / 1.2, (19.6 - h) / .8) : 0;
    if (low <= 0 || S.weather === 'rain' || S.weather === 'snow') return out;
    const peak = (S.weather === 'fog' ? .85 : .68) * low, col = h < 12 ? 0xfff0c4 : 0xffc078;
    // fixed spots on a loose grid around her, so a shaft stays put as she walks past; about half the squares have one
    const C = 6.5, ci = Math.round(p.x / C), cj = Math.round(p.z / C);
    for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 3; j <= cj; j++) {
      const k = hash(i, j); if (k > .55) continue;
      const x = (i + hash(j, i) - .5) * C, z = (j + hash(i + 7, j - 3) - .5) * C;
      out.push({ key: `g${i},${j}`, x, z, w: 1.4 + k * 3, h: 10 + k * 7, col, peak, d: (x - p.x) ** 2 + (z - p.z + 4) ** 2 });
    }
    return out.sort((a, b) => a.d - b.d).slice(0, POOL);
  }
  function choose() {
    const off = CFG.q === 0 || CFG.sft === 0 || !running, list = off ? [] : wanted(), byKey = new Map(list.map(w => [w.key, w]));
    for (const b of beams) { const w = b.key && byKey.get(b.key); if (w) { b.want = w.peak; b.m.material.color.setHex(w.col); byKey.delete(b.key) } else b.want = 0 }
    for (const w of byKey.values()) {
      const b = beams.find(b => !b.want && b.a < .005); if (!b) break;
      Object.assign(b, { key: w.key, x: w.x, z: w.z, w: w.w, h: w.h, cave: !!w.cave, want: w.peak }); b.y = hgt(w.x, w.z); b.m.material.depthTest = b.cave; b.m.material.color.setHex(w.col);
    }
  }

  const up = new THREE.Vector3(), side = new THREE.Vector3(), face = new THREE.Vector3(), M = new THREE.Matrix4();
  function lean(b, time) {
    // lean towards where the sun is, but never so flat that the beam lies along the ground
    if (b.cave) up.set(-.22, 1, -.12);
    else { up.subVectors(sun.position, sun.target.position).normalize(); up.y = Math.max(up.y, .75); up.x = Math.max(-.6, Math.min(.6, up.x * .8)) || .35; up.z *= .4 }
    up.normalize();
    const mx = b.x + up.x * b.h * .45, my = b.y + up.y * b.h * .45, mz = b.z + up.z * b.h * .45;
    face.set(camera.position.x - mx, camera.position.y - my, camera.position.z - mz);
    side.crossVectors(up, face).normalize(); face.crossVectors(side, up);
    M.makeBasis(side, up, face); b.m.quaternion.setFromRotationMatrix(M);
    b.m.position.set(mx, my, mz); b.m.scale.set(b.w * (1 + Math.sin(time * .5 + b.ph) * .08), b.h, 1);
  }

  // ---------- foam riding the current ----------
  const F = window.__foam, Z0 = -95 * WK, LEN = 145 * WK, dummy = new THREE.Object3D();
  const flecks = F ? F.list.map(a => { const across = a[0] - riverX(a[2]), mid = 1 - Math.min(1, Math.abs(across) / RW); return { across, z: a[2], v: .55 + 1.55 * mid, a } }) : [];
  let frameNo = 0;
  function drift(time) {
    if (!F || (frameNo & 1) || Math.abs(player.position.x - riverX(player.position.z)) > 40) return;
    for (let i = 0; i < flecks.length; i++) {
      const f = flecks[i], z = Z0 + ((((f.z - Z0 + f.v * time) % LEN) + LEN) % LEN), x = riverX(z) + f.across;
      dummy.position.set(x, f.a[1], z); dummy.rotation.set(0, Math.atan2(riverX(z + .5) - riverX(z - .5), 1) + Math.PI / 2, 0); dummy.scale.set(f.a[3] * 1.3, f.a[4], f.a[5]); dummy.updateMatrix();
      F.m.setMatrixAt(i, dummy.matrix);
    }
    F.m.instanceMatrix.needsUpdate = true;
  }

  let tick = 0;
  const _fh = window.__fh;
  window.__fh = function (dt, time) {
    if (_fh) _fh(dt, time);
    frameNo++; drift(time);
    if ((tick -= dt) <= 0) { tick = .4; choose() }
    for (const b of beams) {
      b.a += (b.want - b.a) * Math.min(1, dt * 1.6);
      const on = b.a > .004; b.m.visible = on; if (!on) continue;
      b.m.material.opacity = b.a * (.85 + .15 * Math.sin(time * .8 + b.ph * 3));
      lean(b, time);
    }
  };
  window.__shine = { beams, choose };
});
