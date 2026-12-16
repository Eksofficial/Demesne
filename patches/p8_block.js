// ---------- p8: settings and screen effects, opening scene, tutorial, villagers, the old mill ----------
const keyName=k=>k===' '?'Space':k==='arrowup'?'Up':k==='arrowdown'?'Down':k==='arrowleft'?'Left':k==='arrowright'?'Right':k==='enter'?'Enter':k==='shift'?'Shift':k==='control'?'Ctrl':k==='tab'?'Tab':k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1);
const useName=()=>PAD.con?'Cross':matchMedia('(pointer:coarse)').matches?'Use':keyName(BIND.use);
// ---- settings ----
const FX=[{n:'Retro TV',d:'Glowing pixels with scanlines, like an old telly'},
 {n:'Crisp pixels',d:'Clean, sharp pixel art with no scanlines'},
 {n:'Soft paint',d:'Smoother and more detailed, with a soft glow'},
 {n:'Old film',d:'Warm sepia, film grain and a gentle flicker'},
 {n:'VHS tape',d:'Colour fringes, wobble and tape noise'},
 {n:'Storybook',d:'Soft colours on warm paper, like a picture book'},
 {n:'Four greens',d:'Only four shades of green, like an old handheld'}];
const CFG={fx:0,vol:{master:100,music:100,sfx:100,amb:100}};
const BIND_DEF={up:'w',down:'s',left:'a',right:'d',use:' ',next:'e',prev:'q',journal:'j'};
const BINDN={up:'Move up',down:'Move down',left:'Move left',right:'Move right',use:'Use or act',next:'Next tool',prev:'Previous tool',journal:'Journal'};
try{const s=JSON.parse(localStorage.getItem('ff_settings')||'null');if(s){if(s.fx>=0&&s.fx<FX.length)CFG.fx=s.fx|0;if(s.vol)for(const k in CFG.vol)if(typeof s.vol[k]==='number')CFG.vol[k]=Math.max(0,Math.min(100,s.vol[k]));if(s.bind)for(const k in BIND_DEF)if(typeof s.bind[k]==='string'&&s.bind[k])BIND[k]=s.bind[k]}}catch(e){}
function saveCfg(){try{localStorage.setItem('ff_settings',JSON.stringify({fx:CFG.fx,vol:CFG.vol,bind:BIND}))}catch(e){}}
function applyVol(){if(AU&&AU.setVol)AU.setVol({master:CFG.vol.master/100,music:CFG.vol.music/100,sfx:CFG.vol.sfx/100,amb:CFG.vol.amb/100})}
function setFx(i,quiet){CFG.fx=i;FXMODE=i;crt.uniforms.mode.value=i;post.uniforms.dith.value=(i===2||i===5||i===6)?0:1;resize();saveCfg();if(!quiet){renderSettings();toast(`Screen effect: ${FX[i].n}`,1.6)}}
let capt=null;
function renderSettings(){
 $('fxList').innerHTML=FX.map((f,i)=>`<button class="fxb${i===CFG.fx?' on':''}" data-fx="${i}"><span>${f.n}</span><small>${f.d}</small></button>`).join('');
 $('volList').innerHTML=[['master','Everything'],['music','Music'],['sfx','Effects'],['amb','Ambience']].map(([k,n])=>`<label class="vrow"><span>${n}</span><input type="range" min="0" max="100" step="5" value="${CFG.vol[k]}" data-vol="${k}"><b>${CFG.vol[k]}</b></label>`).join('');
 $('keyList').innerHTML=Object.keys(BIND_DEF).map(k=>`<div class="krow"><span>${BINDN[k]}</span><button data-key="${k}" class="${capt===k?'wait':''}">${capt===k?'Press a key':keyName(BIND[k])}</button></div>`).join('')+
  `<p class="knote">Arrow keys always move, and 1 to 7 always pick tools. Escape opens this menu.</p>`;
 $('tutSkip2').style.display=TUT.on?'block':'none'}
