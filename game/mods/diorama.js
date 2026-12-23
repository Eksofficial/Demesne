// look: "pixel diorama", a trial of the art direction. Loaded only when the address has ?look=diorama; the normal game never sees it.
// A lower, longer camera; ground painted in flat pixel clusters with stepped path edges; a plainer, clearer player; planting that frames the paths.

// the player, redrawn before the models are built: woad blue against the greens, plain cloth, wide eyes that read from the camera
VOX.reg('Rogue_slim', () => VOXRIG.makePerson({ fine: true, mid: true, skin: 0xF2CDA8, tunic: 0x4A78A8, hose: 0x5A4232, shoes: 0x3A2A1E, hair: 0xC2582C, longHair: true, thin: true, smallNose: true, W: 4, D: 3, rolled: true, belt: 0x6A4A2C, apron: 0xEADDBB, age: 22, seed: 1, stride: 1, smile: false, fringe: false,
  headFx: (S) => {
    const skin = 0xF2CDA8, hair = 0xC2582C, eye = 0x2A1C18;
    for (let x = 2; x < 7; x++) for (let y = 0; y < 3; y++) S(x, y, 6, skin);
    for (const x of [3, 5]) { S(x, 1, 6, eye); }
    for (const x of [2, 6]) S(x, 0, 6, 0xE8A184);
    for (let x = 2; x < 7; x++) S(x, 3, 6, hair); 
  } }));

