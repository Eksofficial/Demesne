// ---------- the old mine past the bridge, with three goblins ----------
var caveK=0;const inMine=(x,z,m=1)=>((x-MINE.x)/(8.6*m))**2+((z-MINE.z)/(6.6*m))**2<1;
const MINEG={g:new THREE.Group(),flames:[]};scene.add(MINEG.g);
{const y0=hgt(MINE.x,MINE.z),G2=MINEG.g;
 // dark rubble floor that follows the ground
 const fg=new THREE.CircleGeometry(1,56,0,Math.PI*2);fg.rotateX(-Math.PI/2);const pa=fg.attributes.position;
 for(let i=0;i<pa.count;i++){const x=MINE.x+pa.getX(i)*9.6,z=MINE.z+pa.getZ(i)*7.6;pa.setXYZ(i,x,hgt(x,z)+.05,z)}fg.computeVertexNormals();
 const fl=new THREE.Mesh(fg,tmat('dirt.jpg','#6E625A',{rep:4}));fl.receiveShadow=true;G2.add(fl);
 // rock walls: a tall back cliff with the tunnel, side walls, and a low front with a gap for the path in
 const wall=(x,z,h,r)=>{const o=model(pick(['Rock_3','Rock_5','Rock_Moss_4']),h,{center:true});o.position.set(x,hgt(x,z)-.25,z);o.rotation.y=R(0,6.28);o.scale.x*=R(1,1.4);G2.add(o);solids.push({x,z,r})};
 for(let a=0;a<Math.PI*2;a+=.2){const cx=Math.cos(a),sz=Math.sin(a);const x=MINE.x+cx*9.4,z=MINE.z+sz*7.4;
  if(Math.abs(a-Math.PI)<.5)continue; // the way in, facing the river
  const back=sz<-.35,front=sz>.2;wall(x,z,back?R(3.4,4.6):front?R(.45,.7):R(1.6,2.3)*(1-.5*Math.max(0,sz)),back?1.5:front?.55:1.1)}
 // the tunnel mouth in the back cliff
 const tz=MINE.z-6.3,ty=hgt(MINE.x,tz),wood=tmat('bark.jpg','#8A6A4E');
 const hole=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.6),new THREE.MeshBasicMaterial({color:0x0b0806}));hole.position.set(MINE.x,ty+1.3,tz-.1);G2.add(hole);
 [-1.3,1.3].forEach(dx=>{const o=mesh(G.box,wood,MINE.x+dx,ty+1.4,tz,true);o.scale.set(.32,2.9,.32);G2.add(o)});
 const lin=mesh(G.box,wood,MINE.x,ty+2.95,tz,true);lin.scale.set(3.3,.34,.4);G2.add(lin);
 // rails and a little cart
 const rail=tmat('planks.jpg','#7A5E44');for(let k=0;k<6;k++){const sl=mesh(G.box,rail,MINE.x,hgt(MINE.x,tz+1+k*.7)+.07,tz+1+k*.7,false);sl.scale.set(1.5,.08,.22);G2.add(sl)}
 {const c=model('mv_Cart',1.1,{center:true});c.position.set(MINE.x+2.4,hgt(MINE.x+2.4,MINE.z-2.6),MINE.z-2.6);c.rotation.y=.4;G2.add(c);solids.push({x:MINE.x+2.4,z:MINE.z-2.6,r:.9})}
 // torches on posts
 const fM=new THREE.MeshBasicMaterial({color:0xffb050});
 for(const[dx,dz]of[[-2.2,-5.2],[2.2,-5.2],[-6.6,.4],[5.8,2.2]]){const x=MINE.x+dx,z=MINE.z+dz,y=hgt(x,z);const p=mesh(G.box,wood,x,y+.8,z,true);p.scale.set(.14,1.6,.14);G2.add(p);
  const f=mesh(G.ico0,fM,x,y+1.75,z,false);f.scale.set(.13,.22,.13);G2.add(f);MINEG.flames.push(f)}
 MINEG.light=new THREE.PointLight(C('#FF9A48'),0,16,2);MINEG.light.position.set(MINE.x,y0+2.4,MINE.z-1.5);scene.add(MINEG.light);
 // ore worth fighting for
 for(const[k,dx,dz]of[['gold',-3.6,-3.6],['gold',4.4,-3.4],['gold',-1,-.6],['copper',-5.6,-1.2],['copper',6,0],['copper',1.8,2.4],['stone',-3.4,3]])makeRock(MINE.x+dx,MINE.z+dz,k)}
