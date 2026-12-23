// mod: fire. Real flames: rising voxel embers that cool from white-yellow to red to smoke, with a flickering light.
DEMESNE_MODS.push(function fireMod() {
  const N = 140, dummy = new THREE.Object3D(), col = new THREE.Color();
  const PAL = [[1, .88, .42], [1, .7, .2], [1, .5, .12], [.86, .22, .08], [.2, .15, .13]];
  function palette(t) { const k = Math.min(3.999, t * 4), i = Math.floor(k), f = k - i; const a = PAL[i], b = PAL[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f] }
  // a fire is four things: tall tongues of flame, a bed of glowing coals, sparks that drift off, and smoke above it all
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,170,70,1)'); gr.addColorStop(.35, 'rgba(255,120,40,.45)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t })();
  const nightK = () => { const h = S.min / 60; return h >= 21 || h < 5 ? 1 : h >= 18 ? (h - 18) / 3 : h < 7 ? 1 - (h - 5) / 2 : 0 };
  function pool(n, mat, parent) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; parent.add(im); for (let i = 0; i < n; i++) im.setColorAt(i, col.setRGB(1, 1, 1)); // the colour buffer must exist before the first draw, or the shader is built without it and every ember is white
    const P = []; for (let i = 0; i < n; i++) P.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, ph: Math.random() * 6.28 }); return { im, P, acc: 0 } }
  function hide(im, i) { dummy.position.set(0, -999, 0); dummy.scale.setScalar(.0001); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix) }
  function makeFire(parent, x, y, z, o = {}) {
    const R = o.r || .35, H = o.h || 1.1, SZ = o.size || .15, rate = o.rate || 70, par = parent || scene;
    const flame = pool(N, new THREE.MeshBasicMaterial({ fog: false }), par), core = pool(40, new THREE.MeshBasicMaterial({ fog: false }), par),
      spark = pool(30, new THREE.MeshBasicMaterial({ fog: false, color: 0xFFD070 }), par),
      smoke = pool(22, new THREE.MeshBasicMaterial({ color: 0x2E2824, transparent: true, opacity: .3, depthWrite: false }), par);
    const light = o.light === false ? null : new THREE.PointLight(0xFF9A48, 1.2, o.lr || 14, 2); if (light) { light.position.set(x, y + .8, z); light.visible = false; par.add(light) } // hidden: the light pool draws it
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(R * 11, R * 11), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .3 }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(x, y + .06, z); par.add(glow);
    const coals = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xE04A10, fog: false })), a = i / 7 * 6.28 + .3, r = R * (.35 + .5 * ((i * 37) % 10) / 10); m.scale.set(.09 + R * .12, .05, .09 + R * .12); m.position.set(x + Math.cos(a) * r, y + .03, z + Math.sin(a) * r); m.rotation.y = i; par.add(m); coals.push(m) }
    const flick = (t, k) => 1 + .22 * Math.sin(t * 13 + k) + .12 * Math.sin(t * 7.1 + 1 + k);
    function emit(P, a, spawn) { for (const p of P) { if (p.life <= 0 && a.acc >= 1) { a.acc -= 1; spawn(p) } } }
    function run(pl, dt, t, step) {
      const { im, P } = pl;
      for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.life > 0) { p.life -= dt; step(p, i, 1 - p.life / p.max, t); im.setMatrixAt(i, dummy.matrix); if (im.instanceColor !== undefined || true) { } } else hide(im, i) }
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    return { im: flame.im, light, update(dt, t, amp = 1) {
      // tongues: wide at the foot, they lean in as they rise and stretch tall as they thin out
      flame.acc += dt * rate * amp; emit(flame.P, flame, p => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R; p.x = x + Math.cos(a) * r; p.z = z + Math.sin(a) * r; p.y = y + .05; p.vx = -Math.cos(a) * r * .9; p.vz = -Math.sin(a) * r * .9; p.vy = H * (.9 + Math.random() * .9); p.max = p.life = .55 + Math.random() * .45; p.s = SZ * (.8 + Math.random() * .6) });
      run(flame, dt, t, (p, i, u) => { p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.vy *= (1 - dt * .5); const w = Math.sin(t * 6 + p.ph) * .05 * u, sz = p.s * (u < .12 ? u / .12 : 1 - Math.max(0, u - .3) * 1.25);
        dummy.position.set(p.x + w, p.y, p.z + w * .6); dummy.scale.set(Math.max(.001, sz), Math.max(.001, sz * (1.2 + u * 1.6)), Math.max(.001, sz)); dummy.rotation.set(0, i + t * 2, 0); dummy.updateMatrix();
        const c = palette(Math.min(1, u * 1.05)); col.setRGB(c[0], c[1], c[2]).convertSRGBToLinear(); flame.im.setColorAt(i, col) });
      // white-hot core
      core.acc += dt * rate * .35 * amp; emit(core.P, core, p => { const a = Math.random() * 6.283, r = Math.random() * R * .4; p.x = x + Math.cos(a) * r; p.z = z + Math.sin(a) * r; p.y = y + .08; p.vx = 0; p.vz = 0; p.vy = H * .7; p.max = p.life = .3 + Math.random() * .25; p.s = SZ * .55 });
      run(core, dt, t, (p, i, u) => { p.y += p.vy * dt; const sz = p.s * (1 - u * .8); dummy.position.set(p.x, p.y, p.z); dummy.scale.set(sz, sz * 1.5, sz); dummy.rotation.set(0, i, 0); dummy.updateMatrix(); col.setRGB(1, .86 - u * .3, .45 - u * .3).convertSRGBToLinear(); core.im.setColorAt(i, col) });
      // sparks: small, quick, they drift with the air and wink out
      spark.acc += dt * 5 * amp; emit(spark.P, spark, p => { const a = Math.random() * 6.283, r = Math.random() * R * .6; p.x = x + Math.cos(a) * r; p.z = z + Math.sin(a) * r; p.y = y + .3; p.vx = (Math.random() - .3) * .8; p.vz = (Math.random() - .5) * .8; p.vy = 1.4 + Math.random() * 1.8; p.max = p.life = 1 + Math.random() * 1.2; p.s = .035 + Math.random() * .03 });
      run(spark, dt, t, (p, i, u) => { p.x += p.vx * dt + Math.sin(t * 3 + p.ph) * dt * .5; p.z += p.vz * dt; p.y += p.vy * dt; p.vy *= (1 - dt * .4); const f = (Math.sin(t * 30 + p.ph) > -.2 ? 1 : 0) * (1 - u); dummy.position.set(p.x, p.y, p.z); dummy.scale.setScalar(Math.max(.0001, p.s * f)); dummy.rotation.set(i, i, 0); dummy.updateMatrix() });
      // smoke
      smoke.acc += dt * 3.2 * amp; emit(smoke.P, smoke, p => { p.x = x + (Math.random() - .5) * R; p.z = z + (Math.random() - .5) * R; p.y = y + H * .9; p.vx = .2 + Math.random() * .25; p.vz = (Math.random() - .5) * .2; p.vy = .55 + Math.random() * .4; p.max = p.life = 2.6 + Math.random() * 1.6; p.s = SZ * 1.6 });
      run(smoke, dt, t, (p, i, u) => { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const sz = p.s * (.6 + u * 2.4) * (u > .75 ? (1 - u) * 4 : 1); dummy.position.set(p.x, p.y, p.z); dummy.scale.setScalar(Math.max(.001, sz)); dummy.rotation.set(0, i + u, i * .3); dummy.updateMatrix() });
      const nk = nightK(), fl = flick(t, 0);
      glow.material.opacity = (.14 + .5 * nk) * amp * (.8 + .2 * fl) * (par === scene ? 1 - .8 * SNOWU.w : 1);
      coals.forEach((m, i) => { const q = .6 + .4 * Math.sin(t * 3 + i * 1.7); m.material.color.setRGB(.7 + .3 * q, .22 + .2 * q, .05) });
      if (light) { light.intensity = (o.li || 1.3) * amp * flick(t, 1.3); light.color.setRGB(1, .58 + .08 * Math.sin(t * 5), .28) }
    } };
  }
  const fires = [];
  const yF = hgt(FIRE.x, FIRE.z);
  fires.push(makeFire(scene, FIRE.x, yF + .3, FIRE.z, { r: .46, h: 1.45, size: .24, rate: 110, light: false }));
  // the old static flame meshes go away
  try { flames.forEach(f => { f.visible = false }) } catch (e) { }
  // the hearth indoors gets the same fire
  try {
    const I = window.__interior; if (I) fires.push(makeFire(scene, I.INT.x + 2.2, .35, I.INT.z - 2.3 + .15, { r: .3, h: .9, size: .12, rate: 60, light: false }));
  } catch (e) { }
  let last = performance.now();
  (function loop() {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
    if (running) fires.forEach(f => f.update(dt, now / 1000));
    requestAnimationFrame(loop);
  })();
  window.__fires = fires;
});
