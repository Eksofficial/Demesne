p='/home/user/demo/index.html';s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)
rep("""const TOOLN=['axe','hoe','seeds','watering can','hands'];""","""const TOOLN=['axe','hoe','seeds','watering can','hands','pickaxe','sword'];""")
rep(""" let best=null,bd=4;for(const t of choppable){if(!t.alive)continue;const d=d2(t);if(d<bd){bd=d;best=t}}
 if(best){const dir=new THREE.Vector3(best.x-p.x,0,best.z-p.z).normalize();if(dir.dot(f)>.2||bd<1.4)R_({kind:'tree',t:best,label:'Chop the tree',tool:0,cost:S.skill.wood.lv>=3?2:4})}""",
""" const near=(list,max,pos=a=>a)=>{let b=null,bd=max;for(const a of list){if(a.alive===false)continue;const d=d2(pos(a));if(d<bd){bd=d;b=a}}return b?[b,bd]:null};
 const ahead=(o,bd,lim)=>{const dx=o.x-p.x,dz=o.z-p.z,l=Math.hypot(dx,dz)||1;return (dx*f.x+dz*f.z)/l>.2||bd<lim};
 {const n=near(choppable,4);if(n&&ahead(n[0],n[1],1.4))R_({kind:'tree',t:n[0],label:'Chop the tree',tool:0,cost:S.skill.wood.lv>=3?2:4})}
 {const n=near(ROCKS,3.4);if(n&&ahead(n[0],n[1],1.7)){const r=n[0];R_({kind:'rock',r,label:r.kind==='stone'?'Mine the rock':`Mine the ${r.kind} ore`,tool:5,cost:S.skill.mine.lv>=3?2:3})}}
 {const n=near(BRAMBLES,3.6);if(n)R_(S.sword?{kind:'bramble',b:n[0],label:'Hack through the brambles',tool:6,cost:1}:{label:'Thick brambles. Something sharp would cut through',none:true})}
 if(S.sword){const n=near(TUFTS,2.8);if(n)R_({kind:'grass',u:n[0],label:'Cut the tall grass',tool:6,cost:0})}
 {const n=near(sheep,3.6,a=>a.position);if(n){const a=n[0],u=a.userData;R_({kind:'pet',a,label:u.gift?`${u.name} has something for you`:u.petToday?`Pet ${u.name} again`:`Pet ${u.name}`,tool:4})}}""")
rep("""function actKind(T){if(T.kind==='tree')return'chop';""","""function actKind(T){if(T.kind==='tree')return'chop';if(T.kind==='rock')return'mine';if(T.kind==='bramble'||T.kind==='grass')return'slash';""")
rep("""const DUR={chop:1.05,dig:.95,plant:.75,harvest:.8,water:1.1,bin:.7,fire:1.6,door:.5,stack:1.2,build:2.6};
const REPEAT={tree:1,tile:1,spot:1};""","""const DUR={chop:1.05,dig:.95,plant:.75,harvest:.8,water:1.1,bin:.7,fire:1.6,door:.5,stack:1.2,build:2.6,mine:.95,slash:.55,pet:1.1};
const REPEAT={tree:1,tile:1,spot:1,rock:1,bramble:1,grass:1};""")
rep(""" const face=T.t||T.s||""",""" if(T.kind==='tree'){realize(T.t);T.t.max=Math.max(T.t.max||0,T.t.hp)}
 if(T.kind==='pet'){const a=T.a,u=a.userData;u.hold=2.8;a.rotation.y=Math.atan2(player.position.x-a.position.x,player.position.z-a.position.z);beastAnim(a,'headlow')}
 const face=T.t||T.s||T.r||T.b||T.u||(T.a&&T.a.position)||""")
rep(""" if(k==='water')SND('water',S.act.pos,DUR.water);""",""" if(k==='slash')setTimeout(()=>SND('slash',S.act&&S.act.pos),180);
 if(k==='water')SND('water',S.act.pos,DUR.water);""")
# tree hits: chunky
rep("""if(T.kind==='tree'){const t=T.t;t.hp--;t.shake=.4;SND('chop',P);emit({x:t.x,y:t.y+.9,z:t.z},10,['#C89A6A','#E8C9A0','#8B5A3A'],{size:.08,up:3.5,spread:.4});""",
"""if(T.kind==='tree'){const t=T.t;t.hp--;t.shake=.45;SND('chop',P);const hp={x:t.x,y:t.y+.9,z:t.z};impact(t.g,hp,{punch:.1,shake:.16});hpShow(hp,t.hp,t.max||3);
  emit(hp,16,['#C89A6A','#E8C9A0','#8B5A3A','#F4DEC0'],{size:.15,up:4.2,spread:.4,sp:3.2,life:1.1});""")
rep("""  if(t.hp<=0){t.alive=false;t.dir=player.rotation.y;SND('fall',P);camShake=.3;""","""  if(t.hp<=0){t.alive=false;t.landed=false;t.dir=player.rotation.y;SND('fall',P);camShake=.3;hitStop=.1;""")
rep("""   setTimeout(()=>{fly('logs',{x:t.x,y:t.y,z:t.z},n);emit({x:t.x+Math.sin(t.dir)*2,y:t.y+.3,z:t.z+Math.cos(t.dir)*2},18,['#C8742E','#D29A3A','#8a6a50'],{size:.09,up:2.5,spread:2,life:1.2})},700);""",
"""   setTimeout(()=>fly('logs',{x:t.x,y:t.y,z:t.z},n),900);""")
rep(""" if(T.kind==='bin'){const v=bagValue();""",""" if(T.kind==='rock')hitRock(T.r,P);
 if(A.k==='slash')slash(P);
 if(T.kind==='pet')petAnimal(T.a);
 if(T.kind==='bin'){const v=bagValue();""")
# dig and harvest a bit chunkier too
rep("""  if(!t.tilled){t.tilled=true;SND('dig',P);emit(tp,12,['#7a5a40','#9a7a5e','#5e4430'],{size:.08,up:3});gainXP('farm',1)}""",
"""  if(!t.tilled){t.tilled=true;SND('dig',P);impact(t.g,tp,{punch:.3,shake:.08,stop:.035,ring:.9,col:'#E8C9A0'});emit(tp,16,['#7a5a40','#9a7a5e','#5e4430'],{size:.13,up:3.4,sp:2.6});gainXP('farm',1)}""")
rep("""  if(sp.kind==='dig'){SND('dig',P);emit(sP,16,""","""  if(sp.kind==='dig'){SND('dig',P);impact(null,sP,{shake:.12,stop:.05,ring:1});emit(sP,16,""")
# bridge gives the sword
rep("""banner('The bridge is mended','The far bank is open: more forage, and old ruins to dig','#8FD18A');""","""banner('The bridge is mended','The far bank is open: more forage, and old ruins to dig','#8FD18A');
  S.sword=true;renderHot();banner('You found an old sword under the planks','Swing it at brambles and tall grass. It is tool 7','#B9D4E8',icon('t_sword',48));setTimeout(()=>{SND('find');sparkle(player.position,30,'#CFE6FF',{r:.6,h:2,up:1.3,life:1.4,size:.1})},3300);""")
open(p,'w').write(s);print('ok')
