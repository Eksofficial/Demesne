import re
p='/home/user/demo/index.html';s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:80])
    s=s.replace(a,b)
# --- mountains ---
rep("""function hgt(x,z){const d=Math.abs(x-riverX(z));const h=.22*vnoise(x*.09,z*.09)+.08*vnoise(x*.3,z*.3);""",
"""// the play area; outside it the ground climbs into a ring of mountains (a low ridge to the south, so the camera can see over it)
const PB={x0:-21,x1:25.5,z0:-23.5,z1:13};
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function mtnH(x,z){const ox=Math.max(PB.x0-x,x-PB.x1,0),oz=Math.max(PB.z0-z,0),o=Math.hypot(ox,oz),os=Math.max(z-PB.z1,0);
 const n1=vnoise(x*.11,z*.11),n2=vnoise(x*.045+7,z*.045+3)*.5+.5;let m=0;const on=o+1.2*n1-.3;
 if(on>.5)m=sstep(.5,7,on)*(7.5+5*n2)+Math.max(0,on-7)*.7+Math.abs(vnoise(x*.23,z*.23))*1.8*sstep(1,5,on);
 if(os>0)m=Math.max(m,sstep(0,4,os+n1)*(1.4+.6*n2)+Math.max(0,os-12)*.9);return m}
function hgt(x,z){const d=Math.abs(x-riverX(z));const h=.22*vnoise(x*.09,z*.09)+.08*vnoise(x*.3,z*.3)+mtnH(x,z);""")
# terrain colours: rock and snow
rep("""const p=g.attributes.position,cols=[],dirtA=[];""","""const p=g.attributes.position,cols=[],dirtA=[],snowA=[];const rockA=C('#B4AA9C'),rockB=C('#8C8478');""")
rep("""if(y<-.3)tmp.setRGB(.75,.72,.68);""","""if(y<-.3)tmp.setRGB(.75,.72,.68);{const mh=mtnH(x,z);if(mh>.3){const k=sstep(.3,2.4,mh+.8*(n2-.5));tmp.lerp(c1t.copy(rockA).lerp(rockB,n),k);dA=Math.max(dA,k*.95)}snowA.push(sstep(8,10.5,y+2*vnoise(x*.2,z*.2)))}""")
rep("""const gA=C('#B8B89A'),""","""const c1t=new THREE.Color(),gA=C('#B8B89A'),""")
rep("""g.setAttribute('dirt',new THREE.Float32BufferAttribute(dirtA,1));""","""g.setAttribute('dirt',new THREE.Float32BufferAttribute(dirtA,1));g.setAttribute('snow',new THREE.Float32BufferAttribute(snowA,1));""")
rep("""sh.vertexShader='attribute float dirt;\\nvarying float vDirt;\\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\\n vDirt=dirt;');""",
"""sh.vertexShader='attribute float dirt;attribute float snow;\\nvarying float vDirt;varying float vSnow;\\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\\n vDirt=dirt;vSnow=snow;');""")
rep("""sh.fragmentShader='uniform sampler2D dirtMap;\\nvarying float vDirt;\\n'""","""sh.fragmentShader='uniform sampler2D dirtMap;\\nvarying float vDirt;varying float vSnow;\\n'""")
rep("""vec4 texelColor=mapTexelToLinear(mix(gT,dTx,bl));diffuseColor*=texelColor;')""","""vec4 texelColor=mapTexelToLinear(mix(gT,dTx,bl));diffuseColor*=texelColor;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.94,1.),vSnow);')""")
# --- instModel returns its meshes ---
rep("""function instModel(n,list,o={}){if(!list.length)return;const c=new THREE.Color(),d=new THREE.Object3D();""","""function instModel(n,list,o={}){const out=[];if(!list.length)return out;const c=new THREE.Color(),d=new THREE.Object3D();""")
rep("""  im.castShadow=o.shadow!==false;im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}}""","""  im.castShadow=o.shadow!==false;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);out.push(im)}return out}""")
# --- forest: trees inside the play area become choppable ---
rep("""function blockedTree(x,z){return inClear(x,z)||Math.abs(x-riverX(z))<RW+.9||(x>-12.5&&x<.5&&z>-2&&z<7.5)}""",
"""const QUARRY={x0:16.8,z1:-14.2};const inQuarry=(x,z)=>x>QUARRY.x0-.8&&z<QUARRY.z1+.8&&x<27&&z>-26;
const PEN={x:-15.5,z:-4};const inPen=(x,z)=>((x-PEN.x)/4.2)**2+((z-PEN.z)/5.6)**2<1;
function blockedTree(x,z){return inClear(x,z)||Math.abs(x-riverX(z))<RW+.9||(x>-12.5&&x<.5&&z>-2&&z<7.5)||inQuarry(x,z)||inPen(x,z)||(Math.abs(z+1)<1.7&&x>0&&x<15)}""")
rep("""const FOREST={};const fput=(n,a)=>(FOREST[n]=FOREST[n]||[]).push(a);
{let n=0,t=0;while(n<760&&t<60000){t++;const x=R(-48,48),z=R(-80,26);if(blockedTree(x,z)||!free(x,z,.9))continue;
 const nm=pick(TREES[rnd()<.4?'pine':'round']);fput(nm,[x,hgt(x,z)-.08,z,treeH(nm)/hOf(nm),R(0,6.28)]);
 taken.push([x,z,.9]);solids.push({x,z,r:.7});n++}}
for(const nm in FOREST)instModel(nm,FOREST[nm],{pal:palFor(nm),fade:true});""",
"""const FOREST={},INST={},WILD=[];const fput=(n,a)=>(FOREST[n]=FOREST[n]||[]).push(a);
{let n=0,t=0;while(n<760&&t<60000){t++;const x=R(-48,48),z=R(-80,26);if(blockedTree(x,z)||!free(x,z,.9))continue;const mh=mtnH(x,z);if(mh>5.5)continue;
 const nm=pick(TREES[rnd()<(mh>1?.8:.4)?'pine':'round']);const a=[x,hgt(x,z)-.08,z,treeH(nm)/hOf(nm),R(0,6.28)];fput(nm,a);taken.push([x,z,.9]);
 if(mh<.45&&x>PB.x0-1&&x<PB.x1+1&&z>PB.z0-1&&z<PB.z1+1)WILD.push({nm,i:FOREST[nm].length-1,a});else solids.push({x,z,r:.7});n++}}
for(const nm in FOREST)INST[nm]=instModel(nm,FOREST[nm],{pal:palFor(nm),fade:true});
// big rocks on the mountain slopes
{const RK={};for(let k=0,t=0;k<170&&t<9000;t++){const x=R(-46,48),z=R(-70,30);const mh=mtnH(x,z);if(mh<1.2||mh>11||Math.abs(x-riverX(z))<RW+1.5)continue;
 const n=pick(['Rock_3','Rock_5','Rock_Moss_4','Rock_Moss_6']);(RK[n]=RK[n]||[]).push([x,hgt(x,z)-.4,z,R(2.2,5.5),R(0,6.28),R(.7,1.3)]);k++}
 for(const n in RK)instModel(n,RK[n],{pal:{},jit:.1})}""")
