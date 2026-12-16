p='/home/user/demo/index.html';s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)
rep("""impact(t.g,tp,{punch:.3,shake:.08,stop:.035,ring:.9,col:'#E8C9A0'})""","""impact(t.g,tp,{punch:.3,shake:.08,stop:.035,ring:.9,col:'#E8C9A0',flash:false})""")
rep(""" const jm=Math.hypot(JOY.dx,JOY.dy);if(jm>.18){mx+=JOY.dx;mz+=JOY.dy}""",""" const jm=Math.hypot(JOY.dx,JOY.dy);let analog=0;if(jm>.18){mx+=JOY.dx;mz+=JOY.dy;analog=jm}if(PAD.m>.2){mx+=PAD.mx;mz+=PAD.mz;analog=Math.max(analog,Math.min(1,PAD.m))}""")
rep("""const sl=jm>.18&&!(keys.w||""","""const sl=analog&&!(keys.w||""")
rep("""?Math.min(1,.35+jm*.75):1;""","""?Math.min(1,.35+analog*.75):1;""")
rep("""if((HOLD.key||HOLD.mouse||HOLD.btn)&&running""","""if((HOLD.key||HOLD.mouse||HOLD.btn||HOLD.pad)&&running""")
rep("""const HOLD={key:false,mouse:false,btn:false};""","""const HOLD={key:false,mouse:false,btn:false,pad:false};""")
NEW=r"""
// ---------- juice for hits, mining, brambles, tall grass, animals you can pet, wildlife, controller ----------
let hitStop=0;const PUNCH=[],FLASH=[],RINGS=[];
function ownMats(g){g.traverse(c=>{if(c.isMesh)c.material=Array.isArray(c.material)?c.material.map(m=>m.clone()):c.material.clone()})}
function punch(g,a=.2){if(!g)return;let e=PUNCH.find(q=>q.g===g);if(!e){e={g,b:g.scale.clone()};PUNCH.push(e)}e.t=0;e.a=a}
function flash(g){if(!g)return;g.traverse(c=>{if(!c.isMesh)return;(Array.isArray(c.material)?c.material:[c.material]).forEach(m=>{if(!m.emissive)return;if(!m.userData.e0)m.userData.e0=[m.emissive.clone(),m.emissiveIntensity];
 m.emissive.setRGB(1,.9,.75);m.emissiveIntensity=.9;const f=FLASH.find(q=>q.m===m);if(f)f.t=.09;else FLASH.push({m,t:.09})})})}
const ringGeo=new THREE.RingGeometry(.74,1,28);
function ringFx(pos,size=1.3,col='#FFF2C8'){let r=RINGS.find(q=>q.t>=q.d);if(!r){if(RINGS.length>9)return;const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;scene.add(m);r={m,t:1,d:1};RINGS.push(r)}
 r.m.material.color.set(col);r.m.position.set(pos.x,groundY(pos.x,pos.z)+.1,pos.z);r.t=0;r.d=.3;r.s=size;r.m.visible=true}
const arcG=new THREE.Group();{const m=new THREE.Mesh(new THREE.RingGeometry(1.0,1.8,24,1,-Math.PI*.48,Math.PI*.96),new THREE.MeshBasicMaterial({color:0xF4FAFF,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;arcG.add(m);arcG.userData.m=m}scene.add(arcG);let arcT=1;
const hpb=document.createElement('div');hpb.id='hpb';document.body.appendChild(hpb);let hpT=0,hpPos=null;
function hpShow(pos,hp,max){hpPos=pos;hpT=1.4;hpb.innerHTML=Array.from({length:max},(_,i)=>`<i class="${i<hp?'f':i===hp?'hit':''}"></i>`).join('');hpb.style.opacity=1}
function impact(g,pos,o={}){hitStop=Math.max(hitStop,o.stop||.06);camShake=Math.max(camShake,o.shake||.12);if(g){punch(g,o.punch||.2);if(o.flash!==false)flash(g)}ringFx(pos,o.ring||1.3,o.col||'#FFF2C8');
 sparkle(pos,7,'#FFF8E0',{r:.15,h:.3,out:3.2,up:.6,life:.3,size:.13})}
function tickFx(dt){for(let i=PUNCH.length-1;i>=0;i--){const e=PUNCH[i];e.t+=dt;const k=Math.exp(-e.t*10)*Math.cos(e.t*42)*e.a;e.g.scale.set(e.b.x*(1+k*.7),e.b.y*(1-k),e.b.z*(1+k*.7));if(e.t>.5){e.g.scale.copy(e.b);PUNCH.splice(i,1)}}
 for(let i=FLASH.length-1;i>=0;i--){const f=FLASH[i];f.t-=dt;if(f.t<=0){f.m.emissive.copy(f.m.userData.e0[0]);f.m.emissiveIntensity=f.m.userData.e0[1];FLASH.splice(i,1)}}
 for(const r of RINGS){if(r.t>=r.d){r.m.visible=false;continue}r.t+=dt;const k=Math.min(1,r.t/r.d);r.m.scale.setScalar(r.s*(.25+.95*(1-(1-k)*(1-k))));r.m.material.opacity=.85*(1-k)}
 if(arcT<.22){arcT+=dt;const m=arcG.userData.m;m.material.opacity=.75*Math.max(0,1-arcT/.22);arcG.scale.setScalar(.85+arcT*1.2);arcG.position.copy(player.position).y+=.75}else arcG.userData.m.material.opacity=0;
 if(hpT>0){hpT-=dt;const q=scr({x:hpPos.x,y:hpPos.y+1.5,z:hpPos.z});hpb.style.transform=`translate(${q.x}px,${q.y}px) translate(-50%,-50%)`;if(hpT<.3)hpb.style.opacity=hpT/.3}}
function treeLands(t){const s=Math.sin(t.dir),c=Math.cos(t.dir);SND('thud',{x:t.x+s*2.5,z:t.z+c*2.5});camShake=Math.max(camShake,.38);hitStop=Math.max(hitStop,.05);
 for(const k of[1.2,2.4,3.6])emit({x:t.x+s*k,y:t.y+.15,z:t.z+c*k},12,['#D8C8A8','#C2B294','#E8DCC4'],{size:.22,up:1.3,spread:.9,g:2.2,life:1.2,sp:2.2});
 emit({x:t.x+s*3,y:t.y+.6,z:t.z+c*3},18,t.leaf||LEAFPAL.Green,{size:.13,up:2.6,spread:1.6,g:3,life:1.5,sp:2.4});ringFx({x:t.x+s*2.4,z:t.z+c*2.4},3,'#E8DCC4')}
// free ground for placing things
function placeFree(x0,x1,z0,z1,clear=1.1,tries=240){for(let i=0;i<tries;i++){const x=R(x0,x1),z=R(z0,z1);if(Math.abs(x-riverX(z))<RW+1.1||mtnH(x,z)>.35)continue;
 if(x>PX0-1.5&&x<PX0+COLS+1.5&&z>PZ0-1.5&&z<PZ0+ROWS+1.5)continue;if([HOUSE,FIRE,BIN,BOARD,WOOD,DOOR].some(P=>(x-P.x)**2+(z-P.z)**2<7))continue;
 let bad=false;for(const s of solids){if(s.gone||s.box)continue;if((x-s.x)**2+(z-s.z)**2<(Math.max(s.r,0)+clear)**2){bad=true;break}}if(bad||collide(x,z))continue;return{x,z}}return null}
// ---- mining: rocks with stone, copper and gold ----
const oreM={copper:mat('#E0834A',{roughness:.35,emissive:C('#7a2a08'),emissiveIntensity:.5}),gold:mat('#F8D648',{roughness:.3,emissive:C('#8a6200'),emissiveIntensity:.7})};
const RKD={stone:{hp:3,item:'stone',n:[1,2],col:['#B8B0A4','#8E867C','#D8D0C4','#6E665C'],xp:3,tint:'#B8B0A4'},copper:{hp:4,item:'copper',n:[1,2],col:['#E0834A','#B8B0A4','#8E867C','#FFB27A'],xp:6,tint:'#A39B8F'},gold:{hp:5,item:'gold',n:[1,2],col:['#F8D648','#B8B0A4','#FFF2A0','#8E867C'],xp:12,tint:'#958E86'}};
const ROCKS=[];
function makeRock(x,z,kind){const g=model(pick(['Rock_3','Rock_5']),kind==='stone'?R(.7,.95):R(.9,1.15),{center:true});g.userData.inner.traverse(c=>{if(c.isMesh)c.material=mat(RKD[kind].tint,{roughness:.95})});g.userData.inner.rotation.y=R(0,6.28);
 if(kind!=='stone')for(let i=0;i<6;i++){const a=i*1.1+R(0,.5),rr=R(.22,.4);const cr=mesh(G.ico0,oreM[kind],Math.cos(a)*rr,R(.3,.7),Math.sin(a)*rr,false);cr.scale.set(.09,.18,.09).multiplyScalar(R(.8,1.4));cr.rotation.set(R(-.7,.7),R(0,3),R(-.7,.7));g.add(cr)}
 ownMats(g);g.position.set(x,hgt(x,z)-.05,z);scene.add(g);const h=RKD[kind].hp;const r={x,z,kind,g,hp:h,max:h,alive:true,r:.55};ROCKS.push(r);solids.push(r);return r}
for(let i=0;i<13;i++){const p=placeFree(-20,4,-22.5,12,1.3);if(p&&p.x<riverX(p.z)-RW-1.2)makeRock(p.x,p.z,rnd()<.28?'copper':'stone')}
for(const k of['stone','stone','stone','copper','copper','copper','copper','copper','gold','gold','gold','gold']){const p=placeFree(QUARRY.x0+1,25,-23.2,QUARRY.z1-.8,1.1);if(p)makeRock(p.x,p.z,k)}
function hitRock(r,P){if(!r.alive)return;const K=RKD[r.kind],rp={x:r.x,y:hgt(r.x,r.z)+.5,z:r.z};r.hp--;SND('mine',rp);impact(r.g,rp,{punch:.22,shake:.16,col:r.kind==='gold'?'#FFE07A':'#FFF2C8'});
 emit(rp,14,K.col,{size:.15,up:4,spread:.5,sp:3});hpShow(rp,r.hp,r.max);
 if(r.hp>0)return;r.alive=false;r.gone=true;r.back=S.day+2;SND('crack',rp);hitStop=Math.max(hitStop,.1);camShake=.36;emit(rp,30,K.col,{size:.21,up:5.5,spread:.8,sp:4,life:1.3});ringFx(rp,2.3);
 setTimeout(()=>scene.remove(r.g),40);const n=K.n[0]+Math.floor(rnd()*(K.n[1]-K.n[0]+1))+(S.skill.mine.lv>=2&&r.kind==='stone'?1:0);S[K.item]+=n;
 popText(rp,`+${n} ${ITEMS[K.item].n[n>1?1:0]}`,ITEMS[K.item].c,true);fly(K.item,rp,n);if(discover(K.item))banner(`New mineral: ${jName(K.item)}`,'Added to your journal',ITEMS[K.item].c,icon(K.item,34));
 gainXP('mine',K.xp,rp);ev('mine');if(rnd()<(S.skill.mine.lv>=4?.2:.07))setTimeout(()=>gotFind('geode',rp),600)}
// ---- brambles that close off the old quarry on the far bank ----
const BRAMBLES=[];{const lm=['#4A5A2E','#3E4E2A','#56602F'],th=mat('#3A2620'),bm=mat('#8A2A4A',{roughness:.4});const pts=[];for(let z=-27;z<=QUARRY.z1;z+=1.05)pts.push([QUARRY.x0+R(-.15,.15),z]);for(let x=QUARRY.x0+1.05;x<=29.5;x+=1.05)pts.push([x,QUARRY.z1+R(-.15,.15)]);
 for(const[x,z]of pts){if(mtnH(x,z)>3.5)continue;const g=model(pick(['Bush_1','Bush_2']),R(1.1,1.4),{center:true});g.userData.inner.traverse(c=>{if(c.isMesh)c.material=mat(pick(lm),{roughness:.85})});g.userData.inner.rotation.y=R(0,6.28);
  for(let i=0;i<7;i++){const a=R(0,6.28);const c=mesh(G.cone,th,Math.cos(a)*.5,R(.3,1),Math.sin(a)*.5,false);c.scale.set(.04,.24,.04);c.rotation.set(Math.sin(a)*1.3,0,-Math.cos(a)*1.3);g.add(c)}
  for(let i=0;i<4;i++){const a=R(0,6.28);const b=mesh(G.sph,bm,Math.cos(a)*.48,R(.5,1),Math.sin(a)*.48,false);b.scale.setScalar(.065);g.add(b)}
  ownMats(g);g.position.set(x,hgt(x,z),z);scene.add(g);const b={x,z,g,hp:2,max:2,alive:true,r:.62};BRAMBLES.push(b);solids.push(b)}}
function hitBramble(b){b.hp--;const bp={x:b.x,y:hgt(b.x,b.z)+.6,z:b.z};impact(b.g,bp,{punch:.25,shake:.12,col:'#D8F0B0'});emit(bp,14,['#4A5A2E','#6E7A3E','#8A2A4A','#3A2620'],{size:.13,up:3.4,spread:.6});hpShow(bp,b.hp,b.max);
 if(b.hp>0)return;b.alive=false;b.gone=true;emit(bp,22,['#4A5A2E','#6E7A3E','#3E4E2A'],{size:.16,up:4,spread:.9,life:1.2});setTimeout(()=>scene.remove(b.g),40);SND('snip',bp);gainXP('forage',2,bp);
 if(!S.quarry){S.quarry=true;setTimeout(()=>{banner('The old quarry','Copper and gold glint in the rocks. Bring your pickaxe','#E0A860',icon('gold',34));SND('find')},500)}}
// ---- tall grass the sword can cut ----
const TUFTS=[];{const gm=['#9CA65A','#A7AE5C','#B3B062','#8F9C52'].map(h=>mat(h,{roughness:.95}));for(let k=0,tr=0;k<52&&tr<3000;tr++){const p=placeFree(-19,24,-22,11,1.4,1);if(!p||inQuarry(p.x,p.z)||inPen(p.x,p.z))continue;
 for(let j=0;j<3+Math.floor(rnd()*3);j++){const tx=p.x+R(-1,1),tz=p.z+R(-1,1);if(collide(tx,tz)||Math.abs(tx-riverX(tz))<RW+.8)continue;const g=model(pick(['Grass','Grass_2']),R(.6,.85),{center:true,shadow:false});const m=pick(gm);g.traverse(c=>{if(c.isMesh)c.material=m});
  g.rotation.y=R(0,6.28);g.position.set(tx,hgt(tx,tz)-.02,tz);scene.add(g);TUFTS.push({x:tx,z:tz,g,alive:true});k++}}}
function cutTuft(u){u.alive=false;u.g.visible=false;const tp={x:u.x,y:hgt(u.x,u.z)+.3,z:u.z};emit(tp,9,['#9CA65A','#B3B062','#C8C070','#7E8A48'],{size:.11,up:3,spread:.4,g:5,life:1.1});
 const r=rnd();if(r<.12){const k=S.skill.farm.lv>=2&&rnd()<.4?'carrot':'turnip';S.seeds[k]++;popText(tp,`+1 ${CROPS[k].name.toLowerCase()} seed`,'#E8D9B0');sparkle(tp,6);hud()}
 else if(r<.2){const c=2+Math.floor(rnd()*4);S.coins+=c;popText(tp,`+${c} coins`,'#F3B85A');flyCoins(tp,c);SND('coin')}
 else if(r<.24){S.energy=Math.min(100,S.energy+3);popText(tp,'Wild strawberries. +3 energy','#F28A8A')}}
function slash(P){const p=player.position,f={x:Math.sin(player.rotation.y),z:Math.cos(player.rotation.y)};let hit=0;arcG.rotation.y=player.rotation.y-Math.PI/2;arcT=0;
 for(const u of TUFTS){if(!u.alive)continue;const dx=u.x-p.x,dz=u.z-p.z,d=Math.hypot(dx,dz);if(d<2.2&&(dx*f.x+dz*f.z)/(d||1)>-.15){cutTuft(u);hit++}}
 for(const b of BRAMBLES){if(!b.alive)continue;const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);if(d<2.4&&(dx*f.x+dz*f.z)/(d||1)>.1){hitBramble(b);hit++}}
 if(hit){SND('snip',P);camShake=Math.max(camShake,.1)}if(hit>2)hitStop=Math.max(hitStop,.05)}
// ---- petting the farm animals ----
function petAnimal(a){const u=a.userData,ap={x:a.position.x,y:a.position.y,z:a.position.z};SND('pet',ap);if(u.type==='Cow'&&rnd()<.5)setTimeout(()=>SND('moo',ap),300);punch(a,.07);
 for(let i=0;i<3;i++)setTimeout(()=>popText({x:ap.x+R(-.4,.4),y:ap.y-.2+i*.25,z:ap.z},'♥','#FF8FA8',true),i*150);sparkle({x:ap.x,y:ap.y+1,z:ap.z},16,'#FFB0C4',{r:.6,h:.6,up:1,life:1.1});
 if(!u.petToday){u.petToday=true;u.love=Math.min(5,u.love+1);S.energy=Math.min(100,S.energy+5);ev('pet');setTimeout(()=>popText(ap,`${u.name} ${'♥'.repeat(u.love)}${'♡'.repeat(5-u.love)}  +5 energy`,'#FFC6D4'),500);
  if(u.love===2&&!S.giftTip){S.giftTip=1;setTimeout(()=>toast(`${u.name} trusts you now. Pet them each day and they may have a gift in the morning`,4.5),1200)}}
 else popText(ap,`${u.name} leans into your hand`,'#FFC6D4');
 if(u.gift){u.gift=false;setTimeout(()=>giveGift(a),700)}hud()}
function giveGift(a){const u=a.userData,gp={x:a.position.x,y:a.position.y+.6,z:a.position.z};
 if(u.type==='Cow'||u.type==='Alpaca'){const k=u.type==='Cow'?'milk':'wool';S[k]++;fly(k,gp,1);popText(gp,`${u.name} gives you a ${ITEMS[k].n[0]}`,'#FCEBD0',true);SND('find');if(discover(k))banner(`New: ${jName(k)}`,'Added to your journal',ITEMS[k].c,icon(k,34))}
 else{popText(gp,`${u.name} nudges something toward you`,'#FCEBD0',true);gotFind(u.type==='Horse'&&rnd()<.5?'shoe':rollFind(false),gp)}}
function nightWorld(){for(const r of ROCKS)if(!r.alive&&S.day>=r.back){r.alive=true;r.gone=false;r.hp=r.max=Math.max(1,RKD[r.kind].hp-(S.skill.mine.lv>=5?1:0));scene.add(r.g)}
 for(const u of TUFTS)if(!u.alive&&rnd()<.55){u.alive=true;u.g.visible=true}
 for(const a of sheep){const u=a.userData;if(u.petToday&&u.love>=2)u.gift=true;u.petToday=false}}
// ---- wildlife: rabbits, songbirds, a passing flock, butterflies, fireflies, ducks and jumping fish ----
const LIFE={bun:[],birds:[],flies:[],ducks:[],flock:[],flockT:12,fishT:5};
function bunny(){const g=new THREE.Group(),m=pick([mat('#9A7A5E'),mat('#B8A288'),mat('#7E6A5A')]),b=new THREE.Group();g.add(b);const body=mesh(G.sph,m,0,.17,0);body.scale.set(.17,.15,.22);b.add(body);
 const head=mesh(G.sph,m,0,.3,.17,false);head.scale.set(.11,.1,.11);b.add(head);for(const s of[-1,1]){const e=mesh(G.sph,m,s*.045,.44,.14,false);e.scale.set(.03,.11,.025);e.rotation.set(-.3,0,s*.18);b.add(e);
  const ey=mesh(G.sph,mat('#1A1410'),s*.065,.32,.25,false);ey.scale.setScalar(.022);b.add(ey)}const t=mesh(G.sph,mat('#F4EEE4'),0,.22,-.22,false);t.scale.setScalar(.065);b.add(t);g.userData.b=b;return g}
for(let i=0;i<10;i++){const p=placeFree(-19,24,-22,11,.9);if(!p)continue;const g=bunny();g.position.set(p.x,hgt(p.x,p.z),p.z);scene.add(g);LIFE.bun.push({g,hx:p.x,hz:p.z,x:p.x,z:p.z,tx:p.x,tz:p.z,fx:p.x,fz:p.z,ph:1,wait:R(0,2)})}
function birdMesh(col,breast,s=1){const g=new THREE.Group(),bm=mat(col),inner=new THREE.Group();g.add(inner);inner.scale.setScalar(s);const bd=mesh(G.sph,bm,0,.1,0,false);bd.scale.set(.07,.065,.11);inner.add(bd);
 const hd=mesh(G.sph,bm,0,.17,.08,false);hd.scale.setScalar(.05);inner.add(hd);if(breast){const br=mesh(G.sph,mat(breast),0,.09,.05,false);br.scale.set(.055,.05,.06);inner.add(br)}
 const bk=mesh(G.cone,mat('#E0A040'),0,.165,.14,false);bk.scale.set(.018,.05,.018);bk.rotation.x=Math.PI/2;inner.add(bk);const wings=[];for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(sd*.05,.12,0);const wm=mesh(G.box,bm,sd*.07,0,0,false);wm.scale.set(.14,.012,.08);w.add(wm);inner.add(w);wings.push([w,sd])}
 g.userData.w=wings;return g}
for(let i=0;i<11;i++){const p=placeFree(-19,24,-22,11,.6);if(!p)continue;const g=birdMesh(pick(['#7A5A44','#6A5A50','#8A6A4E']),rnd()<.5?'#D8704A':null);g.position.set(p.x,hgt(p.x,p.z),p.z);scene.add(g);LIFE.birds.push({g,x:p.x,z:p.z,py:hgt(p.x,p.z),mode:'ground',t:R(0,2),vx:0,vy:0,vz:0})}
for(let i=0;i<7;i++){const g=birdMesh('#4A4048',null,1.6);g.visible=false;scene.add(g);LIFE.flock.push(g)}
{const bfGeo=new THREE.PlaneGeometry(.17,.13);bfGeo.rotateX(-Math.PI/2);bfGeo.translate(.085,0,0);
 for(let i=0;i<16;i++){const p=placeFree(-18,23,-21,10,.3);if(!p)continue;const m=new THREE.MeshBasicMaterial({color:C(pick(['#F4F0E0','#F6D24A','#E8925A','#9FC8F0','#E8A8D8'])),side:THREE.DoubleSide});
  const g=new THREE.Group(),w=[];for(const sd of[-1,1]){const wm=new THREE.Mesh(bfGeo,m);wm.scale.x=sd;w.push([wm,sd]);g.add(wm)}scene.add(g);LIFE.flies.push({g,w,hx:p.x,hz:p.z,ph:R(0,10),sp:R(.35,.7),lx:p.x,lz:p.z})}}
const FF=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:C('#E8FF8A'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),44);FF.frustumCulled=false;scene.add(FF);
const FFD=[];for(let i=0;i<44;i++){let p=null;for(let t=0;t<40&&!p;t++){const x=R(-18,23),z=R(-21,11);if(!inClear(x,z)&&Math.abs(x-riverX(z))>RW+.3&&mtnH(x,z)<.3)p={x,z}}FFD.push(p||{x:0,z:0});FFD[i].ph=R(0,20)}
for(let i=0;i<3;i++){const g=new THREE.Group(),bm=mat(i?'#8A6A4E':'#F2EEE6'),bd=mesh(G.sph,bm,0,0,0,false);bd.scale.set(.15,.1,.24);g.add(bd);const hd=mesh(G.sph,mat(i?'#8A6A4E':'#2E6A4A'),0,.13,.17,false);hd.scale.setScalar(.08);g.add(hd);
 const bk=mesh(G.box,mat('#E8A040'),0,.12,.26,false);bk.scale.set(.05,.025,.07);g.add(bk);const tl=mesh(G.cone,bm,0,.05,-.24,false);tl.scale.set(.06,.1,.06);tl.rotation.x=-1.1;g.add(tl);scene.add(g);
 LIFE.ducks.push({g,z:R(-16,6),dir:rnd()<.5?1:-1,off:R(-1,1),sp:R(.25,.45)})}
const fish=mesh(G.sph,mat('#D8A070',{roughness:.4,metalness:.2}),0,-5,0,false);fish.scale.set(.06,.08,.2);scene.add(fish);let fishA=null;
const WATER=['#CFEAF5','#9FD0E8','#FFFFFF'];
function tickLife(dt,time,h,day){const pl=player.position;
 for(const b of LIFE.bun){if(b.ph<1){b.ph=Math.min(1,b.ph+dt/(b.fast?.2:.3));const k=b.ph;const x=b.fx+(b.tx-b.fx)*k,z=b.fz+(b.tz-b.fz)*k;b.g.position.set(x,hgt(x,z)+Math.sin(k*Math.PI)*(b.fast?.3:.18),z);b.g.userData.b.rotation.x=-Math.sin(k*Math.PI)*.35;if(b.ph>=1){b.x=b.tx;b.z=b.tz}continue}
  b.wait-=dt;const dx=b.x-pl.x,dz=b.z-pl.z,scared=Math.hypot(dx,dz)<3.4;
  if(b.wait<=0||(scared&&b.wait>.15)){let ang,dist;if(scared){ang=Math.atan2(dx,dz)+R(-.7,.7);dist=R(.75,1.05);b.fast=1;b.wait=R(.04,.12)}else{const hx=b.hx-b.x,hz=b.hz-b.z;ang=Math.hypot(hx,hz)>4?Math.atan2(hx,hz)+R(-.5,.5):R(0,6.28);dist=R(.35,.55);b.fast=0;b.wait=R(.5,3)}
   const tx=b.x+Math.sin(ang)*dist,tz=b.z+Math.cos(ang)*dist;if(!collide(tx,tz)&&Math.abs(tx-riverX(tz))>RW+.6){b.fx=b.x;b.fz=b.z;b.tx=tx;b.tz=tz;b.ph=0;b.g.rotation.y=ang}else b.wait=.1}
  else b.g.userData.b.rotation.x=Math.max(0,Math.sin(time*6+b.hx))**6*.25}
 for(const b of LIFE.birds){const g=b.g,W=g.userData.w;
  if(b.mode==='ground'){b.t-=dt;b.py=hgt(b.x,b.z);if(Math.hypot(b.x-pl.x,b.z-pl.z)<3.8){b.mode='fly';const a=Math.atan2(b.x-pl.x,b.z-pl.z)+R(-.5,.5);b.vx=Math.sin(a)*4.5;b.vz=Math.cos(a)*4.5;b.vy=3;g.rotation.y=a;if(Math.random()<.4)SND('bird',{x:b.x,y:1,z:b.z})}
   else{if(b.t<0){b.t=R(.4,1.6);if(rnd()<.5){const a=R(0,6.28),tx=b.x+Math.sin(a)*.3,tz=b.z+Math.cos(a)*.3;if(!collide(tx,tz)&&Math.abs(tx-riverX(tz))>RW+.5){b.x=tx;b.z=tz;g.rotation.y=a}}}
    g.rotation.x=Math.max(0,Math.sin(time*7+b.x*3))**8*.7;W.forEach(([w])=>w.rotation.z=0)}}
  else if(b.mode==='fly'){b.x+=b.vx*dt;b.z+=b.vz*dt;b.py+=b.vy*dt;b.vy+=dt*.8;g.rotation.x=-.35;W.forEach(([w,sd])=>w.rotation.z=sd*Math.sin(time*32)*1.1);
   if(b.py>11){const p=placeFree(-19,24,-22,11,.6,30);if(p&&Math.hypot(p.x-pl.x,p.z-pl.z)>7){b.mode='land';b.tx=p.x;b.tz=p.z;const a=R(0,6.28);b.x=p.x+Math.sin(a)*9;b.z=p.z+Math.cos(a)*9;b.py=hgt(p.x,p.z)+7;b.t=0;b.sx=b.x;b.sz=b.z;b.sy=b.py;g.rotation.y=Math.atan2(p.x-b.x,p.z-b.z)}}}
  else if(b.mode==='land'){b.t=Math.min(1,b.t+dt/2.6);const k=b.t,e=1-(1-k)*(1-k);b.x=b.sx+(b.tx-b.sx)*e;b.z=b.sz+(b.tz-b.sz)*e;b.py=b.sy+(hgt(b.tx,b.tz)-b.sy)*k;W.forEach(([w,sd])=>w.rotation.z=sd*Math.sin(time*(k>.8?14:26))*(k>.8?.5:1));g.rotation.x=0;if(k>=1){b.mode='ground';b.t=1}}
  g.position.set(b.x,b.py,b.z)}
 LIFE.flockT-=dt;if(LIFE.flockT<0&&day>.5){LIFE.flockT=R(22,40);LIFE.fz=pl.z-R(1,5);LIFE.fx=pl.x-24;LIFE.fd=rnd()<.5?1:-1;if(LIFE.fd<0)LIFE.fx=pl.x+24;LIFE.fon=1;SND('bird',{x:pl.x,y:5,z:pl.z})}
 if(LIFE.fon){LIFE.fx+=LIFE.fd*6.5*dt;LIFE.flock.forEach((g,i)=>{const r=Math.ceil(i/2),sd=i%2?1:-1;g.visible=true;g.position.set(LIFE.fx-LIFE.fd*r*.9,hgt(pl.x,pl.z)+4.8+Math.sin(time*2+i)*.1,LIFE.fz+sd*r*.7);g.rotation.y=LIFE.fd*Math.PI/2;g.userData.w.forEach(([w,s])=>w.rotation.z=s*Math.sin(time*9+i)*.9)});
  if(Math.abs(LIFE.fx-pl.x)>30){LIFE.fon=0;LIFE.flock.forEach(g=>g.visible=false)}}
 const lit=day>.5&&h>6.3;for(const f of LIFE.flies){f.g.visible=lit;if(!lit)continue;const t=time*f.sp+f.ph;const x=f.hx+Math.sin(t)*1.8+Math.sin(t*2.3)*.5,z=f.hz+Math.cos(t*.8)*1.5+Math.sin(t*1.7)*.4;f.g.position.set(x,hgt(x,z)+.65+Math.sin(time*2.6+f.ph)*.28,z);
  f.g.rotation.y=Math.atan2(x-f.lx,z-f.lz)-Math.PI/2;f.lx=x;f.lz=z;const fl=Math.sin(time*24+f.ph)*1.1;f.w.forEach(([w,sd])=>w.rotation.z=sd*fl)}
 const nf=sstep(19.2,20.5,h);for(let i=0;i<FFD.length;i++){const p=FFD[i],t=time*.5+p.ph,x=p.x+Math.sin(t*.7)*1.2,z=p.z+Math.cos(t*.53)*1.2,bl=Math.max(0,Math.sin(time*2.1+p.ph*3))**3;
  _d.position.set(x,hgt(x,z)+.5+Math.sin(t*1.3)*.35,z);_d.rotation.set(0,0,0);_d.scale.setScalar(nf*(.025+.035*bl));_d.updateMatrix();FF.setMatrixAt(i,_d.matrix)}FF.instanceMatrix.needsUpdate=true;
 for(const d of LIFE.ducks){d.z+=d.dir*d.sp*dt;if(d.z>8||d.z<-18)d.dir*=-1;const x=riverX(d.z)+d.off,x2=riverX(d.z+d.dir*.3)+d.off;d.g.position.set(x,-.55+.06+Math.sin(time*2+d.off*5)*.02,d.z);d.g.rotation.y=Math.atan2(x2-x,d.dir*.3);
  if(Math.random()<dt*.05&&Math.hypot(x-pl.x,d.z-pl.z)<12)SND('quack',d.g.position)}
 LIFE.fishT-=dt;if(!fishA&&LIFE.fishT<0){LIFE.fishT=R(4,9);const z=Math.max(-20,Math.min(10,pl.z+R(-7,7))),x=riverX(z)+R(-1,1);if(Math.hypot(x-pl.x,z-pl.z)<16){fishA={x,z,t:0,d:rnd()<.5?1:-1};emit({x,y:-.5,z},10,WATER,{size:.07,up:2.5,g:7,life:.7});SND('splash',{x,y:0,z})}}
 if(fishA){fishA.t+=dt/.85;const k=fishA.t;fish.position.set(fishA.x,-.6+Math.sin(Math.min(1,k)*Math.PI)*1.3,fishA.z+fishA.d*(k-.5)*1.4);fish.rotation.x=-fishA.d*(k-.5)*2.6;
  if(k>=1){emit({x:fishA.x,y:-.5,z:fishA.z+fishA.d*.7},14,WATER,{size:.08,up:3,g:7,life:.8});SND('splash',fish.position);ringFx({x:fishA.x,z:fishA.z+fishA.d*.7},1,'#CFEAF5');fish.position.y=-5;fishA=null}}}
// ---- PS5 (or any standard) controller ----
const PAD={btn:[],con:false,mx:0,mz:0,m:0,ny:false};
function pollPad(dt){const gs=navigator.getGamepads?navigator.getGamepads():[];let gp=null;for(const g of gs)if(g&&g.connected){gp=g;break}
 if(!gp){PAD.mx=PAD.mz=PAD.m=0;if(PAD.con){PAD.con=false;HOLD.pad=false}return}
 const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed),press=i=>b(i)&&!PAD.btn[i];
 let ax=gp.axes[0]||0,az=gp.axes[1]||0;if(b(14))ax=-1;if(b(15))ax=1;if(b(12))az=-1;if(b(13))az=1;const m=Math.hypot(ax,az);PAD.mx=m>.2?ax:0;PAD.mz=m>.2?az:0;PAD.m=m>.2?m:0;
 const menu=root=>{const bs=[...root.querySelectorAll('button:not([disabled])')].filter(e=>e.offsetParent!==null);if(!bs.length)return;let i=bs.indexOf(document.activeElement);const dn=press(13)||press(15)||(az>.6&&!PAD.ny),up=press(12)||press(14)||(az<-.6&&!PAD.ny);
  if(dn){i=(i+1)%bs.length;bs[i].focus()}else if(up){i=(i-1+bs.length)%bs.length;bs[i].focus()}else if(press(0)){if(i<0)bs[0].focus();else bs[i].click()}};
 if($('start').style.display!=='none'){if(PAD.con===false){}if(press(0)||press(9))$('go').click()}
 else if($('winter').style.display==='flex'){menu($('winter'));PAD.mx=PAD.mz=PAD.m=0}
 else if(S.boardOpen){if(press(1))closeBoard();else menu($('board'));PAD.mx=PAD.mz=PAD.m=0}
 else if(S.dlg){if(press(1)||press(3))closeDlg();else menu($(S.dlg));PAD.mx=PAD.mz=PAD.m=0}
 else{if(press(0)||press(7))act();HOLD.pad=b(0)||b(7);if(press(5))cycleTool(1);if(press(4))cycleTool(-1);if(press(2)&&S.tool===2)cycleSeed();if(press(3)||press(9))openDlg('journal')}
 PAD.ny=Math.abs(az)>.6;if(!PAD.con){PAD.con=true;if(running)toast('Controller on: left stick to move, Cross to use, L1 and R1 to switch tools, Triangle for the journal',5)}
 for(let i=0;i<gp.buttons.length;i++)PAD.btn[i]=b(i)}
addEventListener('gamepadconnected',()=>{PAD.btn=[]});
// ---- pixel-art icons ----
(async()=>{try{const jobs=[];for(const id of['axe','hoe','can','hand','pick','sword'])jobs.push(['t_'+id,ICON[id],44]);for(const k in SEEDCOL)jobs.push(['t_seeds_'+k,seedSvg(k),44]);
 for(const k of[...Object.keys(ITEMS),...Object.keys(FINDS),'coin','bolt','pile'])jobs.push([k,iconSvg(k),20]);
 const out=await Promise.all(jobs.map(([k,svg,vb])=>pixelate(svg,vb).then(u=>[k,u])));if(out.some(([,u])=>!u))return;out.forEach(([k,u])=>PIX[k]=u);
 renderHot();$('inv')._h=null;hud();const en=document.querySelector('#en svg');if(en)en.outerHTML=pxImg('bolt',16);const wp=document.querySelector('#wpile svg');if(wp)wp.outerHTML=pxImg('pile',16);
 document.documentElement.style.setProperty('--coinimg',`url(${PIX.coin})`);document.body.classList.add('pxok')}catch(e){}})();

// ---------- input ----------"""
rep("""
// ---------- input ----------""",NEW)
# css
rep("""</style>""","""img.px{image-rendering:crisp-edges;image-rendering:pixelated;display:block}
#hot button[hidden]{display:none}#hot img.px{width:48px;height:48px}
body.pxok .coin,body.pxok .coinf{background:var(--coinimg) center/100% 100% no-repeat;border:0;border-radius:0;image-rendering:pixelated}
#bag img.px,#inv img.px{display:inline-block;vertical-align:middle}
#hpb{position:fixed;left:0;top:0;display:flex;gap:2px;padding:3px;background:rgba(30,18,12,.88);border:2px solid #120A06;pointer-events:none;opacity:0;transition:opacity .15s;z-index:7}
#hpb i{width:9px;height:7px;background:#4A3428}#hpb i.f{background:#F3B85A;box-shadow:inset 0 -2px 0 #C07A2A}#hpb i.hit{background:#fff;animation:hpf .3s forwards}
@keyframes hpf{from{background:#fff}to{background:#4A3428}}
@media (pointer:coarse){#hot{gap:5px;padding:7px}#hot button{width:44px;height:44px}#hot img.px{width:32px;height:32px}}
</style>""")
open(p,'w').write(s);print('ok')