// goblins: small, green, quick and noisy. Three hits each with the sword
const GOBS=[];
function makeGob(hx,hz){const g=new THREE.Group();const body=rigged('vMage');body.traverse(c=>{if(/^(Spellbook|Spellbook_open|1H_Wand|2H_Staff|Mage_Hat)$/.test(c.name))c.visible=false;
  if(c.isMesh){c.material=(Array.isArray(c.material)?c.material:[c.material]).map(m=>{const k=m.clone();k.color=new THREE.Color('#C4FF8A');k.emissive=new THREE.Color('#2E5A16');return k});if(c.material.length===1)c.material=c.material[0]}});
 body.scale.setScalar(.72);g.add(body);let hb=null,hand=null;body.traverse(c=>{if(c.isBone&&c.name==='head')hb=c;if(c.name==='handslotr')hand=c});
 const skin=new THREE.MeshStandardMaterial({color:C('#7DAE54'),roughness:.8});
 if(hb)for(const s of[-1,1]){const e=new THREE.Mesh(G.cone,skin);e.scale.set(.16,.62,.16);e.rotation.z=s*-1.25;e.position.set(s*.62,.6,0);hb.add(e)}
 if(hand){const club=new THREE.Mesh(G.cyl,tmat('bark.jpg','#6E5038'));club.scale.set(.07,.7,.07);club.position.y=.3;const knob=new THREE.Mesh(G.ico0,tmat('bark.jpg','#5A402C'));knob.scale.setScalar(.15);knob.position.y=.68;hand.add(club,knob)}
 const mixer=new THREE.AnimationMixer(body),CL=clipsOf('Rogue_slim'),A={};for(const n of['Idle','Running_A','Walking_A','1H_Melee_Attack_Chop'])if(CL[n])A[n]=mixer.clipAction(CL[n]);
 const v={g,body,mixer,A,cur:'Idle',x:hx,z:hz,hx,hz,hp:3,max:3,alive:true,st:'idle',t:R(0,2),cd:0,kb:{x:0,z:0},die:0,chat:R(2,6)};
 if(A.Idle){A.Idle.play();mixer.update(Math.random()*2)}g.position.set(hx,hgt(hx,hz),hz);g.rotation.y=R(0,6.28);scene.add(g);GOBS.push(v);return v}
for(const[dx,dz]of[[-2.6,-2.2],[3,-1],[.4,1.8]])makeGob(MINE.x+dx,MINE.z+dz);
function gobReset(){for(const v of GOBS){v.hp=v.max;v.alive=true;v.st='idle';v.die=0;v.x=v.hx;v.z=v.hz;v.g.visible=true;v.g.rotation.set(0,R(0,6.28),0);v.g.scale.setScalar(1);vAnim(v,'Idle',{force:1})}S.gobClear=0}
function gobHit(v,P){if(!v.alive)return;const p=player.position;v.hp-=comboHit({x:v.x,y:hgt(v.x,v.z)+.7,z:v.z});const gp={x:v.x,y:hgt(v.x,v.z)+.6,z:v.z};
 SND('clang',gp);SND('gobhit',gp);impact(v.g,gp,{punch:.3,shake:.2,col:'#D8F0B0',stop:.08});emit(gp,10,['#86B85E','#5E8A3E','#E8E0C8'],{size:.1,up:3,spread:.4});hpShow(gp,Math.max(0,v.hp),v.max);
 const dx=v.x-p.x,dz=v.z-p.z,d=Math.hypot(dx,dz)||1;v.kb.x=dx/d*5;v.kb.z=dz/d*5;v.st='stun';v.t=.45;v.cd=Math.max(v.cd,.6);
 if(v.hp>0)return;v.alive=false;v.st='dead';v.die=0;SND('gobdie',gp);hitStop=Math.max(hitStop,.12);camShake=.3;sparkle(gp,24,'#E8F0C0',{r:.5,h:.8,up:1.2,life:1});gainXP('mine',15,gp);
 const c=20+Math.floor(rnd()*16);S.coins+=c;SND('coin');popText(gp,`+${c} pennies`,'#F3B85A',true);
 const loot=rnd()<.6?['gold',1]:['copper',2];S[loot[0]]=(S[loot[0]]||0)+loot[1];setTimeout(()=>popText({x:gp.x,y:gp.y+.4,z:gp.z},`+${loot[1]} ${loot[0]} ore`,loot[0]==='gold'?'#FFE07A':'#FFB27A'),300);hud();
 if(GOBS.every(g=>!g.alive)){S.gobClear=S.day;setTimeout(()=>{SND('level');banner('The old mine is clear','The goblins ran off. They tend to creep back after a couple of nights','#B9D4E8',icon('t_sword',48))},900)}}
EXTRA_T.push((R_,d2,p)=>{let b=null,bd=5.8;for(const v of GOBS){if(!v.alive)continue;const d=d2(v);if(d<bd){bd=d;b=v}}
 if(b)R_(S.sword?{kind:'goblin',v:b,at:b,label:'Fight the goblin',tool:6,cost:1}:{label:'A goblin! You have nothing to fight it with',none:true})});
