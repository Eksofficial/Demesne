// ===== p24: the deep mine — floors 2 to 5, bats and rock crabs =====
ITEMS.amethyst={n:['amethyst','amethysts'],p:90,c:'#B48AE0'};if(S.amethyst===undefined)S.amethyst=0;JOUR.find(j=>j[0]==='Minerals')[1].push('amethyst');JTOTAL++;MILES[MILES.length-1][0]=JTOTAL;
NEWICON.amethyst=`<path d="M10 2 L16 8 L13 18 L7 18 L4 8z" fill="#B48AE0"/><path d="M10 2 L10 18 M4 8 L16 8 M7 18 L10 8 L13 18" stroke="#7A4EB0" stroke-width=".8" fill="none"/>`;
oreM.gem=mat('#B48AE0',{roughness:.25,emissive:C('#4a1a7a'),emissiveIntensity:.8});
RKD.gem={hp:6,item:'amethyst',n:[1,2],col:['#B48AE0','#8E867C','#E0C8FF','#6E665C'],xp:18,tint:'#8E867C'};
if(S.mineDeep===undefined)S.mineDeep=1;if(S.deepChest===undefined)S.deepChest=0;
const MFL={f:1,rocks:[],foes:[],deco:new THREE.Group(),down:null,up:null,chest:null,last:null};scene.add(MFL.deco);
const MR1=ROCKS.filter(r=>inMine(r.x,r.z,1));
const LADP={x:MINE.x+4.6,z:MINE.z+2.6},ARRP={x:MINE.x-5.6,z:MINE.z+.2},UPP={x:MINE.x-6.6,z:MINE.z+1.4};
function ladderMesh(){const g=new THREE.Group(),wm=mat('#7A5A3A'),hm=mat('#120C0A',{roughness:1});const hole=mesh(new THREE.CircleGeometry(.75,20),hm,0,.03,0,false);hole.rotation.x=-Math.PI/2;g.add(hole);
 for(const sx of[-.28,.28]){const r=mesh(tbox(.07,1.9,.07),wm,sx,.55,0);r.rotation.x=-.25;g.add(r)}for(let i=0;i<5;i++){const y=-.25+i*.36;const r=mesh(tbox(.6,.05,.05),wm,0,y,-y*.25+.06);g.add(r)}return g}
MFL.down=ladderMesh();MFL.down.visible=false;scene.add(MFL.down);MFL.up=ladderMesh();MFL.up.visible=false;scene.add(MFL.up);
const torch=new THREE.PointLight(C('#FFB070'),0,11,1.6);scene.add(torch);
const deepEl=document.createElement('div');deepEl.id='deepfx';document.body.appendChild(deepEl);
const placeAt=(o,p)=>{o.position.set(p.x,hgt(p.x,p.z),p.z)};
function setDownLadder(p){MFL.downP=p;placeAt(MFL.down,p);MFL.down.visible=true}
function refreshSurfaceLadder(){if(MFL.f===1){if(S.mineCleared||S.mineDeep>1)setDownLadder(LADP);else MFL.down.visible=false;MFL.up.visible=false}}
refreshSurfaceLadder();
// ---- hiding and showing the surface level of the mine ----
function hideSurface(){for(const r of MR1){r._s={alive:r.alive,gone:r.gone,vis:r.g.visible};r.alive=false;r.gone=true;r.g.visible=false}
 for(const v of GOBS){v._s={alive:v.alive,st:v.st,die:v.die,vis:v.g.visible,hp:v.hp};v.alive=false;v.st='dead';v.die=99;v.g.visible=false}}
function showSurface(){for(const r of MR1){if(!r._s)continue;r.alive=r._s.alive;r.gone=r._s.gone;r.g.visible=r._s.vis;r._s=null}
 for(const v of GOBS){if(!v._s)continue;v.alive=v._s.alive;v.st=v._s.st;v.die=v._s.die;v.hp=v._s.hp;v.g.visible=v._s.vis;if(v.alive)v.g.scale.setScalar(1);v._s=null}}
function clearFloor(){for(const r of MFL.rocks){scene.remove(r.g);const i=ROCKS.indexOf(r);if(i>=0)ROCKS.splice(i,1);const j=solids.indexOf(r);if(j>=0)solids.splice(j,1)}MFL.rocks=[];
 for(const f of MFL.foes){scene.remove(f.g);const j=solids.indexOf(f);if(j>=0)solids.splice(j,1)}MFL.foes=[];while(MFL.deco.children.length)MFL.deco.remove(MFL.deco.children[0]);
 if(MFL.chest){scene.remove(MFL.chest.g);const j=solids.indexOf(MFL.chest);if(j>=0)solids.splice(j,1);MFL.chest=null}}
