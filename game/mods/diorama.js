// look: "painted meadow", a trial of the art direction. Loaded only when the address has ?look=diorama; the normal game never sees it.
// Foliage is drawn as camera-facing cards with small pixel textures (deep swaying grass, flowers, leafy crowns), the ground is painted to
// match the grass roots, the cottage is a crisp textured building, and the picture is soft: no outlines, warm haze, strong blur near and far.
DEMESNE_MODS.push(function diorama() {
  const rr = mulberry(4177), RN = (a, b) => a + (b - a) * rr(), cl01 = t => Math.max(0, Math.min(1, t)), T0 = { value: 0 };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const n01 = (x, z) => vnoise(x, z) * .5 + .5;
  const pixTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.encoding = THREE.sRGBEncoding; return t };

  // ================= picture: soft and warm, no black outlines =================
  {
    const sub = (m, a, b) => { if (!m.fragmentShader.includes(a)) { console.warn('diorama: shader text not found', a.slice(0, 30)); return } m.fragmentShader = m.fragmentShader.replace(a, b); m.needsUpdate = true };
    sub(post, '*.55,e*.85);}', '*.55,e*.0);}'); sub(post, 'c*=1.+hl*', 'c*=1.+.0*hl*'); sub(post, 'c*=1.-ao*.5*acc/8.', 'c*=1.-ao*.22*acc/8.');
    sub(crt, 'if(pal>.01){', 'if(pal>9.){');
    sub(crt, 'if(tilt>.01){float dy', 'if(true){float tilt=.95,bk=lres.y/630.;float dy'); sub(crt, 'vec3 b=blur(vUv,3.5*f+.01)', 'vec3 b=blur(vUv,3.4*bk*f+.01)'); sub(crt, 'blur(vUv,9.*f+.01)', 'blur(vUv,7.5*bk*f+.01)');
  }

  // ================= ground: one painted map for the farm; the grass cards read the same colours at their roots =================
  const X0 = -46, X1 = 40, Z0 = -52, Z1 = 32, CELL = .125, MW = Math.round((X1 - X0) / CELL), MH = Math.round((Z1 - Z0) / CELL);
  const dirt = new Float32Array(VNX * VNZ), path = new Uint8Array(MW * MH), map = new Uint8Array(MW * MH * 4), bare = new Uint8Array(MW * MH);
  let ground = null; const trails = [];
  scene.children.forEach(o => {
    if (!o.isMesh || o.isInstancedMesh) return; const g = o.geometry, a = g.attributes;
    if (a.dirt) { ground = o.material; for (let i = 0; i < a.dirt.count; i++) { const ix = Math.round((a.position.getX(i) - VX0) / VCS - .5), iz = Math.round((a.position.getZ(i) - VZ0) / VCS - .5); if (ix >= 0 && iz >= 0 && ix < VNX && iz < VNZ) dirt[iz * VNX + ix] = a.dirt.getX(i) } }
    else if (g.index && a.color && o.material.polygonOffsetFactor === -2) trails.push(o);
  });
  const dirtAt = (x, z) => { const fx = Math.max(0, Math.min(VNX - 1.001, (x - VX0) / VCS - .5)), fz = Math.max(0, Math.min(VNZ - 1.001, (z - VZ0) / VCS - .5)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, p = j * VNX + i; return (dirt[p] * (1 - u) + dirt[p + 1] * u) * (1 - v) + (dirt[p + VNX] * (1 - u) + dirt[p + VNX + 1] * u) * v };
  for (const m of trails) {   // stamp each trail ribbon into the map and hide the ribbon
    const P = m.geometry.attributes.position, I = m.geometry.index.array; m.visible = false;
    for (let t = 0; t < I.length; t += 3) {
      const [ax, az, bx, bz, cx, cz] = [0, 1, 2].flatMap(k => [P.getX(I[t + k]), P.getZ(I[t + k])]);
      for (let j = Math.max(0, Math.floor((Math.min(az, bz, cz) - Z0) / CELL)); j <= Math.min(MH - 1, Math.ceil((Math.max(az, bz, cz) - Z0) / CELL)); j++) for (let i = Math.max(0, Math.floor((Math.min(ax, bx, cx) - X0) / CELL)); i <= Math.min(MW - 1, Math.ceil((Math.max(ax, bx, cx) - X0) / CELL)); i++) {
        const x = X0 + (i + .5) * CELL, z = Z0 + (j + .5) * CELL, e1 = (bx - ax) * (z - az) - (bz - az) * (x - ax), e2 = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), e3 = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
        if ((e1 >= 0 && e2 >= 0 && e3 >= 0) || (e1 <= 0 && e2 <= 0 && e3 <= 0)) path[j * MW + i] = 1 } } }
  const at = (A, x, z) => { const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i >= 0 && j >= 0 && i < MW && j < MH ? A[j * MW + i] : 0 };
  const GA = hex('#56682F'), GB = hex('#6F7E38'), GG = hex('#8E8840'), SA = hex('#6E5138'), SB = hex('#856446'), TA = hex('#9A7A54'), TB = hex('#B29468');
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const x = X0 + (i + .5) * CELL, z = Z0 + (j + .5) * CELL, k = j * MW + i, wob = vnoise(x * 1.7, z * 1.7) * .32, wob2 = vnoise(x * 1.7 + 50, z * 1.7) * .32;
    const tr = at(path, x + wob, z + wob2), dt = dirtAt(x + wob, z + wob2) > .42, n = n01(x * .16, z * .16), n2 = n01(x * .8 + 9, z * .8), h = hash3(i, j, 3);
    let c = mix3(mix3(GA, GB, cl01(n * 1.5 - .2)), GG, cl01((n01(x * .09 + 30, z * .09) - .52) * 3) * .75); c = mix3(c, GA, (1 - n2) * .35);
    if (tr) c = mix3(TA, TB, n2 * .7 + h * .3); else if (dt) c = mix3(SA, SB, n2 * .7 + h * .3);
    bare[k] = tr || dt ? 1 : 0; const f = .95 + h * .1, q = k * 4; map[q] = Math.min(255, c[0] * f); map[q + 1] = Math.min(255, c[1] * f); map[q + 2] = Math.min(255, c[2] * f);
    map[q + 3] = 255 * cl01(Math.min(x - X0, X1 - x, z - Z0, Z1 - z) / 7) * (1 - cl01((mtnH(x, z) - .1) / .5));
  }
  const gTex = new THREE.DataTexture(map, MW, MH, THREE.RGBAFormat); gTex.minFilter = gTex.magFilter = THREE.LinearFilter; gTex.needsUpdate = true;
  if (ground) {
    const base = ground.onBeforeCompile;
    ground.onBeforeCompile = function dioramaGround(sh) {
      base(sh); sh.uniforms.uGM = { value: gTex }; sh.uniforms.uGO = { value: new THREE.Vector4(X0, Z0, 1 / (X1 - X0), 1 / (Z1 - Z0)) };
      sh.vertexShader = 'varying vec2 vGP;\n' + sh.vertexShader.replace('vDirt=dirt;', 'vDirt=dirt;vGP=position.xz;');
      sh.fragmentShader = 'uniform sampler2D uGM;uniform vec4 uGO;varying vec2 vGP;\nfloat gh(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}\n' + sh.fragmentShader.replace('diffuseColor*=texelColor;', `
 vec2 gp=floor(vGP*24.),gj=(vec2(gh(gp),gh(gp+7.))-.5)*.16;vec2 gu=((gp+.5)/24.+gj-uGO.xy)*uGO.zw;vec4 gm=vec4(0.);if(gu.x>0.&&gu.y>0.&&gu.x<1.&&gu.y<1.)gm=texture2D(uGM,gu);
 float strk=gh(floor(vec2(vGP.x*24.,vGP.y*9.)));vec3 gcol=pow(gm.rgb,vec3(2.2))*(.86+.28*strk);
 diffuseColor*=texelColor;`).replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,gcol,gm.a);');
    };
    ground.needsUpdate = true;
  }

  // ================= card textures =================
  const CW = 28, KINDS = 9, px1 = (g, x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1) }, grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  function blade(g, ox, x, lean, len, wd, v0, v1, head) { for (let i = 0; i < len; i++) { const f = i / len, bx = x + lean * f * f, v = v0 + (v1 - v0) * f; for (let w = 0; w < (f > .6 ? 1 : wd); w++) if (bx + w >= 0 && bx + w < CW) px1(g, ox + bx + w, CW - 1 - i, grey(v * (w ? .82 : 1))); if (head && f > .62) for (const s of [-1, 1]) if ((i + (s > 0)) % 2 === 0 && bx + s >= 0 && bx + s < CW) px1(g, ox + bx + s, CW - 1 - i, grey(Math.min(255, v * 1.12))) } }
  const stem = (g, ox, x, lean, len) => { for (let i = 0; i < len; i++) px1(g, ox + x + lean * (i / len) ** 2, CW - 1 - i, i % 5 ? '#5E7A34' : '#7C9A44') };
  const atlas = pixTex(CW * KINDS, CW, g => {
    const R = mulberry(91), r = (a, b) => a + (b - a) * R();
    for (let k = 0; k < 2; k++) for (let i = 0; i < 17; i++) blade(g, k * CW, r(5, 22), r(-8, 8), r(9, k ? 25 : 19), 2, 120, r(200, 255));          // 0,1 meadow grass
    for (let i = 0; i < 13; i++) blade(g, 2 * CW, r(6, 21), r(-7, 9), r(15, 27), 1, 130, r(215, 255), true);                                     // 2 seeding grass
    for (let i = 0; i < 9; i++) { const a = r(-1.3, 1.3), L = r(8, 15); for (let s = 0; s < L; s++) { const w = Math.sin(s / L * 3.1) * 2.6, x = 14 + Math.sin(a) * s, y = CW - 2 - Math.cos(a) * s; for (let q = -w; q <= w; q++) px1(g, 3 * CW + x + q, y, grey(130 + s / L * 90 + (q > 0 ? 30 : 0))) } } // 3 broad leaves
    for (let i = 0; i < 4; i++) { const x = r(7, 21), L = r(15, 23), l = r(-3, 3); stem(g, 4 * CW, x, l, L); for (let q = 0; q < 20; q++) px1(g, 4 * CW + x + l + r(-4, 4), CW - L - r(-1.5, 2), R() < .3 ? '#D9CFA8' : '#FFF8E2') } // 4 cow parsley
    const bloom = (k, n, cs, mid) => { for (let i = 0; i < n; i++) { const x = r(5, 23), L = r(10, 21), l = r(-3, 3); stem(g, k * CW, x, l, L); const X = k * CW + Math.max(3, Math.min(24, Math.round(x + l))), Y = Math.round(CW - L); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 1; b++) if (Math.abs(a) + Math.abs(b) < 3.5 - (R() < .3)) px1(g, X + a, Y + b, cs[(b + 2 + (a > 0 ? 1 : 0)) % cs.length]); px1(g, X, Y, mid) } };
    bloom(5, 4, ['#F07A3C', '#E2552E', '#C23A28'], '#4A2018'); bloom(6, 5, ['#FFE07A', '#F6C23E', '#E09A2A'], '#A8641E');                          // 5 poppies, 6 buttercups
    for (let i = 0; i < 3; i++) { const x = 6 + i * 8 + r(-1, 1), L = r(20, 27); stem(g, 7 * CW, x, 0, L); for (let y = 8; y < L; y++) { const w = y > L - 4 ? 1 : 2; for (let q = -w; q <= w; q++) if (R() < .82) px1(g, 7 * CW + x + q, CW - 1 - y, ['#8E5CC8', '#A878E0', '#C79CF2', '#7446A8'][Math.floor(R() * 4)]) } } // 7 lupins
    bloom(8, 6, ['#F6A8B8', '#E8809A', '#FFD0D4'], '#FFF2C0');                                                                                    // 8 pink
  });
  const leafTex = (seed, spiky) => pixTex(32, 32, g => {
    const R = mulberry(seed);
    for (let i = 0; i < 95; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 12.5, x = 16 + Math.cos(a) * d, y = 16 + Math.sin(a) * d * (spiky ? .8 : 1), v = 168 + R() * 50 + (16 - y) * 2.4;
      const sh = spiky ? [[0, 0], [1, 1], [-1, 1], [2, 2], [-2, 2], [0, 1]] : [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [0, 2], [1, -1]]; sh.forEach(([p, q], n) => px1(g, x + p, y + q, grey(Math.min(255, v * (n > 3 ? .8 : 1))))) } });
  const LEAF_T = leafTex(5, false), PINE_T = leafTex(8, true);

  // ================= card shader for leaves: each card sits at a point of the plant and turns to the camera (and to the sun, for its shadow) =================
  const cardVS = src => src.replace('#include <common>', '#include <common>\nattribute vec2 off;uniform float uT0;').replace('#include <project_vertex>', `
 vec4 mvPosition=vec4(transformed,1.);mat4 cmm=modelMatrix;
 #ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;cmm=modelMatrix*instanceMatrix;
 #endif
 {vec4 cw=modelMatrix*mvPosition;float cs=length(cmm[1].xyz);mvPosition=modelViewMatrix*mvPosition;float sw=sin(uT0*1.3+cw.x*.6+cw.z*.45)+.5*sin(uT0*2.9+cw.x*1.7);mvPosition.xy+=off*cs+vec2(sw*.022,sw*.008);}
 gl_Position=projectionMatrix*mvPosition;`);
  function hook(m) { const prev = m.onBeforeCompile, fade = /uFade/.test(String(prev)); m.onBeforeCompile = sh => { if (prev) prev.call(m, sh); sh.uniforms.uT0 = T0; sh.vertexShader = cardVS(sh.vertexShader) }; m.customProgramCacheKey = () => 'leafcard' + (fade ? 1 : 0); m.needsUpdate = true }
  const depthMat = map => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5 }); d.onBeforeCompile = sh => { sh.uniforms.uT0 = T0; sh.vertexShader = cardVS(sh.vertexShader) }; d.customProgramCacheKey = () => 'leafcarddepth'; return d };
  const LEAF_D = depthMat(LEAF_T), PINE_D = depthMat(PINE_T);
  { const old = camFade; camFade = function (m) { old(m); if (m.userData.leaf) hook(m) } }   // trees made later (a wild tree at its first axe swing) get the same leaves
  function cards(list) {   // [x,y,z, nx,ny,nz, half width, half height, shade, u0,u1]
    const p = [], n = [], c = [], u = [], o = [], ix = [];
    list.forEach((a, i) => { for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(a[0], a[1], a[2]); n.push(a[3], a[4], a[5]); c.push(a[8], a[8], a[8]); u.push(sx < 0 ? a[9] : a[10], sy < 0 ? 0 : 1); o.push(sx * a[6], sy * a[7]) } const q = i * 4; ix.push(q, q + 1, q + 2, q, q + 2, q + 3) });
    const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['uv', u, 2], ['off', o, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.setIndex(ix); return g }
  const crowns = new Map();
  function crownOf(src, kind) {   // leaves placed where the old crown had its surface, so every tree keeps its shape and size
    if (crowns.has(src)) return crowns.get(src);
    src.computeBoundingBox(); src.computeBoundingSphere(); const b = src.boundingBox, P = src.attributes.position, sz = b.getSize(new THREE.Vector3()), ce = b.getCenter(new THREE.Vector3()), L = [];
    const N = kind === 'bush' ? 34 : kind === 'pine' ? 130 : 120, s = kind === 'bush' ? .30 * sz.y : kind === 'pine' ? .115 * sz.y : .17 * Math.min(sz.y, sz.x);
    for (let i = 0; i < N; i++) { const v = Math.floor(rr() * P.count), x = P.getX(v), y = P.getY(v), z = P.getZ(v), k = .90, dx = (x - ce.x) / sz.x, dy = (y - ce.y) / sz.y, dz = (z - ce.z) / sz.z, l = Math.hypot(dx, dy + .25, dz) || 1, hs = s * RN(.8, 1.25), fl = rr() < .5;
      L.push([ce.x + (x - ce.x) * k, ce.y + (y - ce.y) * k, ce.z + (z - ce.z) * k, dx / l, (dy + .25) / l, dz / l, hs, hs, (.62 + .62 * cl01(dy + .5) + RN(-.07, .07)) * (kind === 'pine' ? 2.1 : 1.05), fl ? 0 : 1, fl ? 1 : 0]) }
    const g = cards(L); g.boundingBox = b.clone().expandByScalar(s); g.boundingSphere = src.boundingSphere.clone(); g.boundingSphere.radius += s; crowns.set(src, g); crowns.set(g, g); return g }
  const isLeaf = m => /Green|Orange|Yellow|Pine|Leaves/.test((m && m.name) || '');
  function leafMat(m, pine) { if (m.userData.leaf) return; m.userData.leaf = 1; m.map = pine ? PINE_T : LEAF_T; m.alphaTest = .5; m.vertexColors = true; hook(m) }
  const TREE = ['CommonTree_1', 'CommonTree_2', 'CommonTree_3', 'CommonTree_4', 'CommonTree_5', 'CommonTree_Autumn_1', 'CommonTree_Autumn_2', 'CommonTree_Autumn_3', 'CommonTree_Autumn_4', 'BirchTree_Autumn_1', 'PineTree_1', 'PineTree_3', 'PineTree_Autumn_2', 'Bush_1', 'Bush_2', 'BushBerries_1'], kindOf = n => /Pine/.test(n) ? 'pine' : /Bush/.test(n) ? 'bush' : 'round', leafGeo = new Map();
  for (const n of TREE) for (const e of ['', '_lo', '_hi']) if (MD[n + e]) { for (const p of mparts(n + e)) if (isLeaf(p.m)) { const g = crownOf(p.g, kindOf(n)); leafGeo.set(p.g, [g, kindOf(n)]); p.g = g } }
  for (const px of INSTS) for (const im of [px.im, px.hi, px.lo]) { const e = im && leafGeo.get(im.geometry); if (!e) continue; im.geometry = e[0]; leafMat(im.material, e[1] === 'pine'); im.customDepthMaterial = e[1] === 'pine' ? PINE_D : LEAF_D }
  const leafy = (root, kind, col) => root && root.traverse(o => { if (!o.isMesh || !isLeaf(o.material) || o.isInstancedMesh) return; if (!o.material.userData.leaf || !crowns.has(o.geometry) || crowns.get(o.geometry) !== o.geometry) { o.geometry = crownOf(o.geometry, kind); leafMat(o.material, kind === 'pine') } if (col) o.material.color.copy(C(col)); o.customDepthMaterial = kind === 'pine' ? PINE_D : LEAF_D });
  for (const t of choppable) if (t.g) leafy(t.g, t.kind === 'pine' ? 'pine' : 'round');
  for (const k of ['berries', 'bogberries']) leafy(protos[k], 'bush', '#7C9A48');
  for (const s of spots) if (/berries/.test(s.kind)) leafy(s.g, 'bush', '#7C9A48');

  // ================= the meadow =================
  const inFarm = (x, z) => x > X0 + 3 && x < X1 - 3 && z > Z0 + 3 && z < Z1 - 3, OLD = new Set(['Grass', 'Grass_2', 'Grass_Short', 'Flowers', 'Plant_1', 'Plant_3', 'vx_Spike', 'vx_Spike2', 'vx_Spike3'].filter(n => MD[n]).flatMap(n => mparts(n).map(p => p.g)));
  for (const px of INSTS) { if (!OLD.has(px.im.geometry)) continue; for (let i = 0; i < px.mats.length / 16; i++) { const o = i * 16; if (inFarm(px.mats[o + 12], px.mats[o + 14])) px.mats.fill(0, o, o + 12) } if (VISK.size) fillInst(px) }
  const mMat = new THREE.MeshStandardMaterial({ map: atlas, alphaTest: .5, roughness: 1, metalness: 0 }), uWinter = { value: 0 };
  mMat.onBeforeCompile = sh => {
    sh.uniforms.uT0 = T0; sh.uniforms.uPB2 = PLU; sh.uniforms.uWi = uWinter;
    sh.vertexShader = 'attribute float cell;attribute vec3 root;uniform float uT0;uniform vec3 uPB2;uniform float uWi;varying vec3 vRoot;varying float vH;\n' + sh.vertexShader.replace('#include <uv_vertex>', `vUv=vec2((uv.x+cell)/${KINDS}.,uv.y);vRoot=root;vH=uv.y;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);').replace('#include <begin_vertex>', 'vec3 transformed=vec3(0.,.25,0.);')
      .replace('#include <project_vertex>', `
 vec3 mc=instanceMatrix[3].xyz;float mw=instanceMatrix[0].x,mh=instanceMatrix[1].y*(cell>3.5?1.-uWi:1.-.45*uWi);
 vec3 rt=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])),up=normalize(vec3(0.,1.,0.)+.35*vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]));
 float gust=sin(uT0*1.1+mc.x*.35+mc.z*.22)*.6+sin(uT0*2.3+mc.x*1.1-mc.z*.7)*.4;vec2 aw=mc.xz-uPB2.xz;float al=length(aw)+.001,push=smoothstep(1.1,.2,al);
 vec3 wp=mc+rt*(uv.x-.5)*mw+up*uv.y*mh*(1.-.55*push);wp.xz+=uv.y*uv.y*(vec2(gust*.11,gust*.04)*mh+aw/al*push*.35);
 vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;`);
    sh.fragmentShader = 'varying vec3 vRoot;varying float vH;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=mix(vRoot*.9,diffuseColor.rgb,smoothstep(.02,.55,vH));');
  };
  {
    const quad = new THREE.PlaneGeometry(1, 1); quad.translate(0, .5, 0); const CHK = 11, chunk = new Map(), c = new THREE.Color(), rc = new THREE.Color();
    const box = HOUSE, clearOf = [[FIRE.x, FIRE.z, 2.1], [BIN.x, BIN.z, 1.3], [BOARD.x, BOARD.z, .9]];
    const add = (x, z, cell, w, h, col) => { const i = Math.floor(x / CHK), j = Math.floor(z / CHK), k = i + ',' + j; if (!chunk.has(k)) chunk.set(k, { x: (i + .5) * CHK, z: (j + .5) * CHK, l: [] }); chunk.get(k).l.push([x, hgt(x, z) - .03, z, cell, w, h, col]) };
    const GOLD = ['#9C8A50', '#AC9856', '#8C7C46'], GRN = ['#66863F', '#769446', '#587A3A', '#86984C'], MOSS = ['#66823A', '#728C40'], pk = a => a[Math.floor(rr() * a.length)], ST = .44;
    for (let gz = Z0 + 4; gz < Z1 - 4; gz += ST) for (let gx = X0 + 4; gx < X1 - 4; gx += ST) {
      const x = gx + RN(0, ST), z = gz + RN(0, ST); if (Math.abs(x - riverX(z)) < RW + .15 || at(bare, x, z) || mtnH(x, z) > .25) continue;
      if (Math.abs(x - box.x) < 3.8 && z > box.z - 2.6 && z < box.z + 3.2) continue; if (x > PX0 - .3 && x < PX0 + COLS + .3 && z > PZ0 - .3 && z < PZ0 + ROWS + .3) continue; if (clearOf.some(q => Math.hypot(x - q[0], z - q[1]) < q[2])) continue;
      const near = at(bare, x + .5, z) || at(bare, x - .5, z) || at(bare, x, z + .5) || at(bare, x, z - .5), tall = n01(x * .13 + 40, z * .13), gold = n01(x * .075 + 80, z * .075 + 5), fl = n01(x * .22 + 15, z * .22 + 70), which = n01(x * .07 + 3, z * .07 + 21), bank = Math.abs(x - riverX(z)) < RW + 2;
      if (tall < .36 && rr() < .45) continue;   // open, mossy ground between the clumps
      const hi = near ? .34 : tall > .60 || bank ? RN(.75, 1.15) : tall > .48 ? RN(.5, .75) : RN(.26, .42);
      if (!near && fl > .56 && rr() < .18 + (fl - .56) * 2.2) { add(x, z, rr() < .15 ? pk([4, 5, 6, 7, 8]) : which < .38 ? 4 : which < .47 ? 7 : which < .55 ? 5 : which < .64 ? 6 : 8, .85, RN(.65, .95), '#FFFFFF') }
      else if (hi > .5 && rr() < .08 + cl01((gold - .35) * 1.3) * .42) add(x, z, 2, RN(.85, 1.15), hi * 1.1, pk(GOLD)); else add(x, z, rr() < .1 ? 3 : rr() < .5 ? 0 : 1, RN(.75, 1.1), hi, pk(hi < .45 ? MOSS : GRN));
    }
    // cottage borders: flowers against the front wall and along the plot fence
    for (let i = 0; i < 46; i++) { const s = rr() < .5 ? -1 : 1, x = HOUSE.x + s * RN(1.1, 3.1), z = HOUSE.z + RN(2.75, 3.15) + .15; add(x, z, pk([4, 5, 6, 7, 8, 1]), .7, RN(.5, .85), '#FFFFFF') }
    let total = 0;
    for (const k of chunk.values()) {
      const N = k.l.length, g = quad.clone(), cell = new Float32Array(N), root = new Float32Array(N * 3), im = new THREE.InstancedMesh(g, mMat, N), m = new THREE.Matrix4();
      k.l.forEach((a, i) => { m.makeScale(a[4], a[5], a[4]).setPosition(a[0], a[1], a[2]); im.setMatrixAt(i, m); im.setColorAt(i, c.copy(C(a[6]))); cell[i] = a[3]; const p = (Math.min(MH - 1, Math.max(0, Math.floor((a[2] - Z0) / CELL))) * MW + Math.min(MW - 1, Math.max(0, Math.floor((a[0] - X0) / CELL)))) * 4; rc.setRGB(map[p] / 255, map[p + 1] / 255, map[p + 2] / 255).convertSRGBToLinear().toArray(root, i * 3) });
      g.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 1)); g.setAttribute('root', new THREE.InstancedBufferAttribute(root, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(k.x, hgt(k.x, k.z), k.z), CHK * .9); im.receiveShadow = true; scene.add(im); total += N;
    }
    window.__diorama = { cards: total, chunks: chunk.size, trails: trails.length, ground: !!ground };
  }
  // the grass a sword can cut keeps its places: a clump of the same cards, straw or green
  {
    const L = []; for (let i = 0; i < 6; i++) L.push([RN(-.28, .28), .44, RN(-.28, .28), 0, 1, 0, .46, .46, 1, 2 / KINDS, 3 / KINDS]);
    const g = cards(L), ms = ['#A08C50', '#6E8A42', '#5E7E3C', '#84964A'].map(h => { const m = new THREE.MeshStandardMaterial({ map: atlas, alphaTest: .5, roughness: 1, vertexColors: true, color: C(h) }); hook(m); return m });
    for (const t of TUFTS) { if (!inFarm(t.x, t.z)) continue; t.g.children.forEach(o => o.visible = false); const e = new THREE.Mesh(g, ms[Math.floor(n01(t.x * .3, t.z * .3 + 9) * 1.4 * 4 + rr()) % 4]); e.receiveShadow = true; t.g.add(e) }
  }

  // ================= the cottage: flat walls with pixel textures, real beams and a tiled roof =================
  const glowMats = [];
  try {
    const inner = HOUSE.g.userData.inner, bb = new THREE.Box3().setFromObject(inner), K = (bb.max.x - bb.min.x) / 6.6, PXU = 22, q = new THREE.Group(), R = mulberry(7), W = 5.8 * K, H = 2.75 * K, D = 4.2 * K, RG = 2.25 * K, Zf = 2.0 * K, fr = Zf - D, zc = Zf - D / 2;
    const tone = (h, f) => { const c = hex(h).map(v => Math.max(0, Math.min(255, v * f)) | 0); return `rgb(${c})` };
    const stone = (g, x0, y0, w, h) => { g.fillStyle = '#4E463F'; g.fillRect(x0, y0, w, h); for (let y = 0, r = 0; y < h; y += 6, r++) for (let x = -(r % 2) * 5; x < w;) { const l = 7 + Math.floor(R() * 6), c = ['#9A8E7C', '#867A6A', '#A89A84', '#776D62'][Math.floor(R() * 4)], a = Math.max(0, x), b = Math.min(w, x + l - 1), hh = Math.min(5, h - y); if (b > a) { g.fillStyle = tone(c, 1); g.fillRect(x0 + a, y0 + y, b - a, hh); g.fillStyle = tone(c, 1.16); g.fillRect(x0 + a, y0 + y, b - a, 1); g.fillStyle = tone(c, .78); g.fillRect(x0 + a, y0 + y + hh - 1, b - a, 1); if (R() < .4) px1(g, x0 + a + 2, y0 + y + 2, tone(c, .8)) } x += l } };
    const wall = (w, h, split, draw) => pixTex(Math.round(w * PXU), Math.round(h * PXU), (g, pw, ph) => { const s = Math.round(ph * split); g.fillStyle = '#DCCBA2'; g.fillRect(0, 0, pw, ph); for (let i = 0; i < pw * ph * .07; i++) { g.fillStyle = tone('#DCCBA2', .88 + R() * .16); g.fillRect(R() * pw | 0, R() * ph | 0, 1 + R() * 3 | 0, 1) } if (s) stone(g, 0, ph - s, pw, s); if (draw) draw(g, pw, ph, s) });
    const std = (map, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map, roughness: 1, metalness: 0 }, o));
    const wood = pixTex(8, 32, (g) => { for (let x = 0; x < 8; x++) for (let y = 0; y < 32; y++) px1(g, x, y, tone('#59402E', .84 + ((x * 3) % 4) * .07 + R() * .12)) }), woodM = std(wood);
    const put = (geo, m, x, y, z, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; q.add(o); return o };
    const bar = (w, h, d, x, y, z, rz = 0, m = woodM) => { const o = put(new THREE.BoxGeometry(w, h, d), m, x, y, z); o.rotation.z = rz; return o };
    const plain = std(wall(D, H, .42)), front = std(wall(W, H, .42));
    put(new THREE.BoxGeometry(W, H, D), [plain, plain, plain, plain, front, front], 0, H / 2, zc);
    // gables
    const gs = new THREE.Shape(); gs.moveTo(-D / 2, 0); gs.lineTo(D / 2, 0); gs.lineTo(0, RG); gs.closePath(); const gg = new THREE.ShapeGeometry(gs), gu = gg.attributes.uv; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) / D + .5, gu.getY(i) / RG); const gm = std(wall(D, RG, 0));
    for (const s of [-1, 1]) { const o = put(gg, gm, s * W / 2, H, zc); o.rotation.y = s * Math.PI / 2; }
    // roof
    const slope = Math.hypot(D / 2, RG), ov = .5 * K, rl = slope + ov, rw = W + .8 * K, tiles = pixTex(Math.round(rw * PXU), Math.round(rl * PXU), (g, w, h) => { for (let y = 0, r = 0; y < h; y += 7, r++) for (let x = -(r % 2) * 4; x < w; x += 8) { const c = ['#A8492F', '#B85A38', '#963F2C', '#C06A42', '#8A3A2C'][Math.floor(R() * 5)]; g.fillStyle = tone(c, 1); g.fillRect(x, y, 8, 7); g.fillStyle = tone(c, 1.2); g.fillRect(x + 1, y + 1, 5, 1); g.fillStyle = tone(c, .82); g.fillRect(x, y + 4, 7, 2); g.fillStyle = tone(c, .5); g.fillRect(x, y + 6, 8, 1); g.fillRect(x + 7, y, 1, 7); if (R() < .04) { g.fillStyle = '#7F8A48'; g.fillRect(x + 1, y + 2, 4, 3) } } }), roofM = std(tiles), ang = Math.atan2(RG, D / 2), th = .16 * K;
    for (const s of [1, -1]) { const o = put(new THREE.BoxGeometry(rw, th, rl), [woodM, woodM, roofM, woodM, woodM, woodM], 0, 0, 0); const mid = rl / 2; o.rotation.x = s * ang; if (s < 0) o.scale.z = 1; o.position.set(0, H + RG - Math.sin(ang) * mid + th * .5, zc + s * Math.cos(ang) * mid); }
    bar(rw, .16 * K, .22 * K, 0, H + RG + .1 * K, zc);
    // timber frame
    const F = Zf + .03 * K, b = .17 * K; for (const x of [-W / 2, W / 2]) for (const z of [Zf, fr]) bar(b * 1.2, H, b * 1.2, x, H / 2, z); for (const y of [H * .42, H - b / 2]) bar(W, b, b * .8, 0, y, F);
    for (const x of [-.8, .8]) bar(b, H * .56, b * .7, x * K, H * .72, F); for (const s of [-1, 1]) { bar(b * .8, H * .62, b * .6, s * W * .435, H * .70, F, s * .42) }
    for (const s of [-1, 1]) { const X = s * (W / 2 + .03 * K), side = (h, l, y, z, rx) => { const o = put(new THREE.BoxGeometry(b * .7, h, l), woodM, X, y, z); o.rotation.x = rx || 0 }; side(b, D, H * .42, zc); side(b, D, H, zc); side(RG * .95, b, H + RG * .47, zc); side(H * .58, b, H * .7, zc); side(b, D * .55, H + RG * .42, zc) }
    // door
    const dT = pixTex(24, 40, (g) => { for (let x = 0; x < 24; x++) for (let y = 0; y < 40; y++) px1(g, x, y, tone('#6E3B2C', (x % 6 === 5 ? .55 : .9) + R() * .16)); for (const y of [7, 29]) { g.fillStyle = '#2B2624'; g.fillRect(0, y, 20, 2) } g.fillStyle = '#D0A85A'; g.fillRect(19, 20, 2, 3) });
    put(new THREE.BoxGeometry(1.0 * K, 1.75 * K, .1 * K), std(dT), 0, .87 * K, Zf + .03 * K); for (const s of [-1, 1]) bar(b, 1.85 * K, b, s * .57 * K, .92 * K, F + .03 * K); bar(1.35 * K, b, b * 1.2, 0, 1.85 * K, F + .04 * K);
    const stp = std(pixTex(40, 12, (g, w, h) => stone(g, 0, 0, w, h))); put(new THREE.BoxGeometry(1.5 * K, .14 * K, .55 * K), stp, 0, .07 * K, Zf + .32 * K);
    // windows: lit panes, green shutters, flower boxes
    const paneT = pixTex(18, 18, (g) => { for (let x = 0; x < 18; x++) for (let y = 0; y < 18; y++) px1(g, x, y, x % 9 === 8 || y % 9 === 8 || !x || !y ? '#3A2A20' : ['#F2B45A', '#F8C878', '#E89E4A'][(Math.floor(x / 9) + Math.floor(y / 9) * 2 + (R() < .15)) % 3]) });
    const shT = pixTex(9, 20, (g) => { for (let x = 0; x < 9; x++) for (let y = 0; y < 20; y++) px1(g, x, y, tone('#4C6E62', (x % 3 === 2 || y === 4 || y === 15 ? .66 : .95) + R() * .12)) });
    const bl = [];
    for (const s of [-1, 1]) { const x = s * 1.75 * K, y = 1.55 * K, pm = std(paneT, { emissive: new THREE.Color(1, 1, 1), emissiveMap: paneT, emissiveIntensity: .3 }); glowMats.push(pm); nosnow(pm);
      put(new THREE.BoxGeometry(.85 * K, .85 * K, .08 * K), pm, x, y, F); bar(1.05 * K, b * .7, b, x, y + .47 * K, F + .02 * K); bar(1.1 * K, b * .7, b * 1.5, x, y - .47 * K, F + .05 * K); for (const t of [-1, 1]) put(new THREE.BoxGeometry(.36 * K, .95 * K, .07 * K), std(shT), x + t * .64 * K, y, F + .06 * K);
      bar(1.0 * K, .2 * K, .26 * K, x, y - .62 * K, F + .16 * K); for (let i = 0; i < 7; i++) { const k = [5, 6, 8][i % 3]; bl.push([x + (i - 3) * .14 * K, y - .33 * K, F + .2 * K, 0, 1, .3, .2 * K, .24 * K, 1, k / KINDS, (k + 1) / KINDS]) } }
    { const m = new THREE.MeshStandardMaterial({ map: atlas, alphaTest: .5, roughness: 1, vertexColors: true }); hook(m); const o = new THREE.Mesh(cards(bl), m); q.add(o) }
    const chT = std(pixTex(18, 44, (g, w, h) => stone(g, 0, 0, w, h))); put(new THREE.BoxGeometry(.72 * K, 2.0 * K, .72 * K), chT, W * .31, H + RG * .95, zc - .35 * K); bar(.9 * K, .14 * K, .9 * K, W * .31, H + RG * .95 + 1.0 * K, zc - .35 * K);
    inner.visible = false; q.position.y = .04; HOUSE.g.add(q); window.__diorama.house = { K: +K.toFixed(2), box: [bb.min.toArray(), bb.max.toArray()].flat().map(v => +v.toFixed(1)) };
  } catch (e) { console.error('diorama cottage failed', e) }

  // ================= people and animals: the same blocky models, with colours that sit in the meadow's light =================
  // whites come down to linen so they stop glaring, purples and blues are muted, other hues ease off a little, and everything leans slightly warm
  {
    const done = new Set();
    for (const n of ['Rogue_slim', 'vMage', 'vKnight', 'vBarbarian', 'Cow', 'Alpaca', 'Donkey', 'Horse']) if (MD[n]) MD[n].scene.traverse(o => {
      if (!o.isSkinnedMesh || o.name !== 'Body' || done.has(o.geometry)) return; done.add(o.geometry); const A = o.geometry.attributes.color, a = A.array;
      for (let i = 0; i < a.length; i += 3) { const l = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11, hi = cl01((l - .3) / .5), f = 1 - .5 * hi, m = a[i + 2] > a[i + 1] * 1.15 && a[i + 2] > a[i] ? .5 : .16; a[i] = (a[i] + (l - a[i]) * m) * f * 1.04; a[i + 1] = (a[i + 1] + (l - a[i + 1]) * m) * f; a[i + 2] = (a[i + 2] + (l - a[i + 2]) * m) * f * .9 }
      A.needsUpdate = true });
  }

  // ================= camera and light =================
  const inside = () => window.__interior && __interior.isIn(player.position.x, player.position.z);
  const off = camOff.clone(), want = new THREE.Vector3(), _fh = window.__fh;
  const fov0 = () => { const a = innerWidth / innerHeight; return a < 1.35 ? Math.min(72, 2 * Math.atan(Math.tan(27 * Math.PI / 180) / a) * 180 / Math.PI) : 40 };   // same rule as resize()
  let zoom = 1;
  window.__fh = (dt, t) => {
    if (_fh) _fh(dt, t); T0.value = t; uWinter.value = cl01(SNV * 1.4); glowMats.forEach(m => m.emissiveIntensity = .22 + .5 * uWin.value);
    const on = running && !CINE.on && !inside() && player.position.x > -1000, z = CFG.camz, tall = innerWidth < innerHeight;
    if (on) { want.set(0, (tall ? 11.6 : 10.3) * z, (tall ? 11.8 : 12.6) * z); off.lerp(want, Math.min(1, dt * 2.5)); camOff.copy(off) } else off.copy(camOff);
    zoom += ((on ? .74 : 1) - zoom) * Math.min(1, dt * 3); const f = fov0() * zoom; if (Math.abs(camera.fov - f) > .02) { camera.fov = f; camera.updateProjectionMatrix() }
  };
});