let gobSeen=false;
function tickGobs(dt,time){const p=player.position;const inside=inMine(p.x,p.z,1.15);
 caveK+=((inMine(p.x,p.z,1.05)?1:0)-caveK)*Math.min(1,dt*2);window.__caveK=caveK;
 const fl=1+.18*Math.sin(time*13)+.1*Math.sin(time*7.7);MINEG.light.intensity=Math.max(0,1-Math.hypot(p.x-MINE.x,p.z-MINE.z)/26)*2.6*fl;MINEG.flames.forEach((f,i)=>{f.scale.y=.22*(1+.2*Math.sin(time*11+i*2));f.scale.x=f.scale.z=.13*(1+.12*Math.sin(time*9+i))});
 if(!gobSeen&&running&&Math.hypot(p.x-MINE.x,p.z-MINE.z)<16){gobSeen=true;banner('The old mine','Something small and green is moving in there. Your sword might come in handy','#9FD0E8');SND('gob',{x:MINE.x,y:1,z:MINE.z})}
 for(const v of GOBS){v.mixer.update(dt);
  if(v.st==='dead'){v.die+=dt;const k=Math.min(1,v.die/.4);v.g.rotation.x=-k*Math.PI/2*.9;if(v.die>1.2){const s=Math.max(0,1-(v.die-1.2)*2);v.g.scale.setScalar(s);if(s<=0)v.g.visible=false}continue}
  const dx=p.x-v.x,dz=p.z-v.z,d=Math.hypot(dx,dz);v.cd-=dt;v.chat-=dt;
  if(v.chat<0){v.chat=R(3,8);if(d<22)SND('gob',{x:v.x,y:1,z:v.z})}
  let mx=v.kb.x*dt,mz=v.kb.z*dt;v.kb.x*=Math.exp(-dt*8);v.kb.z*=Math.exp(-dt*8);
  if(v.st==='stun'){v.t-=dt;if(v.t<=0)v.st='chase'}
  else if(v.st==='wind'){v.t-=dt;v.g.rotation.y=Math.atan2(dx,dz);if(v.t<=0){v.st='chase';v.cd=1.3;
    if(d<1.7&&running&&!CINE.on){S.energy=Math.max(0,S.energy-6);SND('hurt',p);camShake=Math.max(camShake,.25);popText({x:p.x,y:p.y+.2,z:p.z},'-6 energy','#FF8A7A');
     const k=d||1;const nx=p.x+dx/k*1.1,nz=p.z+dz/k*1.1;if(!collide(nx,nz)){p.x=nx;p.z=nz}hud();
     if(S.energy<=0){fading=true;$('fade').style.opacity=1;setTimeout(()=>{const ex=MINE.x-12.5,ez=MINE.z;p.set(ex,hgt(ex,ez),ez);S.energy=20;hud();$('fade').style.opacity=0;fading=false;toast('You stumbled out of the mine, worn out. Rest a little before going back',4)},700)}}}}
  else{const aggro=running&&!CINE.on&&(inside||d<7)&&d<13;
   if(aggro){v.st='chase';if(d<1.25&&v.cd<=0){v.st='wind';v.t=.5;vAnim(v,'1H_Melee_Attack_Chop',{once:1,force:1,speed:1.1});SND('gob',{x:v.x,y:1,z:v.z})}
    else if(d>1.1){const sp=2.7;mx+=dx/d*sp*dt;mz+=dz/d*sp*dt;v.g.rotation.y=Math.atan2(dx,dz);if(v.cur!=='Running_A')vAnim(v,'Running_A',{speed:1.25})}else if(v.cur!=='Idle'&&v.st!=='wind')vAnim(v,'Idle')}
   else{v.st='idle';v.t-=dt;const hx=v.hx-v.x,hz=v.hz-v.z,hd=Math.hypot(hx,hz);
    if(hd>.4){mx+=hx/hd*1.4*dt;mz+=hz/hd*1.4*dt;v.g.rotation.y=Math.atan2(hx,hz);if(v.cur!=='Walking_A')vAnim(v,'Walking_A')}
    else{if(v.cur!=='Idle')vAnim(v,'Idle');if(v.t<0){v.t=R(2,5);v.hx=MINE.x+R(-4,4);v.hz=MINE.z+R(-3,3)}}}}
  let nx=v.x+mx,nz=v.z+mz;if(!inMine(nx,nz,.9)){const a=Math.atan2(nz-MINE.z,nx-MINE.x);nx=MINE.x+Math.cos(a)*8.6*.89;nz=MINE.z+Math.sin(a)*6.6*.89}
  for(const o of GOBS)if(o!==v&&o.alive){const ox=nx-o.x,oz=nz-o.z,od=Math.hypot(ox,oz);if(od<.8&&od>0){nx+=ox/od*(.8-od)*.5;nz+=oz/od*(.8-od)*.5}}
  v.x=nx;v.z=nz;v.g.position.set(nx,hgt(nx,nz),nz);
  const pd=Math.hypot(p.x-nx,p.z-nz);if(pd<.75&&pd>0){const nx2=nx+(p.x-nx)/pd*.75,nz2=nz+(p.z-nz)/pd*.75;if(!collide(nx2,nz2)){p.x=nx2;p.z=nz2}}}}
