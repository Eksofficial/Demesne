// Leafy trees: every tree crown is a cloud of small pixel-textured leaf cards that face the camera and sway, in place of the voxel crown.
// Trunks, tree sizes, leaf colours, chopping and falling are the game's own. The cards follow the old crown's surface, so each tree keeps its shape.
DEMESNE_MODS.push(function leaftrees() {
  const rr = mulberry(4177), RN = (a, b) => a + (b - a) * rr(), cl01 = t => Math.max(0, Math.min(1, t)), T0 = { value: 0 };
  const px1 = (g, x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1) }, grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  const pixTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.encoding = THREE.sRGBEncoding; return t };
  const leafTex = (seed, spiky) => pixTex(32, 32, g => {
    const R = mulberry(seed);
    for (let i = 0; i < 95; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 12.5, x = 16 + Math.cos(a) * d, y = 16 + Math.sin(a) * d * (spiky ? .8 : 1), v = 168 + R() * 50 + (16 - y) * 2.4;
      const sh = spiky ? [[0, 0], [1, 1], [-1, 1], [2, 2], [-2, 2], [0, 1]] : [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [0, 2], [1, -1]]; sh.forEach(([p, q], n) => px1(g, x + p, y + q, grey(Math.min(255, v * (n > 3 ? .8 : 1))))) } });
  const LEAF_T = leafTex(5, false), PINE_T = leafTex(8, true);
  // each card sits at a point of the crown and turns to the camera (and to the sun, for its shadow); LEAFHOLE keeps the see-through hole round the player exact to the pixel
  const cardVS = src => src.replace('#include <common>', '#include <common>\nattribute vec2 off;uniform float uT0;').replace('#include <project_vertex>', `
 vec4 mvPosition=vec4(transformed,1.);mat4 cmm=modelMatrix;
 #ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;cmm=modelMatrix*instanceMatrix;
 #endif
 {vec4 cw=modelMatrix*mvPosition;float cs=length(cmm[1].xyz);mvPosition=modelViewMatrix*mvPosition;float sw=sin(uT0*1.3+cw.x*.6+cw.z*.45)+.5*sin(uT0*2.9+cw.x*1.7);mvPosition.xy+=off*cs+vec2(sw*.022,sw*.008);
 #ifdef LEAFHOLE
 vFW+=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*off.x*cs+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*off.y*cs;
 #endif
 }
 gl_Position=projectionMatrix*mvPosition;`);
  function hook(m) { const prev = m.onBeforeCompile, fade = /uFade/.test(String(prev)); m.onBeforeCompile = sh => { if (prev) prev.call(m, sh); sh.uniforms.uT0 = T0; sh.vertexShader = (fade ? '#define LEAFHOLE\n' : '') + cardVS(sh.vertexShader); sh.fragmentShader = sh.fragmentShader.replace('if(tt<.93&&', 'if(tt<.985&&') }; m.customProgramCacheKey = () => 'leafcard' + (fade ? 1 : 0); m.needsUpdate = true }
  const depthMat = map => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5 }); d.onBeforeCompile = sh => { sh.uniforms.uT0 = T0; sh.vertexShader = cardVS(sh.vertexShader).replace('mvPosition.xy+=off*cs', 'mvPosition.xy+=off*cs*(fract(sin(dot(position,vec3(12.9898,78.233,37.719)))*43758.5453)<.35?1.4:0.)') }; d.customProgramCacheKey = () => 'leafcarddepth'; return d };
  // a third of the cards, drawn larger, cast the shadow: the same shape on the ground for far less drawing
  const LEAF_D = depthMat(LEAF_T), PINE_D = depthMat(PINE_T), LEAF_DI = depthMat(LEAF_T), PINE_DI = depthMat(PINE_T);   // instanced trees need their own: this three.js compiles a custom depth material once, for whichever kind it meets first
  { const old = camFade; camFade = function (m) { old(m); if (m.userData.leaf) hook(m) } }   // trees made later (a wild tree at its first axe swing) get the same leaves
  function cards(list) {   // [x,y,z, nx,ny,nz, half width, half height, shade, u0,u1]
    const p = [], n = [], c = [], u = [], o = [], ix = [];
    list.forEach((a, i) => { for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(a[0], a[1], a[2]); n.push(a[3], a[4], a[5]); c.push(a[8], a[8], a[8]); u.push(sx < 0 ? a[9] : a[10], sy < 0 ? 0 : 1); o.push(sx * a[6], sy * a[7]) } const q = i * 4; ix.push(q, q + 1, q + 2, q, q + 2, q + 3) });
    const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['uv', u, 2], ['off', o, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.setIndex(ix); return g }
  const crowns = new Map();
  function crownOf(src, kind) {   // leaves placed where the old crown had its surface, so every tree keeps its shape and size
    if (crowns.has(src)) return crowns.get(src);
    src.computeBoundingBox(); src.computeBoundingSphere(); const b = src.boundingBox, P = src.attributes.position, sz = b.getSize(new THREE.Vector3()), ce = b.getCenter(new THREE.Vector3()), L = [];
    const N = kind === 'pine' ? 130 : 120, s = kind === 'pine' ? .115 * sz.y : .17 * Math.min(sz.y, sz.x);
    for (let i = 0; i < N; i++) { const v = Math.floor(rr() * P.count), x = P.getX(v), y = P.getY(v), z = P.getZ(v), k = .90, dx = (x - ce.x) / sz.x, dy = (y - ce.y) / sz.y, dz = (z - ce.z) / sz.z, l = Math.hypot(dx, dy + .25, dz) || 1, hs = s * RN(.8, 1.25), fl = rr() < .5;
      L.push([ce.x + (x - ce.x) * k, ce.y + (y - ce.y) * k, ce.z + (z - ce.z) * k, dx / l, (dy + .25) / l, dz / l, hs, hs, (.62 + .62 * cl01(dy + .5) + RN(-.07, .07)) * (kind === 'pine' ? 2.1 : 1.05), fl ? 0 : 1, fl ? 1 : 0]) }
    const g = cards(L); g.boundingBox = b.clone().expandByScalar(s); g.boundingSphere = src.boundingSphere.clone(); g.boundingSphere.radius += s; crowns.set(src, g); crowns.set(g, g); return g }
  const isLeaf = m => /Green|Orange|Yellow|Pine|Leaves/.test((m && m.name) || '');
  function leafMat(m, pine) { if (m.userData.leaf) return; m.userData.leaf = 1; m.map = pine ? PINE_T : LEAF_T; m.alphaTest = .5; m.vertexColors = true; m.shadowSide = THREE.DoubleSide; hook(m) }   // the cards have no back faces, which is all a shadow map draws by default
  const TREE = ['CommonTree_1', 'CommonTree_2', 'CommonTree_3', 'CommonTree_4', 'CommonTree_5', 'CommonTree_Autumn_1', 'CommonTree_Autumn_2', 'CommonTree_Autumn_3', 'CommonTree_Autumn_4', 'BirchTree_Autumn_1', 'PineTree_1', 'PineTree_3', 'PineTree_Autumn_2'], kindOf = n => /Pine/.test(n) ? 'pine' : 'round', leafGeo = new Map();
  for (const n of TREE) for (const e of ['', '_lo', '_hi']) if (MD[n + e]) { for (const p of mparts(n + e)) if (isLeaf(p.m)) { const g = crownOf(p.g, kindOf(n)); leafGeo.set(p.g, [g, kindOf(n)]); p.g = g } }
  for (const px of INSTS) for (const im of [px.im, px.hi, px.lo]) { const e = im && leafGeo.get(im.geometry); if (!e) continue; im.geometry = e[0]; leafMat(im.material, e[1] === 'pine'); im.customDepthMaterial = e[1] === 'pine' ? PINE_DI : LEAF_DI }
  const leafy = (root, kind) => root && root.traverse(o => { if (!o.isMesh || !isLeaf(o.material) || o.isInstancedMesh) return; if (!o.material.userData.leaf || !crowns.has(o.geometry) || crowns.get(o.geometry) !== o.geometry) { o.geometry = crownOf(o.geometry, kind); leafMat(o.material, kind === 'pine') } o.customDepthMaterial = kind === 'pine' ? PINE_D : LEAF_D });
  // the valleys' palettes were mixed for the old leaves: silver-green willows, and frost pines that keep their blue instead of burning out to white
  const WILLOW = ['#87947A', '#7B8A70', '#929C82', '#727F6C'], tint = t => { const pal = t.kind === 'willow' && WILLOW; if (pal) t.leaf = pal; t.g.traverse(o => { if (!o.isMesh || !o.material.userData.leaf) return; if (pal) o.material.color.copy(C(pal[Math.floor(rr() * 4)])); else if (t.kind === 'frostpine') frost(o.material.color) }) };
  const frost = c => { c.r *= .52; c.g *= .58; c.b *= .62; return c }, dress = t => { leafy(t.g, /pine/.test(t.kind) ? 'pine' : 'round'); tint(t) }, fc = new THREE.Color();
  for (const t of choppable) if (t.g) dress(t);
  for (const px of INSTS) if (crowns.get(px.im.geometry) === px.im.geometry) { let hit = false; for (let i = 0; i < px.cols.length / 3; i++) if (bioAt(px.mats[i * 16 + 12], px.mats[i * 16 + 14]) === 'frost') { frost(fc.fromArray(px.cols, i * 3)).toArray(px.cols, i * 3); hit = true } if (hit) fillInst(px) }
  { const old = realize; realize = function (t) { const had = t.g; old(t); if (!had && t.g) leafy(t.g, /pine/.test(t.kind) ? 'pine' : 'round') } }   // a wild tree at its first swing keeps its leaf shadow

  const _fh = window.__fh; window.__fh = (dt, t) => { if (_fh) _fh(dt, t); T0.value = t };
  window.__leaftrees = { crowns: leafGeo.size, near: choppable.filter(t => t.g).length };
});