const FLCOL=['','','#6FD8C8','#F2B860','#B48AE0','#F8D648'];
function freeSpot(minD=1.3){for(let t=0;t<80;t++){const x=MINE.x+R(-7.2,7.2),z=MINE.z+R(-5.4,5.4);if(!inMine(x,z,.82))continue;if(Math.hypot(x-ARRP.x,z-ARRP.z)<2.4||Math.hypot(x-UPP.x,z-UPP.z)<1.6)continue;
 if([...MFL.rocks,...MFL.foes].some(o=>Math.hypot(o.x-x,o.z-z)<minD))continue;return{x,z}}return null}
function buildFloor(f){clearFloor();const n=8+f;const ks=[];for(let i=0;i<n;i++){const u=Math.random();ks.push(f>=4&&u<.12?'gem':f>=3&&u<.3?'gold':u<.62?'copper':'stone')}if(f>=4&&!ks.includes('gem'))ks[0]='gem';
 for(const k of ks){const p=freeSpot(1.4);if(!p)continue;const r=makeRock(p.x,p.z,k);if(S.pickT>1){r.hp=r.max=Math.max(1,r.hp-1)}MFL.rocks.push(r)}
 if(f<5&&MFL.rocks.length){const cands=MFL.rocks.filter(r=>r.kind!=='gem');const r=pick(cands.length?cands:MFL.rocks);r.ladder=1}
 const cm=mat(FLCOL[f],{emissive:C(FLCOL[f]),emissiveIntensity:.9,roughness:.3});for(let i=0;i<16;i++){const p=freeSpot(.6);if(!p)continue;const c=mesh(G.ico0,cm,p.x,hgt(p.x,p.z)+.08,p.z,false);c.scale.set(.07,R(.14,.28),.07);c.rotation.set(R(-.5,.5),R(0,3),R(-.5,.5));MFL.deco.add(c)}
 for(let i=0;i<f;i++){const p=freeSpot(2);if(p)MFL.foes.push(makeBat(p.x,p.z))}for(let i=0;i<f-2;i++){const p=freeSpot(2);if(p)MFL.foes.push(makeCrab(p.x,p.z))}
 if(f===5){const p={x:MINE.x+5.4,z:MINE.z-2.2};const g=model('mv_Crate',.75,{center:true});placeAt(g,p);g.rotation.y=-.5;scene.add(g);const gl=new THREE.PointLight(C('#F8D648'),1.4,4,2);gl.position.y=.9;g.add(gl);MFL.chest={x:p.x,z:p.z,r:.6,g};solids.push(MFL.chest)}
 MFL.down.visible=false;MFL.up.visible=true;placeAt(MFL.up,UPP)}
function goFloor(f,why){if(fading)return;fading=true;const fd=$('fade');fd.innerHTML=`<div class="fdT"><b>${f===1?'The old mine':`Mine floor ${f}`}</b><small>${f===1?'Back up into the daylight':f===5?'The deepest seam':'Deeper and darker'}</small></div>`;fd.style.opacity=1;SND('door',player.position);
 setTimeout(()=>{const from=MFL.f;MFL.f=f;if(f===1){clearFloor();if(from>1)showSurface();refreshSurfaceLadder();const p={x:LADP.x-1.4,z:LADP.z};player.position.set(p.x,hgt(p.x,p.z),p.z)}
  else{gobSeen=true;if(from===1)hideSurface();buildFloor(f);player.position.set(ARRP.x,hgt(ARRP.x,ARRP.z),ARRP.z);player.rotation.y=Math.PI/2;if(f>S.mineDeep){S.mineDeep=f}}
  MFL.last={x:player.position.x,z:player.position.z};camera.position.copy(player.position).add(camOff);camera.lookAt(player.position);
  setTimeout(()=>{fd.style.opacity=0;fading=false;if(f>1)banner(`Mine floor ${f}`,f===5?'Something glints at the back of the cave':'Break rocks to find the ladder down. Mind the bats',FLCOL[f]);if(why)toast(why,4)},500)},650)}
