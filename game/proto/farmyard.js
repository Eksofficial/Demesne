'use strict';
// Voxel farmyard prototype: terrain + river + lighting + depth fog + pixel post. Models come from models_*.js.
const qs = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
const has = n => typeof MODELS[n] === 'function';
const mk = n => { try { const r = MODELS[n](); return r.group ? r : { group: r, update: r.update }; } catch (e) { console.error('model ' + n, e); return null; } };
const hexLin = c => new THREE.Color(c).convertSRGBToLinear();

// ================= TERRAIN =================
const N = 320, TH = 44, C0 = 160, GL = 10, WL = 7.6;
const T = new Vox(N, TH, N), hm = new Int16Array(N * N), kind = new Uint8Array(N * N); // kind: 0 grass 1 dirt 2 field 3 water/bank 4 built
const riverLX = lz => 88 + 16 * Math.sin(lz / 46) + 7 * Math.sin(lz / 17 + 1);
const halfW = lz => 7.5 + 2 * Math.sin(lz / 25 + 2);
const ix = (x, z) => x + N * z;
const GRASS = [0x7F9E3C, 0x89A847, 0x76963A, 0x94B04E, 0x6E8C37];
const LEAF = [0xDA7A2D, 0xC9542B, 0xE7A63F, 0xB98A31, 0xA8452A];
const DIRT = [0x9A7248, 0x8D6640, 0xA77E52, 0x84603C];
const SOIL = [0x6E4D33, 0x644530, 0x775539];
const STONE = [0xB8AA8C, 0xA69A7B, 0xC4B796, 0x998D72, 0x8F8B7C];
const DEEP = [0x6A6A62, 0x5E5E58, 0x74726A];

function terrainBuild() {
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const lx = x - C0, lz = z - C0, r = Math.hypot(lx * .78, lz * .95);
    const hill = (fbm(x / 38, z / 38, 3) - .35) * 9 + (fbm(x / 11, z / 11, 5) - .5) * 2.5;
    const flat = 1 - sm(105, 150, r);
    let h = GL + hill * (1 - flat);
    h += sm(105, 190, r) * (16 + 12 * fbm(x / 50, z / 50, 9));
    h += sm(-75, -150, lz) * 10;
    const rl = riverLX(lz), w = halfW(lz), d = Math.abs(lx - rl);
    let bank = 99;
    if (d < w + 7) { const t = sm(w - .5, w + 3.5, d); const bed = 3 + Math.round(vnoise(x / 6, z / 6) * 1.5); h = bed + (h - bed) * t; bank = d / w; }
    h = Math.max(2, Math.min(TH - 12, Math.round(h)));
    hm[ix(x, z)] = h;
    const rr = Math.hypot(lx, lz);
    if (bank < 1.6) kind[ix(x, z)] = 3;
    // colours
    for (let y = 0; y < h; y++) {
      let c;
      if (y === h - 1) {
        if (bank < 1) { // riverbed / shore: sand at the edge, deep teal in the middle
          c = mixc(0x2E5C69, 0xC9B98C, sm(.45, 1, bank)); if (hash3(x, 0, z) < .12) c = mixc(c, 0x9A8E72, .6);
        } else if (bank < 1.6 && h < GL + 1) c = STONE[Math.floor(hash3(x >> 1, 0, z >> 1) * 5)];
        else {
          c = GRASS[Math.floor(hash3(x, 1, z) * 5)];
          const dry = fbm(x / 12, z / 12, 20); if (dry > .58) c = mixc(c, 0xBCA040, sm(.58, .75, dry) * .85);
          if (rr > 105) c = mixc(c, hash3(x, 2, z) < .5 ? 0x4F6B34 : 0x6B4F2E, sm(105, 160, rr) * .7);
          const lf = fbm(x / 7, z / 7, 30); if (lf > .6 && hash3(x, 3, z) < .75) c = LEAF[Math.floor(hash3(x, 4, z) * 5)];
        }
      } else if (bank < 2.4 && h <= GL + 3) c = STONE[Math.floor(hash3(x >> 1, y >> 1, z >> 1) * 5)];
      else if (y >= h - 3) c = SOIL[Math.floor(hash3(x, y, z) * 3)];
      else c = DEEP[Math.floor(hash3(x, y, z) * 3)];
      T.a[T.idx(x, y, z)] = c;
    }
  }
}
const setTop = (x, z, c, k) => { if (x < 0 || z < 0 || x >= N || z >= N) return; const h = hm[ix(x, z)]; T.a[T.idx(x, h - 1, z)] = c; if (k !== undefined) kind[ix(x, z)] = k; };
const segDist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
const L = (lx, lz) => [lx + C0, lz + C0]; // local -> terrain coords