$('fxList').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setFx(+b.dataset.fx)});
$('volList').addEventListener('input',e=>{const r=e.target;if(!r.dataset||!r.dataset.vol)return;CFG.vol[r.dataset.vol]=+r.value;const b=r.parentNode&&r.parentNode.querySelector('b');if(b)b.textContent=r.value;applyVol();saveCfg()});
$('keyList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;capt=capt===b.dataset.key?null:b.dataset.key;renderSettings()});
$('keyReset').onclick=()=>{Object.assign(BIND,BIND_DEF);capt=null;saveCfg();renderSettings();toast('Keys reset',1.4)};
$('setClose').onclick=()=>closeDlg();$('tutSkip2').onclick=()=>{endTut(true);closeDlg()};
$('bSet').onclick=()=>S.dlg==='settings'?closeDlg():openDlg('settings');
function captKey(e){if(!capt)return false;e.preventDefault();const k=e.key.toLowerCase();
 if(k==='escape'){capt=null;renderSettings();return true}
 if(/^[1-7]$/.test(k)||k.startsWith('arrow')){toast('That key is already used for tools or moving',1.8);return true}
 for(const a in BIND)if(BIND[a]===k&&a!==capt)BIND[a]=BIND[capt];BIND[capt]=k;capt=null;saveCfg();renderSettings();return true}
const _openDlg=openDlg;openDlg=function(id){_openDlg(id);if(id==='settings'){capt=null;renderSettings()}};
setFx(CFG.fx,true);
// ---- cinematic camera, letterbox and captions ----
const CINE={on:false,t:0,shots:null,onEnd:null,ci:-1,skip:true};const _cl=new THREE.Vector3();
function playCine(shots,onEnd,skip=true){CINE.on=true;CINE.t=0;CINE.shots=shots;CINE.onEnd=onEnd;CINE.ci=-1;CINE.skip=skip;document.body.classList.add('cine');$('skip').style.display=skip?'block':'none';$('cap').style.opacity=0}
function endCine(){if(!CINE.on)return;CINE.on=false;document.body.classList.remove('cine');$('cap').style.opacity=0;$('skip').style.display='none';const f=CINE.onEnd;CINE.onEnd=null;if(f)f()}
function skipCine(){if(!CINE.on||!CINE.skip)return;CINE.skip=false;$('skip').style.display='none';const fd=$('fade');fd.innerHTML='';fd.style.transition='opacity .35s';fd.style.opacity=1;
 setTimeout(()=>{const sh=CINE.shots;for(const s of sh)if(s.on&&!s._ran){s._ran=1;s.on()}if(CINE.on&&sh.length){const L=sh[sh.length-1],B=typeof L.b==='function'?L.b():L.b,LB=typeof L.lb==='function'?L.lb():L.lb;camera.position.copy(B);camera.lookAt(LB)}endCine();setTimeout(()=>{fd.style.opacity=0;setTimeout(()=>fd.style.transition='',400)},60)},380)}
$('skip').onclick=skipCine;
function cineCam(dt){CINE.t+=dt;let t=CINE.t,i=0;const sh=CINE.shots;while(i<sh.length&&t>sh[i].d){t-=sh[i].d;i++}
 if(i>=sh.length){endCine();return}
 const s=sh[i];if(i!==CINE.ci){CINE.ci=i;const c=$('cap');c.style.opacity=0;setTimeout(()=>{if(CINE.ci===i&&CINE.on){c.innerHTML=s.cap||'';c.style.opacity=s.cap?1:0}},380);if(s.on&&!s._ran){s._ran=1;s.on()}}
 const p=Math.min(1,t/s.d),e=p*p*(3-2*p),f=v=>typeof v==='function'?v():v;const A=f(s.a),B=f(s.b),LA=f(s.la),LB=f(s.lb)||LA;
 camera.position.lerpVectors(A,B,e);_cl.lerpVectors(LA,LB,e);camera.lookAt(_cl)}
// ---- the old mill by the weir (built up in stages through the season) ----
const MILLG={roof:[]};
{const M=MILL,y=hgt(M.x,M.z);const g=model('mv_House_1',0,{s:1.6,center:true,mats:{Plaster:'#CDBFA6',RoofTiles:'#6A4436',Stone:'#9A9088'}});g.position.set(M.x,y-.06,M.z);scene.add(g);MILLG.house=g;
 g.traverse(c=>{if(c.isMesh){const ms=Array.isArray(c.material)?c.material:[c.material];if(ms.some(m=>m&&m.name==='RoofTiles'))MILLG.roof.push(c)}});
 const wm=mat('#7A5638'),wd=mat('#5A3E2A'),sm=mat('#9C948A');
 const wheel=new THREE.Group();
 for(const sx of[-.22,.22]){const r=new THREE.Mesh(new THREE.TorusGeometry(1.25,.07,5,20),wm);r.rotation.y=Math.PI/2;r.position.x=sx;r.castShadow=true;wheel.add(r)}
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const p=mesh(G.box,wm,0,Math.sin(a)*1.25,Math.cos(a)*1.25);p.scale.set(.58,.38,.07);p.rotation.x=Math.PI/2-a;wheel.add(p)}
 for(let i=0;i<3;i++){const s=mesh(G.box,wd,0,0,0);s.scale.set(.1,2.5,.09);s.rotation.x=i/3*Math.PI;wheel.add(s)}
 const ax=mesh(G.cyl,wd,-.45,0,0);ax.scale.set(.13,1.2,.13);ax.rotation.z=Math.PI/2;wheel.add(ax);
 wheel.position.set(M.x+2.45,y+1.0,M.z+.2);scene.add(wheel);MILLG.wheel=wheel;
 const foot=mesh(G.box,sm,M.x+2.1,y+.15,M.z+.2);foot.scale.set(.9,.6,2.4);scene.add(foot);MILLG.foot=foot;
 const gear=new THREE.Group();{const c=mesh(G.cyl,wd,0,0,0);c.scale.set(.42,.14,.42);c.rotation.z=Math.PI/2;gear.add(c);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const t=mesh(G.box,mat('#B8743E'),0,Math.sin(a)*.47,Math.cos(a)*.47);t.scale.set(.12,.14,.14);t.rotation.x=-a;gear.add(t)}
  const hub=mesh(G.cyl,mat('#C9894A'),.06,0,0);hub.scale.set(.16,.1,.16);hub.rotation.z=Math.PI/2;gear.add(hub)}
 gear.position.set(M.x+1.9,y+2.25,M.z+1.1);scene.add(gear);MILLG.gear=gear;
 const broken=new THREE.Group();for(const[x,z,r]of[[1.4,2.2,.3],[2.2,1.4,1.4],[-1.6,2.4,2.2]]){const p=mesh(G.box,wm,M.x+x,y+.06,M.z+z);p.scale.set(.6,.08,.4);p.rotation.y=r;broken.add(p)}
 {const h=new THREE.Mesh(new THREE.TorusGeometry(1.2,.07,5,12,Math.PI*.9),wm);h.position.set(M.x+2.6,y+.5,M.z+1.6);h.rotation.set(-.9,1.2,.3);h.castShadow=true;broken.add(h)}
 scene.add(broken);MILLG.broken=broken;
 for(const[x,z,n,s,ry]of[[-2.6,1.6,'mv_Bags',.5,.3],[-2.4,2.6,'mv_Barrel',.85,0],[-1.6,2.9,'mv_Crate',.8,.5]]){const o=model(n,s,{center:true});o.position.set(M.x+x,hgt(M.x+x,M.z+z),M.z+z);o.rotation.y=ry;scene.add(o);solids.push({x:M.x+x,z:M.z+z,r:.45})}}
