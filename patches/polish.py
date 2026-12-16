import re,sys
P='/home/user/patch/'
src=open('/home/user/demo/index_v6pre.html').read()
def seg(n):return open(P+n).read()
def rep(a,b,cnt=1):
    global src
    k=src.count(a)
    if k!=cnt: sys.exit(f'count {k} for: {a[:80]}')
    src=src.replace(a,b)
def cut(start,end,new):
    """replace from line starting with start (inclusive) up to line starting with end (exclusive)"""
    global src
    i=src.index(start);j=src.index(end,i)
    src=src[:i]+new+src[j:]
# scripts + async boot
rep('<script src="three.min.js"></script>\n<script>\n{\n','<script src="three.min.js"></script>\n<script src="GLTFLoader.js"></script>\n<script src="SkeletonUtils.js"></script>\n<script src="assets.js"></script>\n<script>\nloadModels(p=>{const b=document.getElementById(\'go\');if(b)b.textContent=\'Loading… \'+Math.round(p*100)+\'%\'}).then(MODELS=>{\n')
rep('\n}\n</script>\n</body>','\n}).catch(e=>{const b=document.getElementById(\'go\');if(b)b.textContent=\'Could not load the models\';console.error(e)});\n</script>\n</body>')
# helpers before textures
rep('// ---------- textures (original, painted procedurally) ----------',seg('seg_helpers.js')+'// ---------- textures (original, painted procedurally) ----------')
# river rocks
rep("{const rm=W();rm.map=tex('stone.jpg',1.5);instanced(GL.rock,rocks,true,rm)}","{const RK={};rocks.forEach(a=>{const n=pick(['Rock_3','Rock_5','Rock_Moss_4','Rock_Moss_6']);(RK[n]=RK[n]||[]).push([a[0],a[1]-.5*a[4],a[2],a[3]*1.65,a[7],a[4]/a[3]*1.1])});for(const n in RK)instModel(n,RK[n],{pal:{},jit:.12})}")
cut('// ---------- forest (instanced, background) and choppable trees ----------','// choppable trees near the farm',seg('seg_forest.js'))
cut('function makeTree(x,z,kind)','[[-14,-10,',seg('seg_tree.js'))
cut('// ---------- cottage ----------','const smoke=[];',seg('seg_house.js')+'\n')
cut('// ---------- campfire, crate, plot fence, scarecrow ----------','// ---------- plot tiles ----------',seg('seg_fire.js')+'\n')
cut('// ---------- characters ----------','// ---------- game state ----------',seg('seg_chars.js')+seg('seg_tools.js'))
# leaf colours on chop, stump
rep("t.kind==='pine'?['#4E7A5C','#5E8458']:['#D29A3A','#C8742E','#9EA442']","t.leaf")
rep("const st=mesh(tcyl(.3,.34,.4,8,1.5),tmat('bark.jpg','#c0b09c'),t.x,t.y+.2,t.z);scene.add(st);","const st=model('TreeStump',.42,{center:true});st.position.set(t.x,t.y-.04,t.z);st.rotation.y=R(0,6.28);scene.add(st);")
# crops
i=src.index('function cropModel(t,add){');j=src.index('const ripe=t=>',i)
src=src[:i]+'''const CROPM={turnip:'cr_Beet_',carrot:'cr_Carrot_',pumpkin:'cr_Pumpkin_',golden:'cr_Pumpkin_'},CROPH={turnip:[.36,.5,.6],carrot:[.24,.4,.68],pumpkin:[.2,.3,.42],golden:[.2,.3,.46]};
const GOLDM={Orange:{color:C('#F6D24A'),emissive:C('#6a4a00'),emissiveIntensity:.5,roughness:.35}};
function cropModel(t,add){const ty=CROPS[t.type],f=t.crop/ty.grow;
 if(t.crop===0){for(const[a,b]of[[-.15,.1],[.12,-.08],[.05,.18]])add(G.sph,seedM,a,.12,b,.045,.045,.045);return}
 const st=t.crop>=ty.grow?4:f<.6?2:3;const o=model(CROPM[t.type]+st,CROPH[t.type][st-2],{center:true,mats:t.type==='golden'&&st===4?GOLDM:undefined});o.position.y=.09;o.rotation.y=(t.i*7+t.j*3)%6;t.g.add(o)}
'''+src[j:]
# forage props
i=src.index(' const g1=new THREE.Group();');j=src.index('protos.berries=g2;',i)+len('protos.berries=g2;')
src=src[:i]+''' const g1=new THREE.Group();for(const[x,z,s]of[[0,0,.34],[.2,.12,.24],[-.15,.17,.22]]){const m=model('cr_Mushroom_2',s,{center:true});m.position.set(x,0,z);m.rotation.y=x*9;g1.add(m)}protos.mushrooms=g1;
 const g2=model('BushBerries_1',.85,{center:true});protos.berries=g2;'''+src[j:]