# --- choppable trees: own faded materials, and the wild ones ---
rep("""function makeTree(x,z,kind){const nm=pick(TREES[kind]),y=hgt(x,z);const g=model(nm,treeH(nm)*.82);g.userData.inner.rotation.y=R(0,6.28);
 const lp=nm.includes('Autumn')||nm.includes('Birch')?LEAFPAL.Orange:/Pine/.test(nm)?LEAFPAL.Pine:LEAFPAL.Green;g.userData.inner.traverse(c=>{if(c.isMesh&&/Green|Orange|Yellow/.test(c.material.name)){c.material=c.material.clone();c.material.color=C(pick(lp))}});""",
"""function makeTree(x,z,kind){const nm=pick(TREES[kind]),y=hgt(x,z);const g=model(nm,treeH(nm)*.82);g.userData.inner.rotation.y=R(0,6.28);
 const lp=nm.includes('Autumn')||nm.includes('Birch')?LEAFPAL.Orange:/Pine/.test(nm)?LEAFPAL.Pine:LEAFPAL.Green;g.userData.inner.traverse(c=>{if(!c.isMesh)return;c.material=c.material.clone();camFade(c.material);if(/Green|Orange|Yellow/.test(c.material.name))c.material.color=C(pick(lp))});""")
rep("""[[-14,-10,'round'],[-15.5,-6.5,'pine'],""","""[[-14,-10.5,'round'],[-10.6,-9.8,'pine'],""")
rep("""[-18,-1.5,'round'],[-11.2,-6.5,'round'],""","""[-19.5,-11.5,'round'],[-11.2,-6.5,'round'],""")
rep("""[.9,8.2,'round'],[-13,1.8,'round'],""","""[.9,8.2,'round'],[-12.2,3.2,'round'],""")
rep("""[-12.4,8.6,'round'],[-16.8,3.5,'pine'],""","""[-12.4,8.6,'round'],[-17.5,5.5,'pine'],""")
rep("""// ---------- cottage ----------""","""// every tree in the forest around the farm can be chopped: it stays instanced until the first swing, then becomes its own model
WILD.forEach(w=>{const[x,,z]=w.a;const t={x,z,y:hgt(x,z),inst:w,hp:3,alive:true,fall:0,dir:0,shake:0,kind:/Pine/.test(w.nm)?'pine':'round',r:.55,wild:true};choppable.push(t);solids.push(t)});
const _m0=new THREE.Matrix4().makeScale(0,0,0),_col=new THREE.Color();
function realize(t){if(t.g)return;const w=t.inst,ims=INST[w.nm],parts=mparts(w.nm),[x,y,z,s,ry,ys]=w.a;const g=new THREE.Group(),inner=new THREE.Group();
 parts.forEach((p,k)=>{const im=ims[k];im.getColorAt(w.i,_col);const m=im.material.clone();camFade(m);m.color.copy(_col);const me=new THREE.Mesh(p.g,m);me.castShadow=true;me.receiveShadow=true;inner.add(me);
  if(/Green|Orange|Yellow/.test(p.m.name)){const h='#'+_col.clone().convertLinearToSRGB().getHexString();t.leaf=[h,jitter(h,.12),jitter(h,.2)]}
  im.setMatrixAt(w.i,_m0);im.instanceMatrix.needsUpdate=true});
 inner.scale.set(s,s*(ys||1),s);inner.rotation.y=ry||0;g.add(inner);g.userData.inner=inner;g.position.set(x,y,z);scene.add(g);t.g=g;if(!t.leaf)t.leaf=LEAFPAL.Green}
// ---------- cottage ----------""")
# collisions: mountains instead of a box; things that are gone don't block
rep("""if(x<-20||x>(S.bridge?24:16)||z<-22||z>12)return true;
 for(const s of solids){if(s.box)""","""if(x<-26||x>30||z<-28||z>16||mtnH(x,z)>.7)return true;
 for(const s of solids){if(s.gone)continue;if(s.box)""")
open(p,'w').write(s);print('ok')
