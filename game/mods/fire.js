// mod: fire. Real flames: rising voxel embers that cool from white-yellow to red to smoke, with a flickering light.
DEMESNE_MODS.push(function fireMod() {
  const N = 140, dummy = new THREE.Object3D(), col = new THREE.Color();
  const PAL = [[1, .88, .42], [1, .7, .2], [1, .5, .12], [.86, .22, .08], [.2, .15, .13]];
  function palette(t) { const k = Math.min(3.999, t * 4), i = Math.floor(k), f = k - i; const a = PAL[i], b = PAL[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f] }
  function makeFire(parent, x, y, z, o = {}) {
    const R = o.r || .35, H = o.h || 1.1, SZ = o.size || .15, rate = o.rate || 70;
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ fog: false }), N);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; (parent || scene).add(im);
    const P = []; for (let i = 0; i < N; i++) P.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0 });
    let acc = 0;
    const light = o.light === false ? null : new THREE.PointLight(0xFF9A48, 1.2, o.lr || 14, 2); if (light) { light.position.set(x, y + .8, z); (parent || scene).add(light) }
    function spawn(p) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R; p.x = x + Math.cos(a) * r; p.z = z + Math.sin(a) * r; p.y = y; p.vx = -Math.cos(a) * r * .5 + (Math.random() - .5) * .25; p.vz = -Math.sin(a) * r * .5 + (Math.random() - .5) * .25; p.vy = (.8 + Math.random() * .9) * H; p.max = p.life = .55 + Math.random() * .6; p.s = SZ * (.7 + Math.random() * .7) }
    return { im, light, update(dt, t, amp = 1) {
      acc += dt * rate * amp; let n = 0;
      for (let i = 0; i < N; i++) {
        const p = P[i];
        if (p.life <= 0 && acc >= 1) { acc -= 1; spawn(p) }
        if (p.life > 0) {
          p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= (1 - dt * .6);
          const u = 1 - p.life / p.max, sz = p.s * (u < .15 ? u / .15 : 1 - Math.max(0, u - .35) * 1.1) * (u > .85 ? 0.6 : 1);
          dummy.position.set(p.x + Math.sin(t * 7 + i) * .03 * u, p.y, p.z); dummy.scale.setScalar(Math.max(.001, sz)); dummy.rotation.y = i; dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
          const c = palette(Math.min(1, u * 1.05)); col.setRGB(c[0], c[1], c[2]); im.setColorAt(i, col); n++;
        } else { dummy.position.set(0, -999, 0); dummy.scale.setScalar(.0001); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix) }
      }
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      if (light) light.intensity = (o.li || 1.3) * amp * (1 + .22 * Math.sin(t * 13) + .12 * Math.sin(t * 7.1 + 1));
    } };
  }
  const fires = [];
  const yF = hgt(FIRE.x, FIRE.z);
  fires.push(makeFire(scene, FIRE.x, yF + .3, FIRE.z, { r: .38, h: 1.1, size: .17, rate: 90, light: false }));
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
