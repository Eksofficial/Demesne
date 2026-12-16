# bigger map + world loaded in chunks as you go
P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
rep("const WK=1.6,CK=1.2;","const WK=2.1,CK=1.2,DK=WK*WK/2.56;")
# keep the density the same as the valley grows
rep("while(n<1500&&t<120000)","while(n<Math.round(1500*DK)&&t<200000)")
rep("k<300&&t<16000;t++){const x=R(-46*WK","k<Math.round(300*DK)&&t<26000;t++){const x=R(-46*WK")
rep("for(let k=0;k<3400;){const x=R(-28*WK","for(let k=0;k<Math.round(3400*DK);){const x=R(-28*WK")
rep("for(let k=0;k<560;){const x=R(-34*WK","for(let k=0;k<Math.round(560*DK);){const x=R(-34*WK")
rep("i<26&&tr<900;tr++){const p=placeFree(-20*WK","i<Math.round(26*DK)&&tr<1500;tr++){const p=placeFree(-20*WK")
rep("for(let k=0,tr=0;k<90&&tr<6000;tr++){const p=placeFree(-19*WK","for(let k=0,tr=0;k<Math.round(90*DK)&&tr<9000;tr++){const p=placeFree(-19*WK")
rep("for(let i=0;i<80;i++){let p=null;for(let t=0;t<40&&!p;t++){const x=R(-18*WK","for(let i=0;i<Math.round(80*DK);i++){let p=null;for(let t=0;t<40&&!p;t++){const x=R(-18*WK")
rep("const nf=10+(S.skill.forage.lv>=3?3:0),nd=3+","const nf=13+(S.skill.forage.lv>=3?3:0),nd=4+")
rep("new THREE.PlaneGeometry(130*WK,150*WK,230,260)","new THREE.PlaneGeometry(130*WK,150*WK,270,300)")
# chunked instancing: meshes for a patch of the map are only built and drawn near the camera
a=s.find("function instModel(n,list,o={}){");b=s.find("return out}",a)+len("return out}")
s=s[:a]+r"""const CHS=24,CHUNKS=new Map(),INSTS=[];let VISK=new Set(),visGen=0;
function chunkOf(x,z){const i=Math.floor(x/CHS),j=Math.floor(z/CHS),k=i+','+j;let c=CHUNKS.get(k);if(!c){c={k,x:(i+.5)*CHS,z:(j+.5)*CHS};CHUNKS.set(k,c)}return c}
// one instanced mesh per model part, as before, but it only holds the copies in chunks near the camera
function fillInst(px){const im=px.im,MA=im.instanceMatrix.array,CA=im.instanceColor.array;let k=0;px.slot.fill(-1);
 for(const key of VISK){const idx=px.by.get(key);if(!idx)continue;for(const i of idx){MA.set(px.mats.subarray(i*16,i*16+16),k*16);CA.set(px.cols.subarray(i*3,i*3+3),k*3);px.slot[i]=k;k++}}
 im.count=k;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}
function instModel(n,list,o={}){const out=[];if(!list.length)return out;const c=new THREE.Color(),d=new THREE.Object3D();
 const by=new Map();list.forEach((a,i)=>{const k=chunkOf(a[0],a[2]).k;let g=by.get(k);if(!g)by.set(k,g=[]);g.push(i)});
 for(const p of mparts(n)){const m=p.m.clone();const base='#'+p.m.color.clone().convertLinearToSRGB().getHexString();m.color.set(0xffffff);
  if(o.fade)camFade(m);const im=new THREE.InstancedMesh(p.g,m,list.length);const mats=new Float32Array(list.length*16),cols=new Float32Array(list.length*3);
  list.forEach((a,i)=>{d.position.set(a[0],a[1],a[2]);d.scale.set(a[3],a[3]*(a[5]||1),a[3]);d.rotation.set(0,a[4]||0,0);d.updateMatrix();d.matrix.toArray(mats,i*16);
   const pal=o.pal&&o.pal[p.m.name];c.set(pal?pick(pal):jitter(base,o.jit===undefined?.08:o.jit)).convertSRGBToLinear();c.toArray(cols,i*3);im.setColorAt(i,c)});
  im.castShadow=o.shadow!==false;im.receiveShadow=true;im.frustumCulled=false;im.count=0;scene.add(im);
  const px={im,mats,cols,by,slot:new Int32Array(list.length).fill(-1),material:m,getColorAt(i,col){return col.fromArray(cols,i*3)},
   setMatrixAt(i,mx){mx.toArray(mats,i*16);const k=this.slot[i];if(k>=0){mx.toArray(im.instanceMatrix.array,k*16);im.instanceMatrix.needsUpdate=true}},instanceMatrix:{needsUpdate:false}};
  INSTS.push(px);if(VISK.size)fillInst(px);out.push(px)}return out}
// stream the world around where the camera is looking: only nearby chunks are drawn
const _sv=new THREE.Vector3();let streamT=0;
function tickStream(dt,force){streamT-=dt;if(streamT>0&&!force)return;streamT=.25;camera.getWorldDirection(_sv);const fl=Math.hypot(_sv.x,_sv.z)||1;
 const cx=camera.position.x+_sv.x/fl*20,cz=camera.position.z+_sv.z/fl*20;const nk=new Set();let ch=false;
 for(const c of CHUNKS.values()){const d=Math.hypot(c.x-cx,c.z-cz);const had=VISK.has(c.k);if(had?d<80:d<68){nk.add(c.k);if(!had)ch=true}else if(had)ch=true}
 if(!ch&&!force)return;VISK=nk;visGen++;for(const px of INSTS)fillInst(px)}"""+s[b:]
rep("function tickP8(dt,time){tickVill(dt,time);","function tickP8(dt,time){tickStream(dt);tickVill(dt,time);")
rep("camera.position.copy(player.position).add(camOff);\nhud();requestAnimationFrame(frame);","camera.position.copy(player.position).add(camOff);camera.lookAt(player.position);tickStream(0,true);\nhud();requestAnimationFrame(frame);")
open(P,'w').write(s);print('p14 ok')