function leaveDeepNow(){if(MFL.f===1)return;clearFloor();showSurface();MFL.f=1;refreshSurfaceLadder();MFL.up.visible=false}
// ---- the creatures ----
const batM=mat('#3E3046',{roughness:.7}),wingM=new THREE.MeshStandardMaterial({color:C('#5A4466'),roughness:.8,side:THREE.DoubleSide}),eyeM=mat('#FFD27A',{emissive:C('#FFB040'),emissiveIntensity:1.2});
function makeBat(x,z){const g=new THREE.Group(),b=new THREE.Group();g.add(b);b.add(mesh(G.sph,batM,0,0,0));b.children[0].scale.set(.2,.18,.22);
 for(const s of[-1,1]){const e=mesh(G.cone,batM,s*.09,.17,.02);e.scale.set(.05,.12,.05);b.add(e);const ey=mesh(G.sph,eyeM,s*.07,.04,.18,false);ey.scale.setScalar(.035);b.add(ey);
  const wp=new THREE.Group();wp.position.set(s*.16,.02,0);const w=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.55,.12),new THREE.Vector2(.42,-.1),new THREE.Vector2(.25,-.04),new THREE.Vector2(.1,-.14)])),wingM);w.rotation.x=-Math.PI/2;w.scale.x=s;wp.add(w);b.add(wp);b['w'+s]=wp}
 g.position.set(x,hgt(x,z)+1.6,z);scene.add(g);return{type:'bat',g,b,x,z,y:1.6,hp:2,max:2,alive:true,st:'hover',t:R(0,3),cd:0,ph:R(0,6),hx:x,hz:z,kb:{x:0,z:0}}}
const crabM=mat('#7A6A5C',{roughness:.9}),legM=mat('#5A4A3E');
function makeCrab(x,z){const g=new THREE.Group();const shell=model('Rock_5',.5,{center:true});shell.traverse(c=>{if(c.isMesh)c.material=crabM});g.add(shell);const legs=new THREE.Group();g.add(legs);
 for(const s of[-1,1]){for(let i=0;i<3;i++){const l=mesh(tbox(.42,.05,.05),legM,s*.32,.12,-.18+i*.18);l.rotation.z=s*.5;legs.add(l)}const c=mesh(G.sph,legM,s*.22,.16,.42);c.scale.set(.12,.08,.16);legs.add(c)}
 for(const s of[-1,1]){const e=mesh(G.sph,eyeM,s*.08,.42,.28,false);e.scale.setScalar(.04);legs.add(e)}legs.visible=false;
 g.position.set(x,hgt(x,z),z);scene.add(g);const f={type:'crab',g,shell,legs,x,z,r:.5,hp:4,max:4,alive:true,st:'sleep',t:0,cd:0,kb:{x:0,z:0}};solids.push(f);return f}
function foeHit(f){if(!f.alive)return;const fp={x:f.x,y:(f.type==='bat'?f.y:0)+hgt(f.x,f.z)+.3,z:f.z};f.hp-=comboHit(fp);SND('clang',fp);impact(f.g,fp,{punch:.3,shake:.18,stop:.07,col:f.type==='bat'?'#E0C8FF':'#FFF2C8'});
 emit(fp,10,f.type==='bat'?['#5A4466','#3E3046','#E0C8FF']:['#7A6A5C','#B8B0A4','#5A4A3E'],{size:.09,up:3,spread:.3});hpShow(fp,Math.max(0,f.hp),f.max);
 const p=player.position,dx=f.x-p.x,dz=f.z-p.z,d=Math.hypot(dx,dz)||1;f.kb.x=dx/d*5;f.kb.z=dz/d*5;f.st=f.type==='bat'?'back':'stun';f.t=.6;if(f.type==='crab'){f.legs.visible=true}
 if(f.hp>0)return;f.alive=false;f.gone=true;f.die=0;SND('crack',fp);camShake=.28;hitStop=Math.max(hitStop,.1);sparkle(fp,22,f.type==='bat'?'#E0C8FF':'#FFF2C8',{r:.4,h:.6,up:1.2,life:1});gainXP('mine',f.type==='bat'?6:10,fp);
 if(f.type==='crab'){const k=MFL.f>=4&&Math.random()<.4?'gold':'copper',n=1+Math.floor(Math.random()*2);S[k]+=n;popText(fp,`+${n} ${ITEMS[k].n[n>1?1:0]}`,ITEMS[k].c,true);fly(k,fp,n)}else{const c=6+Math.floor(Math.random()*8);S.coins+=c;popText(fp,`+${c} pennies`,'#F3B85A');flyCoins(fp,c)}hud()}