// layout (local coords: x right, z toward camera)
const POS = {
  cottage: [-36, -50], fire: [8, -6], well: [52, -14], field: [-92, 8, -26, 54], bridge: null,
  path: [[-35, -22], [-22, -8], [-4, 6], [18, 14], [48, 12], [72, 18], [104, 18]],
};
function stamps() {
  const R = mulberry(77);
  // yard + path (dirt)
  const yards = [[POS.fire[0], POS.fire[1], 30, 24], [POS.well[0], POS.well[1], 19, 16], [-38, -16, 42, 9]];
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const lx = x - C0, lz = z - C0; let inY = false;
    for (const y of yards) { const e = ((lx - y[0]) / y[2]) ** 2 + ((lz - y[1]) / y[3]) ** 2; if (e < 1 + (vnoise(x / 4, z / 4, 40) - .5) * .8) { inY = true; break; } }
    let dp = 99; const p = POS.path; for (let i = 0; i < p.length - 1; i++) dp = Math.min(dp, segDist(lx, lz, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
    const onPath = dp < 3 + vnoise(x / 3, z / 3, 41) * 1.8;
    if ((inY || onPath) && kind[ix(x, z)] !== 3 && hm[ix(x, z)] >= GL - 1) {
      let c = DIRT[Math.floor(hash3(x, 9, z) * 4)]; if (hash3(x, 10, z) < .06) c = 0xC9BBA0;
      if (!inY && dp > 2.4) c = mixc(c, 0x6F8E3A, .45); // frayed grassy edge
      setTop(x, z, c, 1);
    }
  }
  // tilled field
  const [fx0, fz0, fx1, fz1] = POS.field;
  for (let lz = fz0; lz < fz1; lz++) for (let lx = fx0; lx < fx1; lx++) {
    const [x, z] = L(lx, lz), row = (lz - fz0) % 4, h = hm[ix(x, z)];
    kind[ix(x, z)] = 2;
    if (row < 2) { T.set(x, h, z, [0x5A3C28, 0x634330, 0x52361F][Math.floor(hash3(x, 5, z) * 3)]); hm[ix(x, z)] = h + 1; }
    else setTop(x, z, [0x43301F, 0x3B2A1B, 0x4A3623][Math.floor(hash3(x, 6, z) * 3)], 2);
  }
  // crops on the ridges
  const nat = k => typeof window[k] === 'function' ? window[k] : null;
  const sC = nat('stampCabbage'), sP = nat('stampPumpkin'), sT = nat('stampTurnip');
  for (let k = 0, lz = fz0 + 1; lz < fz1 - 2; lz += 4, k++) for (let lx = fx0 + 4; lx < fx1 - 3; lx += 8) {
    const [x, z] = L(lx, lz), y = hm[ix(x, z)], t = (lx - fx0) / (fx1 - fx0);
    const stage = hash3(lx, lz, 3) < .08 ? -1 : (t < .5 ? 2 : (hash3(lx, lz, 4) < .5 ? 1 : 0));
    if (stage < 0) continue;
    const f = k % 3 === 1 ? sP : (k % 3 === 2 ? sT : sC);
    if (f) f(T, x, y, z, stage, lx * 31 + lz); else T.box(x - 1, y, z - 1, x + 2, y + (stage + 1), z + 2, 0x5E9640);
  }
  // fence round the field
  const fence = (ax, az, bx, bz, gap) => {
    const len = Math.max(Math.abs(bx - ax), Math.abs(bz - az)), dx = Math.sign(bx - ax), dz = Math.sign(bz - az);
    for (let i = 0; i <= len; i++) {
      const lx = ax + dx * i, lz = az + dz * i; if (gap && lx === gap[0] && lz >= gap[1] && lz <= gap[2]) continue;
      if (gap && lx === gap[0] && lz > gap[1] - 12 && lz < gap[2] + 12 && false) continue;
      const [x, z] = L(lx, lz), y = hm[ix(x, z)]; kind[ix(x, z)] = 4;
      const wob = Math.round((vnoise(i / 5, lx + lz, 50) - .5) * 1.4);
      const wood = () => [0x8A6B4A, 0x7B5E40, 0x967852, 0x6E5338][Math.floor(R() * 4)];
      if (i % 11 === 0) { for (let yy = 0; yy < 9; yy++) { T.set(x, y + yy, z, wood()); T.set(x + 1, y + yy, z, wood()); T.set(x, y + yy, z + 1, wood()); T.set(x + 1, y + yy, z + 1, wood()); } }
      T.set(x, y + 3 + wob, z, wood()); T.set(x, y + 4 + wob, z, wood()); T.set(x, y + 6 + wob, z, wood()); T.set(x, y + 7 + wob, z, wood());
    }
  };
  const gx = fx1 + 2;
  fence(fx0 - 3, fz0 - 3, gx, fz0 - 3); fence(fx0 - 3, fz1 + 2, gx, fz1 + 2); fence(fx0 - 3, fz0 - 3, fx0 - 3, fz1 + 2);
  fence(gx, fz0 - 3, gx, fz1 + 2, [gx, 22, 38]);
  // decor on untouched grass
  const sF = nat('stampFlower'), sM = nat('stampMushroom'), sR = nat('stampRock'), sTu = nat('stampTuft'), sL = nat('stampLeafPile'), sB = nat('stampBramble');
  for (let z = 4; z < N - 4; z++) for (let x = 4; x < N - 4; x++) {
    if (kind[ix(x, z)] !== 0) continue; const y = hm[ix(x, z)], rr = Math.hypot(x - C0, z - C0), q = hash3(x, 77, z);
    if (rr > 150) continue;
    if (q < .16) { if (sTu) sTu(T, x, y, z, x * 7 + z); else T.set(x, y, z, mixc(GRASS[0], 0xB5B04A, R())); }
    else if (q < .1665 && sF) sF(T, x, y, z, x + z * 9);
    else if (q < .1685 && sM && rr > 50) sM(T, x, y, z, x * 3 + z);
    else if (q < .1705 && sR) sR(T, x, y, z, 2 + Math.floor(R() * 3), x + z);
    else if (q < .1725 && sL && rr > 25) sL(T, x, y, z, x * 5 + z);
    else if (q < .1731 && sB && rr > 50) sB(T, x, y, z, x + z * 2);
  }
}

function terrainMesh() {
  const grp = new THREE.Group(), CS = 64;
  for (let cz = 0; cz < N; cz += CS) for (let cx = 0; cx < N; cx += CS) {
    const g = meshVox(T, { ox: C0, oy: 0, oz: C0, x0: cx, x1: cx + CS, z0: cz, z1: cz + CS, jit: .085 });
    if (!g.lit) continue;
    const m = new THREE.Mesh(g.lit, matLit); m.receiveShadow = true; m.castShadow = Math.hypot(cx + 32 - C0, cz + 32 - C0) < 100; m.scale.setScalar(VS); grp.add(m);
  }
  return grp;
}

// ================= RENDERER / SCENE =================
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, .5, 90);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true; sun.shadow.mapSize.set(+(qs.get('sh') || 2048), +(qs.get('sh') || 2048));
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
scene.add(hemi, sun, sun.target);
const fireLight = new THREE.PointLight(0xff8a3a, 1, 8, 2); scene.add(fireLight);