function refreshMill(){const st=S.mill||0;MILLG.roof.forEach(m=>m.visible=st>=4);MILLG.wheel.visible=st>=2;MILLG.foot.visible=st>=2;MILLG.gear.visible=st>=3;MILLG.broken.visible=st<2}
S.mill=0;S.fr={};S.talkDay={};S.met={};refreshMill();
const MSTAGE={1:{verb:'Build the new waterwheel',what:'The new waterwheel',c:{logs:12,stone:8}},2:{verb:'Fit the mill gears',what:'The gears',c:{copper:5,stone:4}},3:{verb:'Put the roof back on the mill',what:'The roof',c:{logs:10,coins:150}}};
const RNM={logs:['log','logs'],stone:['stone','stone'],copper:['copper ore','copper ore'],coins:['coin','coins']};
const costTxt=c=>Object.keys(c).map(k=>`${c[k]} ${RNM[k][c[k]===1?0:1]}`).join(' and ');
const haveTxt=c=>Object.keys(c).map(k=>`${S[k]} ${RNM[k][1]}`).join(', ');
function millStage(P){const st=S.mill,need=MSTAGE[st];if(!need)return;for(const k in need.c)if(S[k]<need.c[k])return;for(const k in need.c)S[k]-=need.c[k];S.mill++;refreshMill();hud();
 const y=hgt(MILL.x,MILL.z);camShake=.25;emit({x:MILL.x+1.8,y:y+1.4,z:MILL.z+1.2},26,['#C89A6A','#E8C9A0','#A8A098','#8B5A3A'],{size:.15,up:4.2,spread:1.2,sp:3});sparkle({x:MILL.x+1,y:y+1,z:MILL.z+1.5},22,'#FFE39A',{r:2,h:2,life:1.4});SND('level');
 if(S.mill<4){const nx=MSTAGE[S.mill];setTimeout(()=>banner(S.mill===2?'The waterwheel is in':'The gears are fitted',`Next: ${nx.what.toLowerCase()}, ${costTxt(nx.c)}`,'#9FD0E8'),400)}else setTimeout(millFinale,700)}
// ---- villagers ----
const VDATA=[
 {id:'wren',name:'Old Wren',m:'vMage',hide:/^(Spellbook|Spellbook_open|1H_Wand|2H_Staff)$/,home:{x:2.8,z:-3.0},rad:1.1,bg:'#6E5A8A'},
 {id:'ada',name:'Ada the mason',m:'vBarbarian',hide:/^(1H_Axe_Offhand|Barbarian_Round_Shield|1H_Axe|2H_Axe|Mug)$/,home:{x:1.3,z:1.4},rad:.8,bg:'#8A6A4A'},
 {id:'bram',name:'Bram the miller',m:'vKnight',hide:/^(1H_Sword_Offhand|Badge_Shield|Rectangle_Shield|Round_Shield|Spike_Shield|1H_Sword|2H_Sword|Knight_Helmet)$/,home:{x:MILL.x+1.3,z:MILL.z+4.3},rad:.4,bg:'#4A6A7A'}];