function hurtPlayer(n,from){const p=player.position;S.energy=Math.max(0,S.energy-n);SND('hurt',p);camShake=Math.max(camShake,.25);popText({x:p.x,y:p.y+.2,z:p.z},`-${n} energy`,'#FF8A7A');
 const dx=p.x-from.x,dz=p.z-from.z,k=Math.hypot(dx,dz)||1,nx=p.x+dx/k*1,nz=p.z+dz/k*1;if(!collide(nx,nz)&&inMine(nx,nz,.95)){p.x=nx;p.z=nz}hud();
 if(S.energy<=0){S.energy=20;goFloor(1,'You were worn out and climbed back up. Rest a little before going deeper')}}
function tickFoes(dt,time){const p=player.position;for(const f of MFL.foes){
  if(!f.alive){f.die+=dt;const s=Math.max(0,1-f.die*2.5);f.g.scale.setScalar(s);if(f.type==='bat')f.g.position.y-=dt*2;if(s<=0)f.g.visible=false;continue}
  const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz);f.cd-=dt;let mx=f.kb.x*dt,mz=f.kb.z*dt;f.kb.x*=Math.exp(-dt*7);f.kb.z*=Math.exp(-dt*7);
  if(f.type==='bat'){const flap=Math.sin(time*22+f.ph)*.9;f.b.w1.rotation.z=flap;f.b['w-1'].rotation.z=-flap;
   if(f.st==='hover'){f.t+=dt;const tx=f.hx+Math.cos(f.t*.9+f.ph)*1.6,tz=f.hz+Math.sin(f.t*1.3+f.ph)*1.2;mx+=(tx-f.x)*dt*1.5;mz+=(tz-f.z)*dt*1.5;f.y+=(1.7-f.y)*dt*2;if(d<6.5&&f.cd<=0){f.st='swoop';SND('whoosh',{x:f.x,y:1,z:f.z})}}
   else if(f.st==='swoop'){const sp=3.6;if(d>.1){mx+=dx/d*sp*dt;mz+=dz/d*sp*dt}f.y+=(.95-f.y)*dt*3;if(d<.75){hurtPlayer(4,f);f.st='back';f.t=1.3;f.cd=2.2}else if(d>9)f.st='hover'}
   else{f.t-=dt;if(d>.1){mx-=dx/d*2.4*dt;mz-=dz/d*2.4*dt}f.y+=(1.9-f.y)*dt*2;if(f.t<=0){f.st='hover';f.hx=f.x;f.hz=f.z;f.cd=Math.max(f.cd,1)}}
   f.g.rotation.y=Math.atan2(dx,dz)}
  else{if(f.st==='sleep'){if(d<3.2){f.st='chase';f.legs.visible=true;SND('crack',{x:f.x,y:.4,z:f.z});emit({x:f.x,y:hgt(f.x,f.z)+.3,z:f.z},12,['#7A6A5C','#B8B0A4'],{size:.08,up:2})}}
   else if(f.st==='stun'){f.t-=dt;if(f.t<=0)f.st='chase'}
   else if(f.st==='wind'){f.t-=dt;if(f.t<=0){f.st='chase';f.cd=1.6;if(d<1.4)hurtPlayer(7,f)}}
   else{if(d<1.2&&f.cd<=0){f.st='wind';f.t=.55;SND('gob',{x:f.x,y:.5,z:f.z})}else if(d>1){mx+=dx/d*2.1*dt;mz+=dz/d*2.1*dt}f.g.rotation.y=Math.atan2(dx,dz)}
   f.shell.position.y=f.st==='sleep'?0:.12+Math.abs(Math.sin(time*14))*.03;f.legs.children.forEach((l,i)=>{if(i<6)l.rotation.x=f.st==='sleep'?0:Math.sin(time*16+i)*.4})}
  let nx=f.x+mx,nz=f.z+mz;if(!inMine(nx,nz,.88)){nx=f.x;nz=f.z}
  if(f.type==='crab'){for(const o of[...MFL.rocks])if(o.alive&&Math.hypot(nx-o.x,nz-o.z)<1){nx=f.x;nz=f.z}if(Math.hypot(nx-p.x,nz-p.z)<.75){nx=f.x;nz=f.z}}
  f.x=nx;f.z=nz;f.g.position.set(f.x,hgt(f.x,f.z)+(f.type==='bat'?f.y+Math.sin(time*5+f.ph)*.06:0),f.z)}}
