// ---------- textures (original, painted procedurally) ----------
const TL=new THREE.TextureLoader();const TEX={};
function tex(name,rep=1,opts={}){const k=name+rep+JSON.stringify(opts);if(TEX[k])return TEX[k];const t=TL.load('tex/'+name);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.repeat.set(opts.rx||rep,opts.ry||rep);if(opts.rot){t.center.set(.5,.5);t.rotation=opts.rot}t.anisotropy=4;return TEX[k]=t}
const TM={};function tmat(name,hex='#ffffff',o={}){const k=name+hex+JSON.stringify(o);if(TM[k])return TM[k];const {rep,rx,ry,rot,...rest}=o;
 return TM[k]=new THREE.MeshStandardMaterial(Object.assign({map:tex(name,rep||1,{rx,ry,rot}),color:C(hex),roughness:.92,metalness:0},rest))}
// box with UVs scaled to its real size, so textures keep their scale
function tbox(w,h,d,den=1){const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*dims[f][0]*den,uv.getY(k)*dims[f][1]*den)}return g}
function tcyl(rt,rb,h,seg=8,den=1){const g=new THREE.CylinderGeometry(rt,rb,h,seg,1);const uv=g.attributes.uv;const circ=Math.PI*(rt+rb);
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*circ*den,uv.getY(i)*h*den);return g}
// foliage cards: each card is emitted twice (front and back) with normals that point out of the crown, the classic trick for soft leafy light
function cards(list){const P=[],N=[],U=[],I=[];let v=0;const nrm=new THREE.Vector3(),tmp=new THREE.Vector3();
 for(const cd of list){const {c,u,w,o,up=.35}=cd;const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];const uvs=[[0,0],[1,0],[1,1],[0,1]];
  for(let side=0;side<2;side++){for(let k=0;k<4;k++){const[a,b]=corners[k];tmp.copy(c).addScaledVector(u,a).addScaledVector(w,b);P.push(tmp.x,tmp.y,tmp.z);
    nrm.copy(tmp).sub(o);nrm.y=nrm.y*.6+up*nrm.length();nrm.normalize();N.push(nrm.x,nrm.y,nrm.z);U.push(cd.uv?cd.uv[k][0]:uvs[k][0],cd.uv?cd.uv[k][1]:uvs[k][1])}
   if(side===0)I.push(v,v+1,v+2,v,v+2,v+3);else I.push(v,v+2,v+1,v,v+3,v+2);v+=4}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function randDir(){const t=R(0,6.28),y=R(-1,1),r=Math.sqrt(1-y*y);return V3(r*Math.cos(t),y,r*Math.sin(t))}
function crownGeo(seed,n=26){const list=[];const o=V3(0,0,0);for(let i=0;i<n;i++){const d=randDir();d.y=Math.abs(d.y)*.8+.05;const rr=Math.cbrt(rnd())*.75;
  const c=V3(d.x*1.25*rr,d.y*1.0*rr+.05,d.z*1.25*rr);const nd=d.clone().lerp(randDir(),.45).normalize();const t1=V3(0,1,0).cross(nd);if(t1.lengthSq()<.01)t1.set(1,0,0);t1.normalize();const t2=nd.clone().cross(t1).normalize();
  const s=R(.62,.85);const a=R(0,6.28);const u=t1.clone().multiplyScalar(Math.cos(a)*s).addScaledVector(t2,Math.sin(a)*s),w=t1.clone().multiplyScalar(-Math.sin(a)*s).addScaledVector(t2,Math.cos(a)*s);
  list.push({c,u,w,o,up:.45})}return cards(list)}
function firGeo(){const list=[];const H=5.6;for(let k=0;k<8;k++){const y=.9+k*.62,L=Math.max(.45,2.15*(1-k/8.4)),n=Math.max(4,7-Math.floor(k/3));const off=k*.7;
  for(let i=0;i<n;i++){const a=off+i*6.283/n+R(-.2,.2);const dir=V3(Math.cos(a),-.32,Math.sin(a)).normalize();const perp=V3(-Math.sin(a),.25,Math.cos(a)).normalize();
   const c=V3(0,y,0).addScaledVector(dir,L*.5);list.push({c,u:dir.clone().multiplyScalar(L*.55),w:perp.clone().multiplyScalar(L*.36),o:V3(0,y-.4,0),up:.55,uv:[[0,1],[1,1],[1,0],[0,0]].map(p=>[p[0],p[1]])})}}
 for(let i=0;i<3;i++){const a=i*1.05;const u=V3(0,.55,0),w=V3(Math.cos(a)*.32,0,Math.sin(a)*.32);list.push({c:V3(0,H-.15,0),u:w,w:u,o:V3(0,H-1,0),up:.6})}
 return cards(list)}
function tuftGeo(){const list=[];for(let i=0;i<3;i++){const a=i*1.047;list.push({c:V3(0,.5,0),u:V3(Math.cos(a)*.5,0,Math.sin(a)*.5),w:V3(0,.5,0),o:V3(0,-3,0),up:1})}return cards(list)}
function fernGeo(){const list=[];for(let i=0;i<6;i++){const a=i*1.047+R(-.2,.2);const dir=V3(Math.cos(a),.35,Math.sin(a)).normalize();const perp=V3(-Math.sin(a),.1,Math.cos(a)).normalize();
  list.push({c:dir.clone().multiplyScalar(.5),u:dir.clone().multiplyScalar(.55),w:perp.multiplyScalar(.28),o:V3(0,-2,0),up:1})}return cards(list)}
const leafMat=(hex='#ffffff')=>new THREE.MeshStandardMaterial({map:tex('leaves.png'),color:C(hex),alphaTest:.5,roughness:.85,side:THREE.FrontSide});
const needleMat=(hex='#ffffff')=>new THREE.MeshStandardMaterial({map:tex('needles.png'),color:C(hex),alphaTest:.5,roughness:.85});
const cardDepth=t=>new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.5});
const barkGeo=(()=>{const g=new THREE.CylinderGeometry(.55,1,1,7,3);g.translate(0,.5,0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*1.5);return g})();
const CROWNS=[crownGeo(1),crownGeo(2),crownGeo(3)],FIR=firGeo(),TUFT=tuftGeo(),FERN=fernGeo();