const VILL=[];
function vAnim(v,n,o={}){const a=v.A[n];if(!a||(v.cur===n&&!o.force))return;a.reset();a.enabled=true;a.setEffectiveWeight(1);if(o.once){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}else a.setLoop(THREE.LoopRepeat,Infinity);a.timeScale=o.speed||1;a.play();const c=v.A[v.cur];if(c&&c!==a)c.crossFadeTo(a,.25,false);v.cur=n}
for(const o of VDATA){const g=new THREE.Group();const body=rigged(o.m);body.traverse(c=>{if(o.hide.test(c.name))c.visible=false});body.scale.setScalar(.95);g.add(body);
 const mixer=new THREE.AnimationMixer(body),CL=clipsOf('Rogue_slim'),A={};for(const n of['Idle','Walking_A','Interact','Cheer'])if(CL[n])A[n]=mixer.clipAction(CL[n]);
 const v=Object.assign({g,body,mixer,A,cur:'Idle',x:o.home.x,z:o.home.z,tx:o.home.x,tz:o.home.z,wait:R(1,4),r:.42,talking:false,cheer:false},o);
 if(A.Idle){A.Idle.play();mixer.update(Math.random()*2)}g.position.set(v.x,hgt(v.x,v.z),v.z);g.rotation.y=.4;scene.add(g);solids.push(v);VILL.push(v);
 const b=document.createElement('div');b.className='vbub';b.textContent='!';document.body.appendChild(b);v.bub=b}
const vNews=v=>!S.met[v.id]||(v.id==='bram'&&S.mill===0);
function tickVill(dt,time){const p=player.position;for(const v of VILL){const dp=Math.hypot(p.x-v.x,p.z-v.z);
 if(v.cheer){if(v.cur!=='Cheer')vAnim(v,'Cheer')}
 else if(v.talking||(dp<2.8&&running)){const ta=Math.atan2(p.x-v.x,p.z-v.z);let dr=ta-v.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));v.g.rotation.y+=dr*Math.min(1,dt*6);if(v.cur==='Walking_A')vAnim(v,'Idle')}
 else{v.wait-=dt;if(v.wait<0){const a=R(0,6.28),r=R(0,v.rad);v.tx=v.home.x+Math.cos(a)*r;v.tz=v.home.z+Math.sin(a)*r;v.wait=R(4,10)}
  const dx=v.tx-v.x,dz=v.tz-v.z,d=Math.hypot(dx,dz);if(d>.12){const st=Math.min(d,.9*dt),nx=v.x+dx/d*st,nz=v.z+dz/d*st;v.gone=true;const bl=collide(nx,nz)||Math.hypot(p.x-nx,p.z-nz)<1.1;v.gone=false;
   if(bl){v.tx=v.x;v.tz=v.z;vAnim(v,'Idle')}else{v.x=nx;v.z=nz;const tr=Math.atan2(dx,dz);let dr=tr-v.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));v.g.rotation.y+=dr*Math.min(1,dt*8);vAnim(v,'Walking_A',{speed:.85})}}
  else if(v.cur==='Walking_A')vAnim(v,'Idle')}
 v.g.position.set(v.x,hgt(v.x,v.z),v.z);v.mixer.update(dt);
 if(vNews(v)&&running&&!CINE.on&&!S.dlg){const s=V3(v.x,hgt(v.x,v.z)+2.6+Math.sin(time*4)*.07,v.z).project(camera);if(s.z<1&&Math.abs(s.x)<1.1&&Math.abs(s.y)<1.1){v.bub.style.display='block';v.bub.style.left=((s.x+1)/2*innerWidth)+'px';v.bub.style.top=((1-s.y)/2*innerHeight)+'px'}else v.bub.style.display='none'}else v.bub.style.display='none'}}
// pixel portraits, rendered from the villager models themselves
const PORT={};
function portrait(v){if(PORT[v.id]!==undefined)return PORT[v.id];PORT[v.id]='';try{const N=48;const prt=new THREE.WebGLRenderTarget(N,N);prt.texture.encoding=THREE.sRGBEncoding;
 const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff1e0,0x6a5a7a,1.15));const dl=new THREE.DirectionalLight(0xffe2c0,1.7);dl.position.set(1.5,3,4);sc.add(dl);
 const b=rigged(v.m);b.traverse(c=>{if(v.hide.test(c.name))c.visible=false;if(c.isMesh){c.castShadow=false;c.receiveShadow=false}});sc.add(b);
 const mx=new THREE.AnimationMixer(b),cl=clipsOf('Rogue_slim').Idle;if(cl){mx.clipAction(cl).play();mx.update(.5)}
 b.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(b),H=bx.max.y-bx.min.y,hy=bx.min.y+H*.74,cx=(bx.min.x+bx.max.x)/2;
 const cam=new THREE.PerspectiveCamera(24,1,.05,50);cam.position.set(cx+H*.28,hy+H*.05,bx.max.z+H*1.3);cam.lookAt(cx,hy,(bx.min.z+bx.max.z)/2);
 const oT=renderer.getRenderTarget(),oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();renderer.setClearColor(0,0);renderer.setRenderTarget(prt);renderer.clear();renderer.render(sc,cam);
 const px=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(prt,0,0,N,N,px);renderer.setRenderTarget(oT);renderer.setClearColor(oc,oa);prt.dispose();
 const cv=document.createElement('canvas');cv.width=cv.height=N;const x2=cv.getContext('2d');const id=x2.createImageData(N,N),D=id.data;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=((N-1-y)*N+x)*4,d=(y*N+x)*4;D[d]=px[s];D[d+1]=px[s+1];D[d+2]=px[s+2];D[d+3]=px[s+3]>110?255:0}
 const op=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&D[(y*N+x)*4+3]>0;const ol=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!op(x,y)&&(op(x+1,y)||op(x-1,y)||op(x,y+1)||op(x,y-1)))ol.push((y*N+x)*4);
 for(const d of ol){D[d]=42;D[d+1]=26;D[d+2]=32;D[d+3]=255}
 let any=false;for(let i=3;i<D.length;i+=4)if(D[i]){any=true;break}if(!any)return'';
 x2.putImageData(id,0,0);PORT[v.id]=cv.toDataURL();return PORT[v.id]}catch(e){return''}}
