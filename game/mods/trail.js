// mod: trail. A bright ribbon follows the blade through each sword swing and fades behind it.
DEMESNE_MODS.push(function trailMod() {
  const MAXN = 24, LIFE = .24;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(MAXN * 2 * 3), colr = new Float32Array(MAXN * 2 * 3), idx = [];
  for (let i = 0; i < MAXN - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(colr, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.visible = false; scene.add(mesh);
  const hist = [], tip = new THREE.Vector3(), mid = new THREE.Vector3();
  let L = 0; window.__trail = { hist, mesh };
  const bladeLen = () => { if (L) return L; try { const b = new THREE.Box3().setFromObject(toolMesh('sword')); L = Math.max(.3, b.max.y) } catch (e) { L = .8 } return L };
  let last = performance.now();
  (function loop() {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
    const A = S.act, tg = player.userData && player.userData.tool;
    if (running && A && A.k === 'slash' && S.tool === 6 && tg && A.t > .06 && A.t < A.dur * .85) {
      const l = bladeLen(); tg.updateWorldMatrix(true, false);
      tip.set(0, l * 1.0, 0).applyMatrix4(tg.matrixWorld); mid.set(0, l * .35, 0).applyMatrix4(tg.matrixWorld);
      hist.push({ t: tip.clone(), m: mid.clone(), age: 0 }); if (hist.length > MAXN) hist.shift();
    }
    for (const h of hist) h.age += dt;
    while (hist.length && hist[0].age > LIFE) hist.shift();
    if (hist.length < 2) { mesh.visible = false } else {
      mesh.visible = true;
      for (let i = 0; i < MAXN; i++) {
        const h = hist[Math.min(i, hist.length - 1)], f = i < hist.length ? Math.max(0, 1 - h.age / LIFE) : 0, k = f * f;
        pos.set([h.t.x, h.t.y, h.t.z, h.m.x, h.m.y, h.m.z], i * 6);
        colr.set([.85 * k, .93 * k, 1 * k, .35 * k, .5 * k, .7 * k], i * 6);
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.setDrawRange(0, Math.max(0, (hist.length - 1) * 6));
    }
    requestAnimationFrame(loop);
  })();
});