DEMESNE_MODS.push(function diorama() {
  const lin = h => { const c = C(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})` };

  // ---- ground map: R = trail, G = bare earth, B = how much of the painted look applies (it fades out before the hills and valleys)
  const CELL = .25, K = Math.round(VCS / CELL), MW = VNX * K, MH = VNZ * K, map = new Uint8Array(MW * MH * 4), dirt = new Float32Array(VNX * VNZ);
  let ground = null; const trails = [];
  scene.children.forEach(o => {
    if (!o.isMesh || o.isInstancedMesh) return; const g = o.geometry, a = g.attributes;
    if (a.dirt) { ground = o.material; for (let i = 0; i < a.dirt.count; i++) { const ix = Math.round((a.position.getX(i) - VX0) / VCS - .5), iz = Math.round((a.position.getZ(i) - VZ0) / VCS - .5); if (ix >= 0 && iz >= 0 && ix < VNX && iz < VNZ) dirt[iz * VNX + ix] = a.dirt.getX(i) } }
    else if (g.index && a.color && o.material.polygonOffsetFactor === -2) trails.push(o);
  });
  const dirtAt = (x, z) => { const fx = Math.max(0, Math.min(VNX - 1.001, (x - VX0) / VCS - .5)), fz = Math.max(0, Math.min(VNZ - 1.001, (z - VZ0) / VCS - .5)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, p = j * VNX + i; return (dirt[p] * (1 - u) + dirt[p + 1] * u) * (1 - v) + (dirt[p + VNX] * (1 - u) + dirt[p + VNX + 1] * u) * v };
  const X0 = -46, X1 = 40, Z0 = -52, Z1 = 32, FD = 8, step01 = t => Math.max(0, Math.min(1, t));
  for (let j = 0; j < MH; j++) { const z = VZ0 + (j + .5) * CELL; if (z < Z0 || z > Z1) continue;
    for (let i = 0; i < MW; i++) { const x = VX0 + (i + .5) * CELL; if (x < X0 || x > X1) continue; const q = (j * MW + i) * 4;
      map[q + 1] = 255 * step01(dirtAt(x, z)); map[q + 2] = 255 * step01(Math.min(x - X0, X1 - x, z - Z0, Z1 - z) / FD) * (1 - step01((mtnH(x, z) - .1) / .5)) } }
  // the trails keep their exact course: each ribbon is stamped into the map, and the smooth ribbon itself is hidden
  for (const m of trails) {
    const P = m.geometry.attributes.position, I = m.geometry.index.array; m.visible = false;
    for (let t = 0; t < I.length; t += 3) {
      const [ax, az, bx, bz, cx, cz] = [0, 1, 2].flatMap(k => [P.getX(I[t + k]), P.getZ(I[t + k])]);
      const i0 = Math.floor((Math.min(ax, bx, cx) - VX0) / CELL), i1 = Math.ceil((Math.max(ax, bx, cx) - VX0) / CELL), j0 = Math.floor((Math.min(az, bz, cz) - VZ0) / CELL), j1 = Math.ceil((Math.max(az, bz, cz) - VZ0) / CELL);
      for (let j = Math.max(0, j0); j <= Math.min(MH - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(MW - 1, i1); i++) {
        const x = VX0 + (i + .5) * CELL, z = VZ0 + (j + .5) * CELL, e1 = (bx - ax) * (z - az) - (bz - az) * (x - ax), e2 = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), e3 = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
        if ((e1 >= 0 && e2 >= 0 && e3 >= 0) || (e1 <= 0 && e2 <= 0 && e3 <= 0)) map[(j * MW + i) * 4] = 255 } } }
  const pathAt = (x, z) => { const i = Math.floor((x - VX0) / CELL), j = Math.floor((z - VZ0) / CELL); return i >= 0 && j >= 0 && i < MW && j < MH && map[(j * MW + i) * 4] > 0 };
  const T = new THREE.DataTexture(map, MW, MH, THREE.RGBAFormat); T.minFilter = T.magFilter = THREE.NearestFilter; T.generateMipmaps = false; T.needsUpdate = true;

  if (ground) {
    const base = ground.onBeforeCompile;
    ground.onBeforeCompile = function dioramaGround(sh) {
      base(sh); sh.uniforms.uGM = { value: T }; sh.uniforms.uGO = { value: new THREE.Vector4(VX0, VZ0, 1 / (MW * CELL), 1 / (MH * CELL)) };
      sh.vertexShader = 'varying vec2 vGP;\n' + sh.vertexShader.replace('vDirt=dirt;', 'vDirt=dirt;vGP=position.xz;');
      sh.fragmentShader = `uniform sampler2D uGM;uniform vec4 uGO;varying vec2 vGP;
float gh(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}
float bare(vec2 q){vec4 m=texture2D(uGM,(q*.25+.125-uGO.xy)*uGO.zw);return max(step(.5,m.r),step(.5,m.g+(gn(q*.45)-.5)*.35));}
` + sh.fragmentShader.replace('diffuseColor*=texelColor;', `
 vec2 q=floor(vGP/.25);float lk=texture2D(uGM,(q*.25+.125-uGO.xy)*uGO.zw).b;
 if(lk>.01){float b0=bare(q),bN=bare(q-vec2(0.,1.)),bS=bare(q+vec2(0.,1.)),bW=bare(q-vec2(1.,0.)),bE=bare(q+vec2(1.,0.));
  float n=gn(q*.13)*.65+gn(q*.34+9.)*.35;
  vec3 g=n<.40?${lin('#5F8042')}:(n<.62?${lin('#6C8D48')}:${lin('#7A9A4F')});
  float h=gh(q);vec2 s=floor(fract(vGP/.25)*2.);if(h>.955&&s.x+s.y==1.)g=${lin('#93AE5C')};
  if(bS>.5)g=${lin('#54743C')};else if(max(bW,max(bE,bN))>.5)g=${lin('#88A557')};
  float m=gn(q*.22+31.);float tr=step(.5,texture2D(uGM,(q*.25+.125-uGO.xy)*uGO.zw).r);
  vec3 e=m<.36?${lin('#6B5545')}:(m<.68?${lin('#755E4C')}:${lin('#7F6856')});if(tr>.5)e=m<.36?${lin('#94806A')}:(m<.68?${lin('#A08C75')}:${lin('#AB9880')});
  if(gh(floor(q*.5)+5.)>.965)e*=1.3;if(bN<.5)e*=.66;
  texelColor.rgb=mix(texelColor.rgb,mix(g,e,b0)*1.15,lk);}
 diffuseColor*=texelColor;`);
    };
    ground.needsUpdate = true;
  }

  // ---- berry bushes: their leaves are drawn to be tinted, and nothing tinted them, so they stood white in the grass
  for (const k of ['berries', 'bogberries']) if (protos[k]) protos[k].traverse(o => { if (!o.isMesh) return; if (o.material.name === 'Green') o.material.color.copy(C('#5E8A42')); if (o.material.name === 'Berry') o.material.color.copy(C('#7A5AC8')) });

  // ---- grass in clumps, close to the ground's own colours, so the farm and the people carry the contrast
  const gGeo = new Set(['Grass', 'Grass_2', 'Grass_Short'].flatMap(n => mparts(n).map(p => p.g))), GC = ['#7C9A4C', '#88A454', '#6F8F48'].map(C);
  for (const px of INSTS) { if (!gGeo.has(px.im.geometry)) continue;
    for (let i = 0; i < px.cols.length / 3; i++) { const x = px.mats[i * 16 + 12], z = px.mats[i * 16 + 14]; if (Math.abs(x - riverX(z)) < RW + 1.2) continue;
      GC[i % 3].toArray(px.cols, i * 3); if (vnoise(x * .35 + 7, z * .35) < .12 || pathAt(x, z)) { const y = px.mats[i * 16 + 13]; px.mats.fill(0, i * 16, i * 16 + 15); px.mats[i * 16 + 12] = x; px.mats[i * 16 + 13] = y; px.mats[i * 16 + 14] = z } }
    if (VISK.size) fillInst(px) }
  for (const t of TUFTS) t.g.traverse(o => { if (o.isMesh) o.material.color.copy(C('#86A050')) });

  // ---- planting along the paths near the farm: flowers in single-colour drifts, a bush here and there, never on the path or the plot
  {
    const rr = mulberry(77), F = [['#F4E7B8', '#FFF6D6'], ['#6E9CE0', '#86B2EE'], ['#EE86A0', '#F6A2B4']], L = F.map(() => []), B = [];
    for (let k = 0; k < 9000; k++) {
      const x = FIRE.x + (rr() - .5) * 44, z = FIRE.z + (rr() - .5) * 36; if (pathAt(x, z) || dirtAt(x, z) > .3 || Math.abs(x - riverX(z)) < RW + 1 || collide(x, z)) continue;
      let d = 9; for (const r of [.35, .7, 1.1]) { for (let a = 0; a < 6.28; a += .785) if (pathAt(x + Math.cos(a) * r, z + Math.sin(a) * r)) { d = r; break } if (d < 9) break }
      if (d > 1.1) continue; const v = vnoise(x * .3 + 60, z * .3 + 20);
      if (v > .1) L[Math.floor((vnoise(x * .12 + 11, z * .12) * .5 + .5) * 2.99)].push([x, hgt(x, z) - .02, z, .55 + rr() * .35, rr() * 6.28]);
      else if (v < -.35 && d === 1.1 && rr() < .05) B.push([x, hgt(x, z) - .06, z, .6 + rr() * .25, rr() * 6.28]);
    }
    const im = []; L.forEach((l, i) => im.push(...instModel('Flowers', l, { pal: { Petal: F[i], Green: ['#7E9A4A'] }, shadow: false, jit: .03 })));
    instModel('Bush_1', B, { pal: { Green: ['#6E9046', '#7C9C4C'] }, jit: .03, fade: true });
    setInterval(() => { const w = seasonIdx(S.day) === 1; im.forEach(p => p.im.visible = !w) }, 2000);
  }

  // ---- camera: about 39 degrees down instead of 48, further back with a longer lens. Rooms, the mine and cutscenes keep their own.
  const head = []; player.userData.body.traverse(o => { if (o.isBone && o.name === 'head') head.push(o) });
  const inside = () => window.__interior && __interior.isIn(player.position.x, player.position.z);
  const off = camOff.clone(), want = new THREE.Vector3(), FOV0 = camera.fov, _fh = window.__fh;
  window.__fh = (dt, t) => {
    if (_fh) _fh(dt, t); head.forEach(b => b.scale.setScalar(1.18));
    const on = running && !CINE.on && !inside() && player.position.x > -1000, f = on ? 31 : FOV0;
    if (on) { want.set(0, 10.3 * CFG.camz, 12.7 * CFG.camz); off.lerp(want, Math.min(1, dt * 2.5)); camOff.copy(off) } else off.copy(camOff);
    if (Math.abs(camera.fov - f) > .01) { camera.fov += (f - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix() }
  };
  window.__diorama = { trails: trails.length, ground: !!ground };
});
