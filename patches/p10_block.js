// ---------- old tales: places that hint at hidden things ----------
const MYST={stone:0,shrine:0,river:0,door:0,tok:{sun:0,ring:0,seal:0},set:{sun:0,ring:0,seal:0},seen:{},shrineDay:0,open:0};
const PY=(x,z)=>hgt(x,z);
const stoneM=tmat('stone.jpg','#B4AC9E'),darkStoneM=tmat('stone.jpg','#857D72'),woodM2=tmat('planks.jpg','#7A5A40');
const pGlow=(c,i=1.2)=>new THREE.MeshStandardMaterial({color:C(c),emissive:C(c),emissiveIntensity:i,roughness:.6});
// 1) the old standing stone, north-west woods
const STN={g:new THREE.Group(),spiral:null,strip:null,stripM:null};
{const y=PY(POI.stone.x,POI.stone.z),g=STN.g;g.position.set(POI.stone.x,y,POI.stone.z);g.rotation.y=.35;scene.add(g);
 const st=mesh(GL.rock,stoneM,0,1.35,0);st.scale.set(.95,2.9,.7);st.rotation.y=.2;g.add(st);
 const cap=mesh(GL.rock,stoneM,.05,2.75,0);cap.scale.set(.7,.5,.55);g.add(cap);
 for(const[a,r,s]of[[.6,1.1,.45],[2.4,1.2,.35],[4.1,1.0,.3]]){const b=mesh(GL.rock,darkStoneM,Math.cos(a)*r,.12,Math.sin(a)*r);b.scale.set(s,s*.6,s);g.add(b)}
 const sp=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,6,20,Math.PI*3.2),pGlow('#9FD0FF',.5));sp.position.set(0,1.75,.37);g.add(sp);STN.spiral=sp;
 const sp2=new THREE.Mesh(new THREE.TorusGeometry(.11,.03,6,16,Math.PI*2.4),pGlow('#9FD0FF',.5));sp2.position.set(0,1.75,.38);g.add(sp2);
 solids.push({x:POI.stone.x,z:POI.stone.z,r:.75});
 // the evening shadow: a strip that follows the ground from the stone to the buried spot
 const N=14,pos=new Float32Array((N+1)*2*3),idx=[];const a={x:POI.stone.x,z:POI.stone.z},b=POI.dig;const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
 for(let i=0;i<=N;i++){const t=i/N,w=.62*(1-t*.75),x=a.x+dx*t,z=a.z+dz*t;for(let s=0;s<2;s++){const px=x+nx*w*(s?1:-1),pz=z+nz*w*(s?1:-1);pos.set([px,PY(px,pz)+.05,pz],(i*2+s)*3)}if(i<N){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setIndex(idx);
 STN.stripM=new THREE.MeshBasicMaterial({color:C('#1E120A'),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});STN.strip=new THREE.Mesh(gg,STN.stripM);STN.strip.visible=false;scene.add(STN.strip)}
// 2) the wayside shrine, south-west woods
const SHR={g:new THREE.Group(),flame:null,gift:null,glint:null};
{const y=PY(POI.shrine.x,POI.shrine.z),g=SHR.g;g.position.set(POI.shrine.x,y,POI.shrine.z);g.rotation.y=1.15;g.scale.setScalar(1.3);scene.add(g);
 g.add(mesh(tbox(1.0,.55,.8),stoneM,0,.27,0));g.add(mesh(tbox(.9,1.2,.16),stoneM,0,1.15,-.3));
 for(const sx of[-.42,.42])g.add(mesh(tbox(.14,1.2,.6),stoneM,sx,1.15,-.05));
 for(const sx of[-1,1]){const r=mesh(tbox(.66,.08,.8),woodM2,sx*.28,1.92,-.05);r.rotation.z=-sx*.55;g.add(r)}
 const cs=mesh(G.cyl,mat('#F2E8D0'),.15,.72,-.05);cs.scale.set(.05,.3,.05);g.add(cs);
 const fl=mesh(G.cone,pGlow('#FFB24A',2.4),.15,.93,-.05,false);fl.scale.set(.045,.12,.045);g.add(fl);SHR.flame=fl;
 const gift=new THREE.Group();gift.visible=false;g.add(gift);SHR.gift=gift;{const c=mesh(G.sph,mat('#A9CB78'),-.15,.66,-.02);c.scale.setScalar(.13);gift.add(c)}
 const gl=mesh(new THREE.TorusGeometry(.07,.02,6,14),pGlow('#E8EEF6',1.4),-.15,.7,.05,false);gl.visible=false;g.add(gl);SHR.glint=gl;
 solids.push({x:POI.shrine.x,z:POI.shrine.z,r:.7})}
// 4) the door in the hill, west of the mill
const BRW={g:new THREE.Group(),slab:null,sock:{},ravens:[],open:0,sink:0};
{const y=PY(POI.door.x,POI.door.z),g=BRW.g;g.position.set(POI.door.x,y,POI.door.z);scene.add(g);
 const mound=mesh(G.sph,tmat('grass.jpg','#A8C068',{rep:2}),0,-.35,-1.8);mound.scale.set(3.2,2.2,2.3);g.add(mound);
 for(const sx of[-1,1])g.add(mesh(tbox(.6,2.4,.7),stoneM,sx*1.05,1.1,0));g.add(mesh(tbox(2.9,.55,.8),stoneM,0,2.5,0));
 g.add(mesh(tbox(1.5,2.0,.3),mat('#140E0A'),0,1.0,-.2,false));
 const slab=mesh(tbox(1.5,2.0,.25),tmat('stone.jpg','#C2B8A6'),0,1.0,.24);g.add(slab);BRW.slab=slab;
 [['sun',-.42],['ring',0],['seal',.42]].forEach(([k,x])=>{const s=mesh(G.cyl,mat('#2A2420'),x,1.35,.13,false);s.rotation.x=Math.PI/2;s.scale.set(.16,.05,.16);slab.add(s);s.position.y=.35;BRW.sock[k]=s});
 for(let i=0;i<3;i++){const r=new THREE.Group(),bm=mat('#1E1A22');const body=mesh(G.sph,bm,0,0,0,false);body.scale.set(.09,.07,.2);r.add(body);
  const wl=[];for(const sx of[-1,1]){const w=mesh(G.box,bm,sx*.2,0,0,false);w.scale.set(.36,.015,.14);r.add(w);wl.push(w)}r.userData={wl,ph:i*2.1,rad:2.6+i*.8,h:3.8+i*.6,sp:.45+i*.08};scene.add(r);BRW.ravens.push(r)}
 solids.push({x:POI.door.x,z:POI.door.z,r:0,box:[POI.door.x-1.5,POI.door.x+1.5,POI.door.z-1,POI.door.z+.5]})}
const GLINT={x:riverX(9.5)-1.0,z:9.5};
const TALES=[
 {k:'stone',name:'The old stone',ic:'#9FD0FF',at:()=>POI.stone,see:'Something about that old stone catches your eye',
  lines:['Folk say there is an old stone in the north-west woods.','A spiral is carved deep into the stone. Below it: “When the evening sun is low, follow my shadow.”','You dug where the evening shadow ended and found a bronze sun disc.']},
 {k:'shrine',name:'The wayside shrine',ic:'#FFB24A',at:()=>POI.shrine,see:'A candle burns in the woods, though no one lives there',
  lines:['A candle burns somewhere in the south-west woods.','A shrine to the saint of lost things. A worn line reads: “Give from your field, and what was lost will be found.”','You left a gift from your field. Come back tomorrow.','The saint left a silver ring. Inside it, a tiny river and a hook are engraved.']},
 {k:'river',name:'The glint in the river',ic:'#F6D24A',at:()=>GLINT,see:'Something flashed under the water',
  lines:['Something flashes in the river, south of the bridge.','Something metal lies under the water, too deep to reach. A copper hook on a line might catch it.','You fished up an iron-bound box. Inside was a lead seal stamped with a crown over a hill.']},
 {k:'door',name:'The door in the hill',ic:'#C9A24A',at:()=>POI.door,see:'Ravens circle a strange stone door in the hill',
  lines:['Ravens circle something in the hill north of the cottage.','A stone door, older than the village. Three round hollows: one marked with a sun, one with a ring, one with a crown.','The door is open. The Barrow King’s crown is yours.']}];
const TOKN={sun:'bronze sun disc',ring:'silver ring',seal:'lead seal'};
const talesTold=()=>(MYST.stone>=2)+(MYST.shrine>=3)+(MYST.river>=2)+(MYST.door>=2);
function taleLine(t){const st=MYST[t.k];const L=t.lines;if(t.k==='door'&&st===1){const n=Object.values(MYST.set).filter(Boolean).length;return L[1]+(n?` You have set ${n} of 3 in place.`:'')}return L[Math.min(st,L.length-1)]}
function taleIcon(t,on){return`<svg width="30" height="30" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="${on?t.ic:'#5A4636'}"/><text x="10" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="${on?'#2A1A10':'#C9B79A'}">${on?'✦':'?'}</text></svg>`}
function talesHtml(){return`<h3>Old tales · ${talesTold()} of 4 told</h3><div class="tales">${TALES.map(t=>{const st=MYST[t.k],seen=st>0||MYST.seen[t.k];
 return`<div class="tale${(t.k==='shrine'?st>=3:st>=2)?' done':''}">${taleIcon(t,seen)}<div><b>${seen?t.name:'An untold tale'}</b><span>${seen?taleLine(t):t.lines[0]}</span></div></div>`}).join('')}</div>`}
{const _rj=renderJournal;renderJournal=function(){_rj();const e=$('jrBody'),h=e.innerHTML,i=h.indexOf('</i></div>');e.innerHTML=i<0?h+talesHtml():h.slice(0,i+10)+talesHtml()+h.slice(i+10)}}
// rumours from the villagers
const RUMOUR={wren:[['stone','There’s an old stone up in the north-west woods. My mother said its evening shadow points at something buried.'],['shrine','Lost something? The little shrine in the south-west woods keeps its candle lit. The saint likes a gift from your field.']],
 bram:[['river','When the sun is right, something flashes in the river south of the bridge. Too deep for my old arms.']],
 ada:[['door','There’s a door in the hill north of your cottage, past the old stone. Older than any stone I’ve cut. Three round hollows in it, like it’s waiting for something.']]};
{const _vl=vLines;vLines=function(v){const r=_vl(v);if(S.met[v.id]&&r.L.length&&Math.random()<.5){const opts=(RUMOUR[v.id]||[]).filter(([k])=>MYST[k]===0);if(opts.length)r.L.push(pick(opts)[1])}return r}}
// prompts
EXTRA_T.push((R_,d2)=>{
 const pS=d2(POI.stone);if(pS<5.5){if(MYST.stone===0)return R_({kind:'poi',sub:'stone',at:POI.stone,label:'Look at the old stone'});
  if(MYST.stone===1&&!goldenHour())return R_({label:'The stone’s shadow is short now. Come back when the evening sun is low',none:true})}
 if(MYST.stone===1&&goldenHour()&&d2(POI.dig)<2.6)return R_({kind:'poidig',sub:'stone',at:POI.dig,label:'Dig where the shadow ends',tool:1,cost:3});
 if(d2(POI.shrine)<4.6){if(MYST.shrine===0)return R_({kind:'poi',sub:'shrine',at:POI.shrine,label:'Look at the little shrine'});
  if(MYST.shrine===1){const k=['turnips','carrots','pumpkins'].find(k=>S[k]>0);return k?R_({kind:'poi',sub:'gift',crop:k,at:POI.shrine,label:`Leave a ${ITEMS[k].n[0]} at the shrine`}):R_({label:'The shrine asks for a gift from your field',none:true})}
  if(MYST.shrine===2){if(S.day>MYST.shrineDay)return R_({kind:'poi',sub:'ring',at:POI.shrine,label:'Take what the saint left'});return R_({label:'Your gift rests in the shrine. Come back tomorrow',none:true})}}
 if(d2(GLINT)<5.6){if(MYST.river===0)return R_({kind:'poi',sub:'river',at:GLINT,label:'Look at the glint in the water'});
  if(MYST.river===1)return S.copper>=3?R_({kind:'poifish',sub:'river',at:GLINT,label:'Make a copper hook and fish it out (3 copper ore)',cost:4}):R_({label:`A copper hook might reach it. You need 3 copper ore (you have ${S.copper})`,none:true})}
 if(d2(POI.door)<4.4){if(MYST.door===0)return R_({kind:'poi',sub:'door',at:POI.door,label:'Look at the stone door'});
  if(MYST.door===1){const k=Object.keys(MYST.tok).find(k=>MYST.tok[k]&&!MYST.set[k]);if(k)return R_({kind:'poi',sub:'set',tok:k,at:POI.door,label:`Set the ${TOKN[k]} in its hollow`});
   if(Object.values(MYST.set).every(Boolean))return R_({kind:'poi',sub:'open',at:POI.door,label:'Push the stone door'});
   const n=Object.values(MYST.set).filter(Boolean).length;return R_({label:n?`${n} of 3 hollows filled. The others are still empty`:'Three empty hollows. Something round belongs in each',none:true})}
  if(MYST.door>=2)return R_({label:'The old door stands open',none:true})}});
Object.assign(DUR,{poi:.9,poidig:1.4,poifish:2.4});
function taleNote(t,sub){banner(t.name,sub,t.ic);S.jNew=true;$('bJour').classList.add('new')}
function poiDone(T,P){const k=T.sub,TL=k=>TALES.find(t=>t.k===k);
 if(k==='stone'&&T.kind==='poi'){MYST.stone=1;MYST.seen.stone=1;sparkle({x:POI.stone.x,y:PY(POI.stone.x,POI.stone.z)+1.2,z:POI.stone.z},20,'#9FD0FF',{r:.6,h:1.6,up:.8});SND('find');taleNote(TL('stone'),'“When the evening sun is low, follow my shadow.”');return}
 if(T.kind==='poidig'){MYST.stone=2;MYST.tok.sun=1;S.coins+=120;camShake=.15;emit({x:POI.dig.x,y:PY(POI.dig.x,POI.dig.z)+.2,z:POI.dig.z},16,['#8B6A4A','#B8956A','#5A4030'],{size:.12,up:4});
  sparkle({x:POI.dig.x,y:PY(POI.dig.x,POI.dig.z)+.3,z:POI.dig.z},30,'#F3B85A',{r:.5,h:1.2,up:1.2});SND('find');popText({x:POI.dig.x,y:.3,z:POI.dig.z},'+120 pennies','#F3B85A',true);
  banner('A bronze sun disc','Old and heavy, like a key to something. Also 120 pennies','#F3B85A');hud();return}
 if(k==='shrine'){MYST.shrine=1;MYST.seen.shrine=1;SND('find');taleNote(TL('shrine'),'“Give from your field, and what was lost will be found.”');return}
 if(k==='gift'){S[T.crop]--;MYST.shrine=2;MYST.shrineDay=S.day;SHR.gift.visible=true;SHR.flame.scale.set(.08,.3,.08);setTimeout(()=>SHR.flame.scale.set(.045,.12,.045),900);
  sparkle({x:POI.shrine.x,y:PY(POI.shrine.x,POI.shrine.z)+.8,z:POI.shrine.z},24,'#FFD27A',{r:.4,h:.8,up:1});SND('pop');toast('The candle flares. Come back tomorrow',3);hud();return}
 if(k==='ring'){MYST.shrine=3;MYST.tok.ring=1;SHR.gift.visible=false;SHR.glint.visible=false;sparkle({x:POI.shrine.x,y:PY(POI.shrine.x,POI.shrine.z)+.8,z:POI.shrine.z},26,'#E8EEF6',{r:.4,h:.8,up:1});SND('find');
  banner('The saint’s silver ring','Inside, a tiny river and a hook are engraved','#DCE4EE');return}
 if(k==='river'&&T.kind==='poi'){MYST.river=1;MYST.seen.river=1;SND('find');taleNote(TL('river'),'Too deep to reach. A copper hook on a line might catch it');return}
 if(T.kind==='poifish'){S.copper-=3;MYST.river=2;MYST.tok.seal=1;S.coins+=200;SND('water',{x:GLINT.x,y:0,z:GLINT.z},.6);emit({x:GLINT.x,y:-.2,z:GLINT.z},20,['#BFE6F2','#FFFFFF','#8CC8DA'],{size:.1,up:4});
  sparkle({x:GLINT.x,y:0,z:GLINT.z},28,'#F6D24A',{r:.5,h:1,up:1.3});popText({x:GLINT.x,y:.2,z:GLINT.z},'+200 pennies','#F3B85A',true);
  banner('An iron-bound box','Inside: 200 pennies and a lead seal stamped with a crown over a hill','#F6D24A');hud();return}
 if(k==='door'){MYST.door=1;MYST.seen.door=1;SND('find');taleNote(TL('door'),'Three hollows: a sun, a ring and a crown');return}
 if(k==='set'){MYST.set[T.tok]=1;const s=BRW.sock[T.tok];s.material=pGlow('#FFC86A',1.6);const wp=new THREE.Vector3();s.getWorldPosition(wp);sparkle(wp,22,'#FFD27A',{r:.25,h:.4,up:.8});SND('pop');
  const n=Object.values(MYST.set).filter(Boolean).length;toast(n<3?`The ${TOKN[T.tok]} fits. ${n} of 3 hollows filled`:'All three hollows glow. The door shifts a little',3);return}
 if(k==='open'){openBarrow();return}}
function openBarrow(){const B=POI.door,y=PY(B.x,B.z);MYST.door=2;$('skip').textContent='Skip ▸';
 playCine([{d:5,a:V3(B.x+4,y+3.8,B.z+8),b:V3(B.x+2,y+2.8,B.z+5.5),la:V3(B.x,y+1.4,B.z),lb:V3(B.x,y+1.2,B.z),cap:'With a deep grinding, the old door sinks into the earth.',on:()=>{BRW.sink=1;camShake=.5;SND('chop',{x:B.x,y,z:B.z})}},
  {d:3.6,a:V3(B.x+2,y+2.8,B.z+5.5),b:V3(B.x+.6,y+2,B.z+3.6),la:V3(B.x,y+1.2,B.z),lb:V3(B.x,y+1,B.z-.5),cap:'Inside, something gold catches the light.'}],
  ()=>{$('skip').textContent='Skip intro ▸';S.coins+=500;SND('level');sparkle({x:B.x,y:y+1,z:B.z+.4},40,'#FFD27A',{r:.8,h:1.6,up:1.4,life:1.4});popText({x:B.x,y:y+.5,z:B.z+.6},'+500 pennies','#F3B85A',true);
   banner('The Barrow King’s crown','Every old tale of Hollins End is told. Also 500 pennies','#F6D24A');hud()})}
// hints and motion
let poiT=0,seeT=0;const tlSeen={};
function tickPOI(dt,time){poiT-=dt;seeT-=dt;const p=player.position;
 // first sight of each place
 if(seeT<=0)for(const t of TALES){const a=t.at();if(!tlSeen[t.k]&&MYST[t.k]===0&&Math.hypot(p.x-a.x,p.z-a.z)<10.5&&running&&!CINE.on){tlSeen[t.k]=1;MYST.seen[t.k]=1;popText({x:a.x,y:PY(a.x,a.z)+(t.k==='river'?.2:1.4),z:a.z},'?',t.ic,true);toast(t.see,3);SND('pop');seeT=4;break}}
 if(poiT<0){poiT=.35;
  const near=(a,r)=>Math.hypot(p.x-a.x,p.z-a.z)<r;
  if(near(POI.stone,24)&&MYST.stone<2)sparkle({x:POI.stone.x,y:PY(POI.stone.x,POI.stone.z)+.4,z:POI.stone.z},2,'#BFE2FF',{r:1.2,h:2.4,up:.35,life:1.8,size:.06});
  if(near(GLINT,24)&&MYST.river<2&&Math.random()<.55)sparkle({x:GLINT.x+R(-.3,.3),y:-.35,z:GLINT.z+R(-.3,.3)},3,'#FFF0B0',{r:.25,h:.1,up:.2,life:.7,size:.09});
  if(near(POI.shrine,24))sparkle({x:POI.shrine.x,y:PY(POI.shrine.x,POI.shrine.z)+.9,z:POI.shrine.z},1,'#FFD27A',{r:.15,h:.2,up:.3,life:1.2,size:.05});
  if(MYST.stone===1&&goldenHour()&&near(POI.dig,30))sparkle({x:POI.dig.x,y:PY(POI.dig.x,POI.dig.z)+.1,z:POI.dig.z},3,'#F3B85A',{r:.35,h:.3,up:.5,life:1,size:.08});
  if(MYST.shrine===2&&S.day>MYST.shrineDay){SHR.glint.visible=true;SHR.gift.visible=false;if(near(POI.shrine,24))sparkle({x:POI.shrine.x,y:PY(POI.shrine.x,POI.shrine.z)+.75,z:POI.shrine.z},2,'#E8EEF6',{r:.15,h:.2,up:.4,life:.9,size:.06})}
  if(MYST.door>=2&&near(POI.door,24))sparkle({x:POI.door.x,y:PY(POI.door.x,POI.door.z)+.6,z:POI.door.z-.1},2,'#FFD27A',{r:.4,h:1.2,up:.4,life:1.2,size:.06})}
 // the stone's evening shadow
 const want=MYST.stone===1&&goldenHour()?.62:0;STN.stripM.opacity+=(want-STN.stripM.opacity)*Math.min(1,dt*1.5);STN.strip.visible=STN.stripM.opacity>.01;
 STN.spiral.material.emissiveIntensity=.35+.25*Math.sin(time*1.7)+(MYST.stone===1&&goldenHour()?.8:0);
 SHR.flame.scale.y=(SHR.flame.scale.x>.06?.3:.12)*(1+.15*Math.sin(time*13)+.1*Math.sin(time*7.3));SHR.glint.rotation.y+=dt*2;
 for(const r of BRW.ravens){const u=r.userData,a=time*u.sp+u.ph;r.visible=MYST.door<2;r.position.set(POI.door.x+Math.cos(a)*u.rad,PY(POI.door.x,POI.door.z)+u.h+.4*Math.sin(time*1.3+u.ph),POI.door.z-1+Math.sin(a)*u.rad);r.rotation.y=-a;r.rotation.z=.25;
  const f=Math.sin(time*9+u.ph)*.5;u.wl[0].rotation.z=f;u.wl[1].rotation.z=-f}
 if(BRW.sink&&BRW.slab.position.y>-1.05){BRW.slab.position.y-=dt*.42;if(Math.random()<.5){const B=POI.door;emit({x:B.x+R(-.7,.7),y:PY(B.x,B.z)+.1,z:B.z+.3},2,['#A89A86','#7A6E60'],{size:.12,up:1.5,sp:1})}}}
{const _t8=tickP8;tickP8=function(dt,time){_t8(dt,time);tickPOI(dt,time)}}
window.__poi={MYST,POI,GLINT,TALES,poiDone,openBarrow,talesHtml,STN,SHR,BRW};
