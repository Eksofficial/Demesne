// mod: icons. The hotbar icons are rendered from the real voxel tool models, so they match what she holds.
DEMESNE_MODS.push(function iconsMod() {
  let r = null, cache = null;
  function build() {
    if (cache) return cache; cache = {};
    try {
      r = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
      r.setSize(48, 48, false); r.setPixelRatio(1); r.setClearColor(0x000000, 0);
      const sc = new THREE.Scene();
      sc.add(new THREE.AmbientLight(0xffffff, .85));
      const d = new THREE.DirectionalLight(0xffffff, 1.1); d.position.set(-2, 4, 3); sc.add(d);
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 50);
      for (const id of ['axe', 'hoe', 'can', 'pick', 'sword', 'seeds']) {
        const o = toolMesh(id), pv = new THREE.Group(); pv.add(o);
        pv.rotation.set(.35, -.7, id === 'can' || id === 'seeds' ? 0 : -.75);
        sc.add(pv); pv.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(pv), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
        const h = Math.max(s.x, s.y) * .56 + .02; cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h;
        cam.position.set(c.x, c.y, c.z + 10); cam.lookAt(c); cam.updateProjectionMatrix();
        r.render(sc, cam); cache[id] = r.domElement.toDataURL('image/png'); sc.remove(pv);
      }
    } catch (e) { console.error('icons', e); }
    return cache;
  }
  const _rh = renderHot;
  renderHot = function () {
    const c = build();
    for (const id in c) { if (id === 'seeds') for (const k in SEEDCOL) PXI['t_seeds_' + k] = c[id]; else PXI['t_' + id] = c[id]; }
    return _rh();
  };
  renderHot();
  // held tools were too big next to the shovel (which is right), so the others come down to size
  const _tm = toolMesh;
  toolMesh = function (id) { const g = _tm(id); if (id !== 'hoe') g.scale.multiplyScalar(id === 'seeds' ? .7 : id === 'can' ? .62 : id === 'sword' ? .46 : .6); return g };
  try { setTool(S.tool) } catch (e) { }
});