// ---- hooks into the action system ----
REPEAT.foe=1;
{const _ak=actKind;actKind=function(T){if(T.kind==='foe')return'slash';return _ak(T)}}
{const _sl=slash;slash=function(P){_sl(P);if(MFL.f===1)return;const p=player.position,f={x:Math.sin(player.rotation.y),z:Math.cos(player.rotation.y)};let hit=0;
 for(const o of MFL.foes){if(!o.alive)continue;const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);if(d<2.6&&(dx*f.x+dz*f.z)/(d||1)>-.2){foeHit(o);hit++}}if(hit)SND('snip',P)}}
EXTRA_T.push((R_,d2)=>{if(MFL.f>1){let b=null,bd=5.6;for(const o of MFL.foes){if(!o.alive||(o.type==='crab'&&o.st==='sleep'))continue;const d=d2(o);if(d<bd){bd=d;b=o}}
  if(b)R_(S.sword?{kind:'foe',f:b,at:b,label:b.type==='bat'?'Fight the bat':'Fight the rock crab',tool:6,cost:1}:{label:'You need a sword down here',none:true})}
 if(MFL.down.visible&&MFL.downP&&d2(MFL.downP)<2.3)R_({kind:'mladder',dir:1,at:MFL.downP,label:`Climb down to floor ${MFL.f+1}`,tool:4});
 if(MFL.f>1&&d2(UPP)<2.3)R_({kind:'mladder',dir:-1,at:UPP,label:'Climb back up to the old mine',tool:4});
 if(MFL.chest&&d2(MFL.chest)<2.2)R_(S.deepChest?{label:'The old chest is empty now',none:true}:{kind:'mchest',at:MFL.chest,label:'Open the old chest',tool:4})});
function useLadder(dir){if(dir>0&&MFL.f===1&&!S.sword){toast('It’s pitch dark down there. Better bring a sword');return}goFloor(dir>0?MFL.f+1:1)}
function openChest(){if(S.deepChest)return;S.deepChest=1;S.gold+=4;S.amethyst+=3;S.coins+=400;SND('find');const cp={x:MFL.chest.x,y:hgt(MFL.chest.x,MFL.chest.z)+.6,z:MFL.chest.z};sparkle(cp,40,'#F8D648',{r:.6,h:1.4,up:1.6,life:1.6,size:.11});ringFx(cp,2.4,'#FFE07A');
 banner('The deep seam','An old miner’s chest: 400 pennies, 4 gold ore and 3 amethysts','#F8D648',icon('amethyst',34));discover('amethyst');hud()}
{const _fh=window.__fh;let lk=0;window.__fh=(dt,time)=>{if(_fh)_fh(dt,time);
 if(MFL.f>1){tickFoes(dt,time);const p=player.position;torch.position.set(p.x,p.y+2.2,p.z);torch.intensity=1.5;
  if(!inMine(p.x,p.z,.93)&&MFL.last&&!fading){p.x=MFL.last.x;p.z=MFL.last.z;if((lk+=dt)>1.5){lk=0;toast('The only way out is the ladder')}}else MFL.last={x:p.x,z:p.z};
  for(const r of MFL.rocks)if(r.ladder&&!r.alive&&!MFL.down.visible){setDownLadder({x:r.x,z:r.z});SND('find',{x:r.x,y:.5,z:r.z});sparkle({x:r.x,y:hgt(r.x,r.z)+.4,z:r.z},26,FLCOL[MFL.f],{r:.5,h:1,up:1.2,life:1.3});banner('A ladder down!',`It leads to floor ${MFL.f+1}`,FLCOL[MFL.f])}}
 else{torch.intensity=0;if(!MFL.down.visible&&S.mineCleared)refreshSurfaceLadder()}
 deepEl.style.opacity=MFL.f>1?String(.32+.08*(MFL.f-2)):'0'}}
{const _sv=saveGame;saveGame=function(q){if(MFL.f===1)return _sv(q);const keep=MFL.rocks.slice();MFL.rocks.forEach(r=>{const i=ROCKS.indexOf(r);if(i>=0)ROCKS.splice(i,1)});showSurface();
 let res;try{res=_sv(q)}finally{hideSurface();ROCKS.push(...keep)}return res}}
{const _sp=sleep;sleep=function(f){if(MFL.f>1)leaveDeepNow();return _sp(f)}}