const rtA = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
rtA.texture.encoding = THREE.sRGBEncoding; rtA.depthTexture = new THREE.DepthTexture(); rtA.depthTexture.type = THREE.UnsignedIntType;
const rtB = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
const U = {
  tC: { value: rtA.texture }, tD: { value: rtA.depthTexture }, res: { value: new THREE.Vector2(4, 4) }, near: { value: .5 }, far: { value: 90 },
  pmi: { value: new THREE.Matrix4() }, cmw: { value: new THREE.Matrix4() }, camPos: { value: new THREE.Vector3() }, sunDir: { value: new THREE.Vector3() },
  fogTop: { value: new THREE.Color() }, fogBot: { value: new THREE.Color() }, glowC: { value: new THREE.Color() }, dens: { value: .04 }, mist: { value: 2 }, glow: { value: .6 },
  outline: { value: .35 }, dith: { value: 1 }, time: { value: 0 }, night: { value: 0 },
};
const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const post = new THREE.ShaderMaterial({
  toneMapped: false, depthTest: false, depthWrite: false, uniforms: U, vertexShader: VERT,
  fragmentShader: `#include <packing>
uniform sampler2D tC;uniform sampler2D tD;uniform vec2 res;uniform float near;uniform float far;uniform mat4 pmi;uniform mat4 cmw;uniform vec3 camPos;uniform vec3 sunDir;
uniform vec3 fogTop;uniform vec3 fogBot;uniform vec3 glowC;uniform float dens;uniform float mist;uniform float glow;uniform float outline;uniform float dith;uniform float time;uniform float night;
varying vec2 vUv;
float vz(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tD,uv).x,near,far);}
float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
float bayer(vec2 p){vec2 q=mod(floor(p),4.);return (q.x==0.?(q.y==0.?0.:q.y==1.?12.:q.y==2.?3.:15.):q.x==1.?(q.y==0.?8.:q.y==1.?4.:q.y==2.?11.:7.):q.x==2.?(q.y==0.?2.:q.y==1.?14.:q.y==2.?1.:13.):(q.y==0.?10.:q.y==1.?6.:q.y==2.?9.:5.))/16.-.5;}
void main(){
 vec2 px=1./res; vec3 c=texture2D(tC,vUv).rgb; float d=texture2D(tD,vUv).x;
 vec4 ndc=vec4(vUv*2.-1.,d*2.-1.,1.); vec4 vp=pmi*ndc; vp/=vp.w; vec4 wp=cmw*vp; float dist=length(vp.xyz);
 vec3 dir=normalize(wp.xyz-camPos);
 // silhouette outline: darken where a nearer surface sits next to us
 float z=vz(vUv); float zn=min(min(vz(vUv+vec2(0.,px.y)),vz(vUv-vec2(0.,px.y))),min(vz(vUv+vec2(px.x,0.)),vz(vUv-vec2(px.x,0.))));
 float e=smoothstep(.04,.14,(z-zn)/max(z,1.)); if(d<.9999) c=mix(c,c*vec3(.48,.40,.5),e*outline);
 // grade
 float l=lu(c); c=mix(vec3(l),c,1.14); c*=mix(vec3(1.),vec3(1.05,.99,.92),clamp(l,0.,1.));
 // height-pooled mist + distance haze
 float hf=exp(-max(wp.y-.7,0.)*.8);
 float f=1.-exp(-dist*dens*(.35+mist*hf)); if(d>=.9999) f=1.;
 vec3 fc=mix(fogBot,fogTop,clamp(dir.y*1.8+.25,0.,1.));
 float sg=max(dot(dir,sunDir),0.); fc+=glowC*(pow(sg,10.)*.55+pow(sg,64.)*.6)*glow;
 c=mix(c,fc,f);
 c+=glowC*pow(sg,6.)*glow*.12*f;
 if(dith>.5){ const float LV=22.; c=floor(clamp(c,0.,1.)*LV+.5+bayer(vUv*res)*.8)/LV; }
 gl_FragColor=vec4(c,1.);
}`
});
const U2 = { tP: { value: rtB.texture }, lres: { value: new THREE.Vector2(4, 4) }, tilt: { value: .3 }, bloom: { value: .55 }, vig: { value: .32 }, time: { value: 0 }, grain: { value: .03 }, snap: { value: 1 } };
const fin = new THREE.ShaderMaterial({
  toneMapped: false, depthTest: false, depthWrite: false, uniforms: U2, vertexShader: VERT,
  fragmentShader: `uniform sampler2D tP;uniform vec2 lres;uniform float tilt;uniform float bloom;uniform float vig;uniform float time;uniform float grain;uniform float snap;varying vec2 vUv;
vec3 tx(vec2 u){return texture2D(tP,u).rgb;}
vec3 smp(vec2 u){return snap>.5?tx((floor(u*lres)+.5)/lres):tx(u);}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 float f=smoothstep(.10,.5,abs(vUv.y-.5)*1.7)*tilt; vec3 c=smp(vUv);
 vec3 b=vec3(0.);
 for(int i=0;i<8;i++){float a=float(i)*.785398+.39;vec2 o=vec2(cos(a),sin(a));b+=tx(vUv+o*(1.2+5.*f)/lres)*.125;}
 c=mix(c,b,clamp(f*1.1,0.,1.));
 vec3 g=vec3(0.);
 for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 o=vec2(cos(a),sin(a));g+=max(tx(vUv+o*5./lres)-.80,0.)*.125+max(tx(vUv+o*11./lres)-.84,0.)*.125;}
 c+=g*bloom*vec3(1.1,.92,.75);
 vec2 d=vUv-.5; c*=1.-vig*smoothstep(.15,.62,dot(d,d)*1.9);
 c*=1.+(h1(vUv*lres+time)-.5)*grain;
 gl_FragColor=vec4(c,1.);
}`
});
const qscene = new THREE.Scene(), qcam = new THREE.Camera();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false; qscene.add(quad);
const fscene = new THREE.Scene(); { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fin); q.frustumCulled = false; fscene.add(q); }
let PIX = +(qs.get('px') || 3);
function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  const W = Math.max(8, Math.ceil(w / PIX)), H = Math.max(8, Math.ceil(h / PIX));
  rtA.setSize(W, H); rtB.setSize(W, H); U.res.value.set(W, H); U2.lres.value.set(W, H);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ================= WATER =================