function vpic(who){const v=VILL.find(v=>who===v.name||who.startsWith(v.name.split(' the ')[0]+' '));if(!v)return'';const u=portrait(v);return u?`<img class="vpic" src="${u}" style="background:${v.bg}" alt="">`:''}
// ---- conversations ----
let TALK=null;
const vday=(v,a)=>a[(S.day+(S.fr[v.id]||0))%a.length];
function vLines(v){const st=S.mill||0,met=S.met[v.id],w=S.weather;let L=[],after=null;
 if(v.id==='wren'){
  if(!met)L=['Oh! You must be the new keeper of Hollins End. I’m Wren. I’ve watched this valley longer than most of these trees.','Your gran grew the finest pumpkins this side of the weir. The soil remembers, you’ll see.',st===0?'Have you been down to the old mill yet? Bram has been moping about it all season.':'I hear you’re helping Bram with the mill. Good. The village has missed its bread.'];
  else if(st>=4)L=[vday(v,['Hear that? The wheel. I’d nearly forgotten the sound.','Bram baked me a loaf yesterday. First one in years. I cried a little, don’t tell anyone.'])];
  else if(w==='rain')L=['Rain is good for the turnips and bad for my knees. A fair trade.'];
  else if(w==='fog')L=['Fog like this brings old things up out of the ground. Keep your shovel handy today.'];
  else if(goldenHour())L=['Look at that light. This is the hour the valley shows off.'];
  else L=[vday(v,['Stack your wood before the frost, not after. Your gran learned that one the hard way.','The animals know you now. Moss follows you with her eyes.','If you find anything shiny in the woods, I’d love to hear about it.','Market day keeps the village going. Check the board when you pass it.'])];
  if((S.fr.wren||0)>=3&&!S.met.wrenGift){L.push('Here, take these. Pumpkin seeds from your gran’s own crop. I kept them all this time.');after=()=>{S.met.wrenGift=1;S.seeds.pumpkin+=3;toast('Old Wren gave you 3 pumpkin seeds',3);SND('buy');hud()}}}
 if(v.id==='ada'){
  if(!met)L=['Ada. I fix walls, chimneys and anything else made of stone. Mostly I fix other people’s mistakes.','That bridge east of here is no good. Mend it and there’s a quarry on the far side worth the walk.'];
  else if(st===1)L=['A waterwheel needs a stone footing, or the river takes it again. Bring Bram the stone and I’ll set it for free.'];
  else if(st===2)L=[S.quarry?'Gears want copper. The quarry has a good vein of it, back in the corner.':'Gears want copper. There’s a vein in the quarry past the brambles, if you can get through them.'];
  else if(st===3)L=['Last job is the roof. Timber, and coin for the tiles. You’re nearly there.'];
  else if(st>=4)L=[vday(v,['Best footing I’ve ever laid, if I say so myself. And I do.','Now that the mill’s turning, maybe someone will fix my chimney. Oh wait, that’s me.'])];
  else L=[vday(v,['Swing from the hips, not the shoulders. Saves your back.','Stone is honest. It’s heavy every single day.','Rocks you mine grow back in a few days. The hill is generous.'])];
  if((S.fr.ada||0)>=3&&!S.met.adaGift){L.push('You’ve got a good arm. Take this stone, I cut too much for the chapel wall.');after=()=>{S.met.adaGift=1;S.stone+=6;toast('Ada gave you 6 stone',3);SND('buy');hud()}}}
 if(v.id==='bram'){
  if(st===0){L=['Hello there. I’m Bram. That’s my mill, or it was, before the spring flood took the wheel.','I’m no good with an axe these days. If you help me rebuild it, I’ll share the flour money with you every morning.','First it needs a new wheel: 12 logs and 8 stone. Have a look at it when you’re ready.'];
   after=()=>{S.mill=1;refreshMill();setTimeout(()=>banner('New goal: mend the old mill','A new wheel needs 12 logs and 8 stone','#9FD0E8'),300)}}
  else if(st===1)L=[`The new wheel needs 12 logs and 8 stone. You have ${S.logs} logs and ${S.stone} stone. No rush, the river isn’t going anywhere.`];
  else if(st===2)L=[`The wheel’s in! Now the gears. They need 5 copper ore and 4 stone. Ada says there’s copper in the quarry.`];
  else if(st===3)L=['The gears turn by themselves in the breeze. It only needs a roof now: 10 logs and 150 coins for the tiles.'];
  else L=[vday(v,['Every morning I wake up and the wheel is still turning. Thank you, truly.','Your share is in your purse each morning. Don’t spend it all on pumpkin seeds.','The weir used to sing when the wheel turned. It sings again now.'])];
  if(met&&st<4&&rnd()<.35)L.push(vday(v,['The weir used to sing when the wheel turned. I miss it.','Flour from this mill went as far as the coast once.']))}
 return{L,after}}