# frame: farmer animation
i=src.index(' player.position.y=groundY(player.position.x,player.position.z)+(moving?');j=src.index('  if(AU)AU.update(dt,player.position)}',i)
src=src[:i]+''' player.position.y=groundY(player.position.x,player.position.z);
 {const u=player.userData;
  if(S.act){const A=S.act;A.t+=dt;const p=Math.min(1,A.t/A.dur);
   if(!A.anim){A.anim=1;const K={chop:'1H_Melee_Attack_Chop',dig:'2H_Melee_Attack_Chop',build:'1H_Melee_Attack_Chop',plant:'PickUp',harvest:'PickUp',water:'Use_Item',stack:'Interact',bin:'Interact',fire:'Interact',door:'Interact'}[A.k]||'Interact';
    anim(K,A.k==='build'?{dur:.75,force:1}:{once:true,dur:A.dur*(A.k==='chop'||A.k==='dig'?1.1:1),fade:.1})}
   ring.style.display='block';const v=player.position.clone();v.y+=2.5;v.project(camera);ring.style.left=((v.x+1)/2*innerWidth)+'px';ring.style.top=((1-v.y)/2*innerHeight)+'px';ring.style.setProperty('--p',(p*100).toFixed(1));
   if(p>=1){S.act=null;finishAct(A)}}
  else{ring.style.display='none';if(moving)anim('Running_A',{speed:.95});else anim('Idle')}
  u.mixer.update(dt);
  if(moving){const st=Math.floor(walkT/Math.PI);if(st!==frame._st){frame._st=st;SND('step')}}
'''+src[j:]
rep("if(u.cur===a&&!o.once)return;","if(u.cur===a&&!o.once&&!o.force)return;")
# dog + cows animation
rep("if(!collide(nx,nz)){dog.position.x=nx;dog.position.z=nz}dog.rotation.y=Math.atan2(dx,dz)}dog.position.y=groundY(dog.position.x,dog.position.z)}",
    "if(!collide(nx,nz)){dog.position.x=nx;dog.position.z=nz}dog.rotation.y=Math.atan2(dx,dz);beastAnim(dog,d>3.5?'run':'walk',d>3.5?1:1.4)}else beastAnim(dog,'idle');dog.position.y=groundY(dog.position.x,dog.position.z);dog.userData.mx.update(dt)}")
rep("s.rotation.y=Math.atan2(dx,dz)}s.position.y=hgt(s.position.x,s.position.z)});","s.rotation.y=Math.atan2(dx,dz);beastAnim(s,'walk',.8)}else beastAnim(s,'eat');s.position.y=hgt(s.position.x,s.position.z);u.mx.update(dt)});")
# moo instead of bleat
rep("o.type='sawtooth';o.frequency.setValueAtTime(300,t);o.frequency.linearRampToValueAtTime(260,t+.6);","o.type='sawtooth';o.frequency.setValueAtTime(118,t);o.frequency.linearRampToValueAtTime(96,t+1.1);")
rep("lfo.frequency.value=18;lg.gain.value=22;","lfo.frequency.value=5;lg.gain.value=3;")
rep("window.__game={S,","window.__game={camOff,anim,dog,sheep,HOUSE,MD,S,")
open('/home/user/demo/index.html','w').write(src)
print('ok',len(src))