const water = new THREE.Mesh(new THREE.PlaneGeometry(N * VS, N * VS), new THREE.ShaderMaterial({
  transparent: true, depthWrite: true, uniforms: { t: uTime, sunC: { value: new THREE.Color(1, .8, .6) }, deep: { value: new THREE.Color() }, shallow: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float t;uniform vec3 sunC;uniform vec3 deep;uniform vec3 shallow;varying vec3 vP;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
 vec2 g=floor(vP.xz/.1); vec2 q=vec2(g.x*.35,g.y*.12-t*.7);
 float w=n(q*1.3)*.6+n(q*3.1+3.)*.4; float streak=smoothstep(.55,.8,w);
 float sp=step(.965,h(g+floor(t*2.+h(g)*5.)));
 vec3 c=mix(deep,shallow,.35+w*.5); c=mix(c,sunC,streak*.28); c+=sunC*sp*.8;
 gl_FragColor=vec4(c,.74);
}`
}));
water.rotation.x = -Math.PI / 2; water.position.y = WL * VS; water.renderOrder = 2;

// ================= PARTICLES =================
const cubeGeo = new THREE.BoxGeometry(1, 1, 1), _o = new THREE.Object3D(), _c = new THREE.Color();
class Parts {
  constructor(n, mat, spawn, step) {
    this.n = n; this.spawn = spawn; this.step = step; this.m = new THREE.InstancedMesh(cubeGeo, mat, n); this.m.frustumCulled = false;
    this.p = []; for (let i = 0; i < n; i++) { this.p.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, age: 1, life: 1, s: 0, c: 0xffffff, ph: Math.random() * 6.28, on: 0 }); this.m.setColorAt(i, _c.set(0xffffff)); }
    scene.add(this.m);
  }
  update(dt, t) {
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (!p.on || p.age >= p.life) { if (this.spawn(p, t, true)) { p.on = 1; p.age = 0; } else { p.on = 0; _o.position.set(0, -99, 0); _o.scale.setScalar(0); _o.updateMatrix(); this.m.setMatrixAt(i, _o.matrix); continue; } }
      p.age += dt; const a = p.age / p.life; this.step(p, dt, a, t);
      _o.position.set(p.x, p.y, p.z); _o.rotation.set(p.rx || 0, p.ry || 0, 0); _o.scale.set(p.s, p.s * (p.flat || 1), p.s * (p.flat2 || 1)); _o.updateMatrix(); this.m.setMatrixAt(i, _o.matrix);
      this.m.setColorAt(i, _c.set(p.c).convertSRGBToLinear());
    }
    this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true;
  }
}
const basic = new THREE.MeshBasicMaterial({ color: 0xffffff });
const lerpHex = (a, b, t) => mixc(a, b, clamp(t, 0, 1));
const GY = GL * VS; // ground world y

// ================= TIME OF DAY =================
const TOD = [
  { name: 'Misty morning', sunC: 0xFFE6C4, sunI: 1.5, az: 55, el: 22, hemiS: 0xCFC4E6, hemiG: 0x8A7A5C, hemiI: 1.15, fogTop: 0xC9B8E0, fogBot: 0xF3DFD0, glowC: 0xFFD9A8, dens: .030, mist: 1.5, glow: .55, win: .25, fire: .6, night: 0, exp: 1.05 },
  { name: 'Golden hour', sunC: 0xFFC27A, sunI: 2.4, az: 62, el: 15, hemiS: 0xD9B8D8, hemiG: 0x866A48, hemiI: 1.0, fogTop: 0xB9A2D2, fogBot: 0xF7C79A, glowC: 0xFFB070, dens: .024, mist: 1.2, glow: .8, win: .6, fire: .9, night: 0, exp: 1.0 },
  { name: 'Dusk', sunC: 0xFF8E5C, sunI: 1.9, az: 70, el: 9, hemiS: 0x9A8BD0, hemiG: 0x6A4E56, hemiI: 1.25, fogTop: 0x5A4E94, fogBot: 0xE08C80, glowC: 0xFF7A50, dens: .028, mist: 1.3, glow: .9, win: 1.5, fire: 1.4, night: .55, exp: 1.0 },
  { name: 'Night', sunC: 0x7F9BE0, sunI: .7, az: -40, el: 38, hemiS: 0x5E72B8, hemiG: 0x303456, hemiI: 1.2, fogTop: 0x141A3A, fogBot: 0x2E3660, glowC: 0x6A80C8, dens: .03, mist: 1.2, glow: .35, win: 2.0, fire: 1.7, night: 1, exp: 1.18 },
];
const cur = { sunI: 0, az: 0, el: 0, hemiI: 0, dens: 0, mist: 0, glow: 0, win: 0, fire: 0, night: 0, exp: 1, sunC: new THREE.Color(), hemiS: new THREE.Color(), hemiG: new THREE.Color(), fogTop: new THREE.Color(), fogBot: new THREE.Color(), glowC: new THREE.Color() };
let todIdx = +(qs.get('t') || 2) - 1, todName = '';
function applyTod(k) {
  const P = TOD[k]; todName = P.name;
  for (const key of ['sunI', 'az', 'el', 'hemiI', 'dens', 'mist', 'glow', 'win', 'fire', 'night', 'exp']) cur['_' + key] = P[key];
  for (const key of ['sunC', 'hemiS', 'hemiG', 'fogTop', 'fogBot', 'glowC']) cur['_' + key] = hexLin(P[key]);
  $('hud').innerHTML = `<b>${todName}</b> &nbsp;·&nbsp; <b>1–4</b> time of day &nbsp;<b>P</b> pixel size (${PIX}) &nbsp;<b>D</b> dither &nbsp;<b>drag</b> orbit &nbsp;<b>wheel</b> zoom`;
}
function stepTod(dt, snap) {
  const k = snap ? 1 : 1 - Math.exp(-dt * 2.2);
  for (const key of ['sunI', 'az', 'el', 'hemiI', 'dens', 'mist', 'glow', 'win', 'fire', 'night', 'exp']) cur[key] += (cur['_' + key] - cur[key]) * k;
  for (const key of ['sunC', 'hemiS', 'hemiG', 'fogTop', 'fogBot', 'glowC']) cur[key].lerp(cur['_' + key], k);
  const az = cur.az * Math.PI / 180, el = cur.el * Math.PI / 180;
  const d = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  sun.position.copy(d).multiplyScalar(40).add(new THREE.Vector3(0, 1, 0)); sun.target.position.set(0, 1, 0); sun.target.updateMatrixWorld();
  sun.color.copy(cur.sunC); sun.intensity = cur.sunI; hemi.color.copy(cur.hemiS); hemi.groundColor.copy(cur.hemiG); hemi.intensity = cur.hemiI;
  renderer.toneMappingExposure = cur.exp; uWin.value = .3 + cur.win * .9;
  U.fogTop.value.copy(cur.fogTop).convertLinearToSRGB(); U.fogBot.value.copy(cur.fogBot).convertLinearToSRGB(); U.glowC.value.copy(cur.glowC).convertLinearToSRGB();
  U.dens.value = cur.dens; U.mist.value = cur.mist; U.glow.value = cur.glow; U.night.value = cur.night; U.sunDir.value.copy(d);
  water.material.uniforms.deep.value.copy(hexLin(0x2F6272)).lerp(cur.fogTop, .15).multiplyScalar(.55 + .5 * Math.max(.2, 1 - cur.night));
  water.material.uniforms.shallow.value.copy(hexLin(0x6AA0AE)).lerp(cur.fogBot, .25).multiplyScalar(.5 + .6 * Math.max(.15, 1 - cur.night));
  water.material.uniforms.sunC.value.copy(cur.sunC).multiplyScalar(1.4);
}

// ================= ASSEMBLE =================
const toWorld = (lx, lz) => [lx * VS, GY, lz * VS];
const things = [];          // objects with update(t,dt)
let FIRE = null, CHIM = null, POT = null;
function put(name, lx, lz, rot, opts) {
  if (!has(name)) return null; const o = mk(name); if (!o) return null; const g = o.group;
  const [x, y, z] = toWorld(lx, lz); g.position.set(x, y + ((opts && opts.dy) || 0) * VS, z); g.rotation.y = rot || 0;
  if (opts && opts.scale) g.scale.multiplyScalar(opts.scale);
  scene.add(g); if (o.update) things.push(o); return o;
}
const vox2w = (g, v) => v ? [g.position.x + v[0] * VS * g.scale.x / VS * 1, g.position.y + v[1] * VS, g.position.z + v[2] * VS] : null;

function build() {
  const R = mulberry(2024);
  terrainBuild(); stamps(); scene.add(terrainMesh()); scene.add(water);
  // hero buildings and props
  const cot = put('cottage', POS.cottage[0], POS.cottage[1], 0);
  if (cot) { const u = cot.group.userData; if (u.chimney) CHIM = [cot.group.position.x + u.chimney[0] * VS, cot.group.position.y + u.chimney[1] * VS, cot.group.position.z + u.chimney[2] * VS]; }
  const fp = put('firepit', POS.fire[0], POS.fire[1], 0);
  if (fp) { const u = fp.group.userData; if (u.fire) FIRE = [fp.group.position.x + u.fire[0] * VS, fp.group.position.y + u.fire[1] * VS, fp.group.position.z + u.fire[2] * VS]; if (u.pot) POT = [fp.group.position.x + u.pot[0] * VS, fp.group.position.y + u.pot[1] * VS, fp.group.position.z + u.pot[2] * VS]; }
  if (!FIRE) FIRE = [POS.fire[0] * VS, GY + .25, POS.fire[1] * VS];
  if (fp) FIRE[1] = fp.group.position.y + .32; // below the pot so flames lick up round its sides
  if (!CHIM) CHIM = [(POS.cottage[0] + 30) * VS, GY + 5.8, POS.cottage[1] * VS];
  put('well', POS.well[0], POS.well[1], .3);
  put('cart', 34, -52, -.35); put('haybale', 56, -46, .2); put('haybale', 60, -34, -.4); put('barrel', 16, -28, 0); put('barrel', 21, -32, 0); put('crate', 12, -33, .3);
  put('woodpile', -96, -34, Math.PI / 2); put('stump_axe', -88, -20, .5); put('bench', -35, -20, 0); put('lamppost', 30, 6, 0); put('signpost', 98, -14, -.9);
  put('scarecrow', -58, 30, .2);
  // log seats round the fire
  [[-16, 4, Math.PI / 2], [18, 3, -Math.PI / 2], [0, -17, 0]].forEach(a => put('bench', POS.fire[0] + a[0], POS.fire[1] + a[1], a[2]));
  // bridge over the river
  { const lz = 18, rl = riverLX(lz); put('bridge_broken', Math.round(rl), lz, 0, { dy: 1 }); }
  // trees: hand-placed hero trees, then a forest ring
  const oakN = Object.keys(MODELS).filter(k => /^oak\d/.test(k)), pineN = Object.keys(MODELS).filter(k => /^pine\d/.test(k)), bushN = Object.keys(MODELS).filter(k => /^bush\d/.test(k)), birchN = Object.keys(MODELS).filter(k => /^birch\d/.test(k)), rockN = Object.keys(MODELS).filter(k => /^rock\d/.test(k));
  const tree = (name, lx, lz, sc) => { const x = Math.round(lx + C0), z = Math.round(lz + C0); if (x < 0 || z < 0 || x >= N || z >= N) return; const h = hm[ix(x, z)]; const o = put(name, lx, lz, R() * 6.28, { scale: sc || 1, dy: h - GL }); return o; };
  if (oakN.length) { tree(oakN[0], -118, -52, 1.15); tree(oakN[1 % oakN.length], 14, -92, 1.1); tree(oakN[2 % oakN.length], -112, 24, 1.0); tree(oakN[3 % oakN.length], 70, -78, 1.0); }
  const taken = [];
  for (let i = 0; i < 700 && taken.length < 130; i++) {
    const lx = (R() - .5) * 300, lz = (R() - .5) * 300, rr = Math.hypot(lx * .78, lz * .95);
    if (rr < 112 || lz > 40 || (lx > 60 && lz > 6)) continue; const x = Math.round(lx + C0), z = Math.round(lz + C0); if (x < 3 || z < 3 || x > N - 4 || z > N - 4) continue;
    if (kind[ix(x, z)] === 3) continue; const d = Math.abs(lx - riverLX(lz)); if (d < halfW(lz) + 6) continue;
    if (taken.some(t => Math.hypot(t[0] - lx, t[1] - lz) < 14)) continue; taken.push([lx, lz]);
    const q = R(); let n;
    if (q < .42 && pineN.length) n = pineN[Math.floor(R() * pineN.length)]; else if (q < .8 && oakN.length) n = oakN[Math.floor(R() * oakN.length)]; else if (q < .9 && birchN.length) n = birchN[Math.floor(R() * birchN.length)]; else if (bushN.length) n = bushN[Math.floor(R() * bushN.length)]; else continue;
    tree(n, lx, lz, .85 + R() * .35);
  }
  // closer tree line framing the clearing
  for (let i = 0; i < 40; i++) { const a = R() * 6.28, rd = 106 + R() * 14, lx = Math.cos(a) * rd / .78, lz = Math.sin(a) * rd / .95; if (lz > 34) continue; if (Math.abs(lx - riverLX(lz)) < halfW(lz) + 8) continue; const q = R(); const n = q < .4 && pineN.length ? pineN[Math.floor(R() * pineN.length)] : (oakN.length ? oakN[Math.floor(R() * oakN.length)] : null); if (n) tree(n, lx, lz, .9 + R() * .3); }
  if (bushN.length) for (let i = 0; i < 34; i++) { const lx = (R() - .5) * 190, lz = (R() - .5) * 130 - 24; if (inClearing(lx, lz) || lz > 28) continue; tree(bushN[Math.floor(R() * bushN.length)], lx, lz, .9 + R() * .3); }
  // people & animals
  addLife(R);
  buildParticles(R);
  for (let i = 0; i < 90; i++) SYS.forEach(s => s.update(.05, i * .05)); // pre-warm flames, smoke and leaves
}
const inClearing = (lx, lz) => { const [fx0, fz0, fx1, fz1] = POS.field; if (lx > fx0 - 8 && lx < fx1 + 8 && lz > fz0 - 8 && lz < fz1 + 8) return true; if (Math.hypot(lx - POS.fire[0], lz - POS.fire[1]) < 40) return true; if (lx > -80 && lx < 12 && lz > -84 && lz < -14) return true; if (Math.hypot(lx - POS.well[0], lz - POS.well[1]) < 26) return true; if (Math.abs(lx - riverLX(lz)) < halfW(lz) + 10) return true; return false; };

// ---- villagers and animals ----
const LIFE = [];
function addLife(R) {
  const mkc = (n) => { if (!has(n)) return null; const o = mk(n); if (!o) return null; scene.add(o.group); return o; };
  // Wren sits on a log by the fire stirring the pot
  const wren = mkc('wren'); if (wren) { const o = wren.group; o.position.set((POS.fire[0] - 16) * VS, GY + .3, (POS.fire[1] + 4) * VS); o.rotation.y = Math.PI / 2; LIFE.push({ o: wren, tick: (t) => wren.pose && wren.pose('sit', t, 1) }); }
  // farmer paces the path
  const farmer = mkc('farmer'); if (farmer) {
    const path = [[-34, -20], [-20, -6], [0, 8], [30, 16], [44, 14], [30, 16], [0, 8], [-20, -6]]; const seg = []; let tot = 0; for (let i = 0; i < path.length; i++) { const a = path[i], b = path[(i + 1) % path.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([a, b, d]); tot += d; }
    const sp = 8; // voxels / s
    LIFE.push({ o: farmer, tick: (t, dt) => { let s = (t * sp) % tot, k = 0; while (s > seg[k][2]) { s -= seg[k][2]; k++; } const [a, b, d] = seg[k]; const f = d ? s / d : 0; const lx = a[0] + (b[0] - a[0]) * f, lz = a[1] + (b[1] - a[1]) * f; farmer.group.position.set(lx * VS, GY, lz * VS); if (d) farmer.group.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); farmer.pose && farmer.pose(d < .5 ? 'idle' : 'walk', t, 1); } });
  }
  const bram = mkc('bram'); if (bram) { bram.group.position.set((POS.well[0] - 12) * VS, GY, (POS.well[1] + 14) * VS); bram.group.rotation.y = -.7; LIFE.push({ o: bram, tick: t => bram.pose && bram.pose('idle', t, 1) }); }
  const ada = mkc('ada'); if (ada) { ada.group.position.set(-12 * VS, GY, -44 * VS); ada.group.rotation.y = .6; LIFE.push({ o: ada, tick: t => ada.pose && ada.pose('idle', t + 2, 1) }); }
  const wander = (name, n, cx, cz, rad, spd) => { for (let i = 0; i < n; i++) { const a = mkc(name); if (!a) continue; const st = { x: cx + (R() - .5) * rad, z: cz + (R() - .5) * rad, tx: 0, tz: 0, wait: R() * 3, rot: R() * 6 }; st.tx = st.x; st.tz = st.z; LIFE.push({ o: a, tick: (t, dt) => { if (st.wait > 0) { st.wait -= dt; a.pose && a.pose(name.startsWith('sheep') ? 'graze' : 'peck', t + i * 3, 1); } else { const dx = st.tx - st.x, dz = st.tz - st.z, d = Math.hypot(dx, dz); if (d < 1) { st.wait = 1.5 + R() * 4; st.tx = cx + (R() - .5) * rad * 2; st.tz = cz + (R() - .5) * rad * 2; } else { st.x += dx / d * spd * dt; st.z += dz / d * spd * dt; st.rot = Math.atan2(dx, dz); a.pose && a.pose('walk', t, 1); } } a.group.position.set(st.x * VS, GY, st.z * VS); a.group.rotation.y = st.rot; } }); } };
  wander('chicken', 3, 20, 22, 16, 6); wander('chicken_brown', 3, 6, 30, 16, 6); wander('sheep', 2, 62, 40, 20, 3);
  const dog = mkc('dog'); if (dog) LIFE.push({ o: dog, tick: (t, dt) => { const f = LIFE.find(l => l.o && l.o.group && l.o.group.name === 'farmerx'); const fm = LIFE[1] && LIFE[1].o && LIFE[1].o.group; dog.group.position.set((POS.fire[0] + 12) * VS, GY, (POS.fire[1] + 10) * VS); dog.group.rotation.y = -2.2; dog.pose && dog.pose('sit', t, 1); } });
}

// ---- particles: flames, smoke, leaves, fireflies ----
let SYS = [];
function buildParticles(R) {
  const rnd = (a, b) => a + R() * (b - a);
  SYS.push(new Parts(46, basic, (p) => { const an = R() * 6.28, rr = rnd(.3, .68); p.x = FIRE[0] + Math.cos(an) * rr; p.y = FIRE[1]; p.z = FIRE[2] + Math.sin(an) * rr; p.vx = -Math.cos(an) * .08; p.vy = rnd(.6, 1.1); p.vz = -Math.sin(an) * .08; p.life = rnd(.35, .7); return true; },
    (p, dt, a) => { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= .985; p.s = (1 - a * .8) * .14; p.c = a < .25 ? 0xFFF0A8 : a < .55 ? 0xFFA73A : 0xD9421C; p.ry = a * 3; }));
  SYS.push(new Parts(22, basic, (p) => { p.x = FIRE[0] + rnd(-.1, .1); p.y = FIRE[1] + .1; p.z = FIRE[2] + rnd(-.1, .1); p.vx = rnd(-.25, .25); p.vy = rnd(1.6, 3); p.vz = rnd(-.25, .25); p.life = rnd(.8, 1.8); return R() < .5; },
    (p, dt, a) => { p.x += p.vx * dt + Math.sin(p.age * 6 + p.ph) * .003; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= .98; p.s = .026 * (1 - a * .7); p.c = a < .5 ? 0xFFD06A : 0xFF7A2A; }));
  const smoke = (n, src, sz, life, col0, col1, vy) => SYS.push(new Parts(n, basic, (p, t) => { const s = src(); if (!s) return false; p.x = s[0] + rnd(-.04, .04); p.y = s[1]; p.z = s[2] + rnd(-.04, .04); p.vx = rnd(.08, .2); p.vy = rnd(vy * .7, vy * 1.2); p.vz = rnd(-.04, .04); p.life = rnd(life * .7, life * 1.1); return R() < .35; },
    (p, dt, a) => { p.x += p.vx * dt + Math.sin(p.age * 2 + p.ph) * .003; p.y += p.vy * dt; p.z += p.vz * dt; p.s = sz * (.4 + a * 1.4) * (1 - Math.pow(a, 4)); p.c = lerpHex(col0, col1, a); p.ry = p.ph + a; p.rx = a; }));
  smoke(70, () => CHIM, .13, 6, 0xE9DDD3, 0xCDBFC8, .42);
  smoke(30, () => POT, .05, 2.5, 0xF2ECE6, 0xD8CED0, .3);
  smoke(26, () => [FIRE[0], FIRE[1] + .5, FIRE[2]], .07, 3.5, 0x8E847E, 0xBBB0B4, .6);
  // falling leaves
  SYS.push(new Parts(110, basic, (p, t, first) => { p.x = rnd(-13, 13); p.z = rnd(-11, 9); p.y = first ? rnd(GY, 6) : rnd(5, 6.5); p.vy = -rnd(.25, .5); p.life = 999; p.c = [0xDA7A2D, 0xC9542B, 0xE7A63F, 0xB98A31, 0xA8452A][Math.floor(R() * 5)]; p.s = rnd(.04, .06); p.flat = .3; return true; },
    (p, dt, a, t) => { p.y += p.vy * dt; p.x += (.25 + Math.sin(t * .9 + p.ph) * .35) * dt; p.z += Math.cos(t * .7 + p.ph) * .22 * dt; p.rx = t * 2 + p.ph; p.ry = t * 1.5 + p.ph; if (p.y < GY + .02) p.age = p.life; }));
  // fireflies
  SYS.push(new Parts(46, basic, (p) => { p.cx = rnd(-12, 12); p.cz = rnd(-2, 10); p.cy = GY + rnd(.2, 1.2); p.life = 999; p.s = 0; p.c = 0xE6FF7A; return true; },
    (p, dt, a, t) => { p.x = p.cx + Math.sin(t * .5 + p.ph) * .5; p.z = p.cz + Math.cos(t * .4 + p.ph * 1.3) * .5; p.y = p.cy + Math.sin(t * .9 + p.ph) * .15; p.s = U.night.value * .045 * (.5 + .5 * Math.sin(t * 3 + p.ph * 5)); }));
}

// ================= CAMERA / LOOP =================
const cam = { az: +(qs.get('az') || 22) * Math.PI / 180, el: +(qs.get('el') || 37) * Math.PI / 180, dist: +(qs.get('d') || 30), tx: +(qs.get('tx') || 1.5), ty: 1.3, tz: +(qs.get('tz') || -8), drift: !qs.get('az') };
let dragging = null, lastUser = -99;
canvas.addEventListener('pointerdown', e => { dragging = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => dragging = null);
addEventListener('pointermove', e => { if (!dragging) return; cam.az -= (e.clientX - dragging[0]) * .006; cam.el = clamp(cam.el + (e.clientY - dragging[1]) * .004, .15, 1.25); dragging = [e.clientX, e.clientY]; lastUser = performance.now() / 1000; });
addEventListener('wheel', e => { cam.dist = clamp(cam.dist * (1 + e.deltaY * .001), 6, 40); lastUser = performance.now() / 1000; }, { passive: true });
addEventListener('keydown', e => {
  if (e.key >= '1' && e.key <= '4') { todIdx = +e.key - 1; applyTod(todIdx); }
  if (e.key === 'p' || e.key === 'P') { PIX = PIX % 4 + 1; resize(); applyTod(todIdx); }
  if (e.key === 'd' || e.key === 'D') { U.dith.value = 1 - U.dith.value; }
});
let T0 = 0, tm = 0, lastT = performance.now(), frames = 0;
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; tm += dt; if (qs.get('freeze')) tm = +qs.get('freeze');
  uTime.value = tm; U.time.value = tm; U2.time.value = tm % 100;
  stepTod(dt, frames < 2);
  const idle = performance.now() / 1000 - lastUser > 4; const azd = cam.az + (cam.drift && idle ? Math.sin(tm * .08) * .12 : 0);
  camera.position.set(cam.tx + cam.dist * Math.cos(cam.el) * Math.sin(azd), cam.ty + cam.dist * Math.sin(cam.el), cam.tz + cam.dist * Math.cos(cam.el) * Math.cos(azd)); camera.lookAt(cam.tx, cam.ty, cam.tz);
  camera.updateMatrixWorld(); U.pmi.value.copy(camera.projectionMatrixInverse); U.cmw.value.copy(camera.matrixWorld); U.camPos.value.copy(camera.position);
  things.forEach(o => o.update && o.update(tm, dt)); LIFE.forEach(l => l.tick(tm, dt)); SYS.forEach(s => s.update(dt, tm));
  const fl = .85 + Math.sin(tm * 17) * .08 + Math.sin(tm * 29 + 1) * .07 + Math.sin(tm * 7) * .05;
  fireLight.position.set(FIRE[0], FIRE[1] + .3, FIRE[2]); fireLight.intensity = cur.fire * 2.2 * fl;
  renderer.setRenderTarget(rtA); renderer.render(scene, camera);
  renderer.setRenderTarget(rtB); renderer.render(qscene, qcam);
  renderer.setRenderTarget(null); renderer.render(fscene, qcam);
  frames++; window.__frames = frames; requestAnimationFrame(frame);
}
function start() {
  resize(); applyTod(todIdx); build(); $('load').style.display = 'none';
  window.__ready = true; requestAnimationFrame(t => { lastT = t; frame(t); });
}
setTimeout(() => { try { start(); } catch (e) { console.error(e); $('load').textContent = 'Error: ' + e.message; } }, 30);