function talkTo(v){const r=vLines(v);if(!r.L.length)return;const first=S.talkDay[v.id]!==S.day;if(first){S.talkDay[v.id]=S.day;S.fr[v.id]=Math.min(10,(S.fr[v.id]||0)+1)}
 const metNow=!S.met[v.id];S.met[v.id]=1;TALK={v,L:r.L,after:r.after,i:0,ch:0,bl:0};v.talking=true;vAnim(v,'Interact',{once:true,force:1});setTimeout(()=>{if(v.cur==='Interact')vAnim(v,'Idle',{force:1})},1500);
 const fr=S.fr[v.id]||0;$('tkName').innerHTML=`${v.name}<span class="hearts" title="Friendship">${'♥'.repeat(Math.max(1,Math.ceil(fr/2)))}</span>`;const u=portrait(v);$('tkPic').src=u||'';$('tkPic').style.display=u?'block':'none';$('tkPic').style.background=v.bg;
 $('tkTxt').textContent='';openDlg('talk');if(first&&!metNow)popText({x:v.x,y:hgt(v.x,v.z)+.6,z:v.z},'♥ +1','#F4A0B4');SND('pop');renderTalk()}
function renderTalk(){if(!TALK)return;const s=TALK.L[TALK.i];$('tkTxt').textContent=s.slice(0,Math.floor(TALK.ch));$('tkNext').textContent=TALK.ch<s.length?'Skip':TALK.i<TALK.L.length-1?'Next':'Bye'}
function tickTalk(dt){if(!TALK||S.dlg!=='talk')return;const s=TALK.L[TALK.i];if(TALK.ch>=s.length)return;const c0=Math.floor(TALK.ch);TALK.ch=Math.min(s.length,TALK.ch+dt*48);if(Math.floor(TALK.ch/3)!==Math.floor(c0/3)&&AU)SND('blip',TALK.v.id);renderTalk()}
function talkNext(){if(!TALK)return;const s=TALK.L[TALK.i];if(TALK.ch<s.length){TALK.ch=s.length;renderTalk();return}if(TALK.i<TALK.L.length-1){TALK.i++;TALK.ch=0;renderTalk()}else closeDlg()}
$('tkNext').onclick=talkNext;
const _closeDlg=closeDlg;closeDlg=function(){const was=S.dlg;_closeDlg();if(was==='talk'&&TALK){const t=TALK;TALK=null;t.v.talking=false;if(t.after)t.after()}};
// ---- tutorial ----
const TUT={on:false,i:0,wait:false};
const tmk=new THREE.Mesh(new THREE.ConeGeometry(.3,.62,4),new THREE.MeshBasicMaterial({color:0xFFC94A}));tmk.rotation.x=Math.PI;tmk.visible=false;scene.add(tmk);
function nearestTree(){let b=null,bd=1e9;const p=player.position;for(const t of choppable){if(!t.alive||t.growing)continue;const d=(t.x-p.x)**2+(t.z-p.z)**2;if(d<bd){bd=d;b=t}}return b}
const TSTEPS=[
 {t:'Take a walk',h:()=>PAD.con?'Move with the left stick.':matchMedia('(pointer:coarse)').matches?'Drag anywhere on the screen to walk.':`Walk with ${['up','left','down','right'].map(k=>keyName(BIND[k])).join(' ')} or the arrow keys.`,start(){TUT.p0={x:player.position.x,z:player.position.z}},done:()=>Math.hypot(player.position.x-TUT.p0.x,player.position.z-TUT.p0.z)>3.5},
 {t:'Chop down a tree',h:()=>`Pick the axe (1), walk up to the marked tree and hold ${useName()}. It takes a few chops.`,start(){TUT.c0=S.today.chop||0;TUT.tree=nearestTree()},at:()=>{let t=TUT.tree;if(!t||!t.alive)t=TUT.tree=nearestTree();return t?{x:t.x,y:t.y+5.2,z:t.z}:null},done:()=>(S.today.chop||0)>TUT.c0},
 {t:'Harvest a ripe pumpkin',h:()=>`Pick your hands (5) and use them on a ripe pumpkin in the field.`,start(){TUT.c0=S.today.harvest||0},at:()=>{const p=player.position;let b=null,bd=1e9;for(const t of tiles)if(t.crop>=0&&ripe(t)){const d=(t.x-p.x)**2+(t.z-p.z)**2;if(d<bd){bd=d;b=t}}return b?{x:b.x,y:hgt(b.x,b.z)+1.7,z:b.z}:null},done:()=>(S.today.harvest||0)>TUT.c0},
 {t:'Stack your logs',h:()=>'Bring your logs to the woodpile beside the cottage. Each winter night burns some.',start(){TUT.c0=S.today.stack||0;if(!S.logs)S.logs=3},at:()=>({x:WOOD.x,y:hgt(WOOD.x,WOOD.z)+2.6,z:WOOD.z}),done:()=>(S.today.stack||0)>TUT.c0},
 {t:'Read the order board',h:()=>'Villagers pin orders here, and they pay better than the shipping crate.',at:()=>({x:BOARD.x,y:hgt(BOARD.x,BOARD.z)+3.2,z:BOARD.z}),done:()=>S.boardOpen},
 {t:'Meet Bram at the old mill',h:()=>'Follow the river north, past the cottage.',at:()=>{const v=VILL.find(v=>v.id==='bram');return{x:v.x,y:hgt(v.x,v.z)+3,z:v.z}},done:()=>S.mill>=1}];
