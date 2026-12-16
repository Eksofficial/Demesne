// ---------- artist models: KayKit by Kay Lousberg and Quaternius, both CC0 ----------
const MD=MODELS;
function mclone(n){const m=MD[n];if(!m)throw new Error('missing model '+n);let sk=false;m.scene.traverse(c=>{if(c.isSkinnedMesh)sk=true});return sk?THREE.SkeletonUtils.clone(m.scene):m.scene.clone(true)}
const BB={};function mbox(n){if(!BB[n]){MD[n].scene.updateMatrixWorld(true);BB[n]=new THREE.Box3().setFromObject(MD[n].scene)}return BB[n]}
function recolor(g,map){g.traverse(c=>{if(!c.isMesh)return;const one=m=>{const v=map[m.name];if(v===undefined)return m;const k=m.clone();if(typeof v==='string')k.color=C(v);else for(const key in v)k[key]=v[key];return k};c.material=Array.isArray(c.material)?c.material.map(one):one(c.material)})}
// a model standing on the ground: h = height in metres (or o.s = plain scale); o.center puts its footprint centre on the origin
function model(n,h,o={}){const g=mclone(n),b=mbox(n),s=h?h/(b.max.y-b.min.y):(o.s||1);g.scale.setScalar(s);g.position.y=-b.min.y*s;
 if(o.center){g.position.x=-(b.min.x+b.max.x)/2*s;g.position.z=-(b.min.z+b.max.z)/2*s}if(o.mats)recolor(g,o.mats);
 g.traverse(c=>{if(c.isMesh){c.castShadow=o.shadow!==false;c.receiveShadow=true}});const w=new THREE.Group();w.add(g);w.userData.inner=g;return w}
const hOf=n=>{const b=mbox(n);return b.max.y-b.min.y};
// many copies of one model as instanced meshes, one per material: list = [x,y,z,scale,rotY,yStretch]
const PC={};function mparts(n){if(PC[n])return PC[n];const sc=MD[n].scene,b=mbox(n),list=[];
 sc.traverse(c=>{if(!c.isMesh)return;const g=c.geometry.clone();g.applyMatrix4(c.matrixWorld);g.translate(0,-b.min.y,0);list.push({g,m:Array.isArray(c.material)?c.material[0]:c.material})});return PC[n]=list}
function instModel(n,list,o={}){if(!list.length)return;const c=new THREE.Color(),d=new THREE.Object3D();
 for(const p of mparts(n)){const m=p.m.clone();const base='#'+p.m.color.clone().convertLinearToSRGB().getHexString();m.color.set(0xffffff);
  const im=new THREE.InstancedMesh(p.g,m,list.length);
  list.forEach((a,i)=>{d.position.set(a[0],a[1],a[2]);d.scale.set(a[3],a[3]*(a[5]||1),a[3]);d.rotation.set(0,a[4]||0,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);
   const pal=o.pal&&o.pal[p.m.name];c.set(pal?pick(pal):jitter(base,o.jit===undefined?.08:o.jit)).convertSRGBToLinear();im.setColorAt(i,c)});
  im.castShadow=o.shadow!==false;im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}}
const TREES={round:['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_4','CommonTree_5','CommonTree_Autumn_1','CommonTree_Autumn_2','CommonTree_Autumn_3','CommonTree_Autumn_4','BirchTree_Autumn_1'],pine:['PineTree_1','PineTree_3','PineTree_Autumn_2']};
const treeH=n=>/Pine/.test(n)?R(5.4,6.8):/Birch/.test(n)?R(5.2,6.2):R(4.6,5.8);
const LEAFPAL={Green:['#5E7E34','#6E8A38','#7A9440','#587A3A','#869A44'],Orange:['#C8742E','#D2903A','#B45A30','#D9A23E','#C06A2A'],Yellow:['#D9A23E','#E0B048','#C8923A']};