function showTut(){const s=TSTEPS[TUT.i];$('tutN').textContent=`Step ${TUT.i+1} of ${TSTEPS.length}`;$('tutT').textContent=s.t;$('tutH').textContent=s.h();$('tut').classList.remove('ok')}
function startTut(){TUT.on=true;TUT.i=0;TUT.wait=false;TSTEPS[0].start&&TSTEPS[0].start();$('tut').style.display='block';showTut()}
function endTut(skipped){if(!TUT.on)return;TUT.on=false;tmk.visible=false;$('tut').style.display='none';if(skipped)toast('Tip: pick a tool, walk up to something and hold '+useName()+'. Bram at the old mill has a job for you',5);
 else banner('You know the basics','Mending the old mill is your big goal this season','#F3B85A')}
$('tutSkip').onclick=()=>endTut(true);
function tickTut(dt,time){if(!TUT.on||!running){tmk.visible=false;return}const s=TSTEPS[TUT.i];const a=s.at&&s.at();
 if(a&&!TUT.wait){tmk.visible=true;tmk.position.set(a.x,a.y+Math.sin(time*4)*.18,a.z);tmk.rotation.y=time*1.5}else tmk.visible=false;
 if(!TUT.wait&&s.done()){TUT.wait=true;$('tut').classList.add('ok');$('tutH').textContent='Nice!';SND('tick');
  setTimeout(()=>{TUT.wait=false;TUT.i++;if(TUT.i>=TSTEPS.length){endTut(false);return}const n=TSTEPS[TUT.i];if(n.start)n.start();showTut()},1100)}
 else if(!TUT.wait&&Math.floor(time)!==tickTut._s){tickTut._s=Math.floor(time);$('tutH').textContent=s.h()}}
// ---- opening scene ----
function introShots(){const P=player.position,H=HOUSE,M=MILL;return[
 {d:5.4,a:V3(H.x+9,21,H.z+34),b:V3(H.x+5,14.5,H.z+25),la:V3(H.x+1,0,H.z+8),lb:V3(H.x,0,H.z+5),cap:'Hollins End Farm came to you this autumn, along with a note in Gran’s hand.'},
 {d:5.4,a:V3(M.x+10,7,M.z+7.5),b:V3(M.x+8,5,M.z+6),la:V3(M.x+.5,1.8,M.z),lb:V3(M.x+1,1.4,M.z+.3),cap:'“Keep the stove warm, mind the animals, and see if you can’t get the old mill turning.”'},
 {d:4.8,a:()=>V3(P.x+6,P.y+12,P.z+15),b:()=>V3(P.x+camOff.x,P.y+camOff.y,P.z+camOff.z),la:()=>V3(P.x,P.y+1.2,P.z),lb:()=>V3(P.x,P.y+.5,P.z),cap:'Winter comes on day 15. Time to get to work.'}]}
function beginGame(){if(AU)AU.init();applyVol();$('start').style.display='none';morningSpots();newDailies();canvas.focus();
 const fd=$('fade');fd.innerHTML='';fd.style.transition='none';fd.style.opacity=1;setTimeout(()=>{fd.style.transition='opacity 1.6s ease';fd.style.opacity=0;setTimeout(()=>fd.style.transition='',1700)},120);
 playCine(introShots(),()=>{running=true;startTut()})}
// ---- the finale when the mill turns again ----
function millFinale(){running=false;const M=MILL,y=hgt(M.x,M.z);
 const fw=()=>{for(let k=0;k<5;k++)setTimeout(()=>{const p={x:M.x+R(-3,3),y:y+R(5,8),z:M.z+R(-1,2)};const c=pick(['#FFD27A','#F4A0B4','#9FD0E8','#B8E07A','#FFF2C8']);emit(p,26,[c,'#FFFFFF'],{size:.12,up:1,spread:.2,sp:4.5,g:2,life:1.6});sparkle(p,14,c,{r:1.4,h:1.4,life:1.6});SND('pop')},k*520)};
 playCine([
  {d:4.4,a:V3(M.x+9,4,M.z+8),b:V3(M.x+6.5,3.2,M.z+6.5),la:V3(M.x+2.2,1.2,M.z+.2),lb:V3(M.x+2.4,1,M.z+.2),cap:'With a creak and a splash, the old wheel starts to turn.',on(){SND('splash',{x:M.x+2.4,y,z:M.z})}},
  {d:5.6,a:V3(M.x-4,5,M.z+11),b:V3(M.x+1,8,M.z+15),la:V3(M.x,1.8,M.z+2),lb:V3(M.x+.5,2.2,M.z),cap:'The whole village came to hear it.',on(){
    VILL.forEach((v,i)=>{v.cheer=true;v.x=M.x-1.8+i*1.6;v.z=M.z+4.6+(i===1?.6:0);v.g.rotation.y=Math.PI});
    player.position.set(M.x+.4,hgt(M.x+.4,M.z+5.4),M.z+5.4);player.rotation.y=Math.PI;S.act={T:{kind:'cheer'},k:'cheer',t:0,dur:3,pos:{x:M.x,y,z:M.z}};fw();SND('level')}},
  {d:3.6,a:V3(M.x+1,8,M.z+15),b:()=>V3(player.position.x+camOff.x,player.position.y+camOff.y,player.position.z+camOff.z),la:V3(M.x+.5,2.2,M.z),lb:()=>V3(player.position.x,player.position.y+.5,player.position.z),cap:'The mill turns again.'}],
  ()=>{running=true;VILL.forEach(v=>{v.cheer=false;vAnim(v,'Idle',{force:1})});banner('The mill turns again!','Bram will share 40 coins with you every morning','#FFD27A');showFinale()})}
function showFinale(){const n=Object.keys(S.seen).length,fr=Object.values(S.fr).reduce((a,b)=>a+b,0);
 $('fnBody').innerHTML=`<p>You mended the old mill on day ${S.day}. Bram will share 40 coins with you every morning, and the village has bread again.</p>
 <div class="wtStats"><span><b>${S.day}</b>days on the farm</span><span><b>${S.filled}</b>orders filled</span><span><b>${n}</b>things discovered</span><span><b>${fr}</b>friendship</span></div>
 <p>${S.day<=AUTUMN_DAYS?`Winter still comes on day ${AUTUMN_DAYS+1}. Keep the woodpile growing.`:'The farm is yours to enjoy.'}</p>`;openDlg('finale')}
$('fnGo').onclick=()=>closeDlg();
// the mill's daily share, and a friendlier dawn screen
const _ov=overnight;overnight=function(f){const r=_ov(f);if(S.mill>=4){S.coins+=40;r.msg+=' Bram left 40 coins from the mill.'}return r};
function fadeTxt(day,sub){$('fade').innerHTML=`<div class="fdT"><b>Day ${day}</b><small>${sub||''}</small></div>`}
function daySub(){const a=[S.day>AUTUMN_DAYS?'Winter':'Autumn'];if(S.weather==='rain')a.push('Rain today');else if(S.weather==='fog')a.push('A foggy morning');else a.push('Clear skies');if(marketDay(S.day)===S.day)a.push('Market day');return a.join(' · ')}
// prompts for villagers and the mill
EXTRA_T.push((R_,d2)=>{const mp={x:MILL.x+.4,z:MILL.z+2.6};if(d2(mp)>5.5)return;const st=S.mill||0,need=MSTAGE[st];
 if(st===0)R_({label:'The old mill stands still. Bram the miller might know about it',none:true});
 else if(st>=4)R_({label:'The mill is turning again',none:true});
 else{const ok=Object.keys(need.c).every(k=>S[k]>=need.c[k]);R_(ok?{kind:'mill',at:{x:MILL.x,z:MILL.z+1},label:`${need.verb} (${costTxt(need.c)})`,tool:4,cost:8}:{label:`${need.what} needs ${costTxt(need.c)}. You have ${haveTxt(need.c)}`,none:true})}});
EXTRA_T.push((R_,d2)=>{let b=null,bd=5.3;for(const v of VILL){const d=d2(v);if(d<bd){bd=d;b=v}}if(b)R_({kind:'talk',v:b,label:`Talk to ${b.name}`,tool:4})});
function tickMill(dt,time){if(S.mill>=4){MILLG.wheel.rotation.x-=dt*1.1;MILLG.gear.rotation.x+=dt*2.2;tickMill._t=(tickMill._t||0)-dt;if(tickMill._t<0){tickMill._t=.22;const y=hgt(MILL.x,MILL.z);emit({x:MILL.x+2.45+R(-.2,.2),y:y-.1,z:MILL.z+.2+R(-.9,.9)},3,['#DDEEFF','#B8D8F0','#FFFFFF'],{size:.07,up:2.2,spread:.2,sp:1.2,life:.7})}}
 else if(S.mill===3)MILLG.gear.rotation.x+=dt*.25}
function tickP8(dt,time){tickVill(dt,time);tickTalk(dt);tickTut(dt,time);tickMill(dt,time);crt.uniforms.tm.value=time;if(CINE.on)post.uniforms.wfog.value=Math.min(post.uniforms.wfog.value,-.9);
 if(TUT.on){const t=$('top');if(t){const r=t.getBoundingClientRect();$('tut').style.top=(r.bottom+8)+'px'}}}
