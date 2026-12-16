p='/home/user/demo/index.html';s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)
# items, finds, skills, journal, dailies
rep(""" mushrooms:{n:['mushroom','mushrooms'],p:14,c:'#C8443A'},berries:{n:['blackberry punnet','blackberry punnets'],p:10,c:'#6A2E66'},nuts:{n:['hazelnut','hazelnuts'],p:11,c:'#A87442'}};""",
""" mushrooms:{n:['mushroom','mushrooms'],p:14,c:'#C8443A'},berries:{n:['blackberry punnet','blackberry punnets'],p:10,c:'#6A2E66'},nuts:{n:['hazelnut','hazelnuts'],p:11,c:'#A87442'},
 stone:{n:['stone','stones'],p:5,c:'#A8A098'},copper:{n:['copper ore','copper ore'],p:22,c:'#D9824A'},gold:{n:['gold nugget','gold nuggets'],p:60,c:'#F6D24A'},
 milk:{n:['jug of milk','jugs of milk'],p:24,c:'#F4F0E6'},wool:{n:['bundle of wool','bundles of wool'],p:30,c:'#E8DCC8'}};""")
rep(""" seed:{n:'Golden seed',r:2,p:0},heart:{n:'Heartwood',r:1,p:90,wood:1}};""",""" seed:{n:'Golden seed',r:2,p:0},heart:{n:'Heartwood',r:1,p:90,wood:1},geode:{n:'Crystal geode',r:1,p:85,wood:1}};""")
rep("""Object.assign(S,{turnips:0,carrots:0,goldens:0,mushrooms:0,berries:0,nuts:0,finds:{},""","""Object.assign(S,{turnips:0,carrots:0,goldens:0,mushrooms:0,berries:0,nuts:0,stone:0,copper:0,gold:0,milk:0,wool:0,sword:false,quarry:false,finds:{},""")
rep(""" skill:{farm:{lv:1,xp:0},wood:{lv:1,xp:0},forage:{lv:1,xp:0}},""",""" skill:{farm:{lv:1,xp:0},wood:{lv:1,xp:0},forage:{lv:1,xp:0},mine:{lv:1,xp:0}},""")
rep(""" forage:{n:'Foraging',c:'#C77BD0',perk:['','Blackberries give more energy','More forage every morning','An extra dig spot every morning','Rare finds turn up twice as often']}};""",
""" forage:{n:'Foraging',c:'#C77BD0',perk:['','Blackberries give more energy','More forage every morning','An extra dig spot every morning','Rare finds turn up twice as often']},
 mine:{n:'Mining',c:'#9FB4C8',perk:['','An extra stone from every rock','Mining tires you less','Geodes turn up three times as often','Rocks break one hit sooner']}};""")
rep("""const JOUR=[['Crops',['turnips','carrots','pumpkins','goldens']],['Forage',['mushrooms','berries','nuts']],['Wood',['logs','heart']],""","""const JOUR=[['Crops',['turnips','carrots','pumpkins','goldens']],['Forage',['mushrooms','berries','nuts']],['Wood',['logs','heart']],['Minerals',['stone','copper','gold','geode']],['Animals',['milk','wool']],""")
rep("""['sell','Earn {n} coins at the crate',80,160]];""","""['sell','Earn {n} coins at the crate',80,160],['mine','Break {n} rocks',3,5],['pet','Pet {n} animals',2,4]];""")
# orders: a stone order for the mason
rep("""const CLIENTS=['Mrs. Penhallow at the inn','The miller by the weir','Tobias the cooper','The schoolhouse stove','Old Wren on the hill','The chapel bake sale'];""","""const CLIENTS=['Mrs. Penhallow at the inn','The miller by the weir','Tobias the cooper','The schoolhouse stove','Old Wren on the hill','The chapel bake sale','Ada the mason'];""")
rep(""" const O=[[{[crop]:a},1.5,0,1],[{logs:l},1.8,0,1],[{turnips:t,mushrooms:m},1.6,30,2],[{berries:b,nuts:n},1.7,20,1]];
 S.orders=O.map(([need,mul,plus,st],i)=>({who:pick(i),need,reward:pay(need,mul,plus),st,due}))}""",""" const O=[[{[crop]:a},1.5,0,1],[{logs:l},1.8,0,1],[{turnips:t,mushrooms:m},1.6,30,2],[{berries:b,nuts:n},1.7,20,1],[S.quarry&&rnd()<.6?{stone:ri(4,7),copper:ri(2,4)}:{stone:ri(6,10)},1.8,10,1]];
 S.orders=O.map(([need,mul,plus,st],i)=>({who:i===4?'Ada the mason':pick(i),need,reward:pay(need,mul,plus),st,due}))}""")
rep(""" return{energyPenalty:short*20,msg}}""",""" nightWorld();return{energyPenalty:short*20,msg}}""")
# sounds
rep("""  step:()=>{const t=ctx.currentTime;""","""  mine:p=>{const d=at(p),t=ctx.currentTime;tone(d,t,1900+Math.random()*300,.18,.35,'triangle',1500);tone(d,t,2900,.08,.15,'square',2400);burst(d,t,.1,'bandpass',3200,2,.6);burst(d,t+.01,.22,'lowpass',420,.7,.5)},
  crack:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,.45,'lowpass',700,.7,1.1,.004);for(let i=0;i<5;i++)tone(d,t+.03+i*.05,1200+Math.random()*1400,.1,.12,'triangle',900);tone(d,t,80,.35,.7,'sine',45)},
  slash:p=>{const d=at(p),t=ctx.currentTime;const b=burst(d,t,.22,'bandpass',900,1.6,.7,.02);b.frequency.exponentialRampToValueAtTime(4200,t+.2)},
  snip:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,.12,'highpass',2600,.8,.45);burst(d,t+.04,.1,'bandpass',1400,1.2,.3)},
  thud:p=>{const d=at(p),t=ctx.currentTime;tone(d,t,70,.5,.9,'sine',38);burst(d,t,.5,'lowpass',240,.8,1.1,.004);burst(d,t+.03,.35,'bandpass',900,.7,.35)},
  pet:p=>{const d=at(p),t=ctx.currentTime;tone(d,t,660,.16,.09,'sine',760);tone(d,t+.12,880,.22,.09,'sine',990);tone(d,t+.26,1175,.4,.07,'sine');burst(d,t,.5,'lowpass',300,.7,.25,.1)},
  moo:p=>{const d=at(p),t=ctx.currentTime;const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(150,t);o.frequency.linearRampToValueAtTime(110,t+.9);const f=filt('lowpass',420,2),g=ctx.createGain();o.connect(f);f.connect(g);g.connect(d);env(g,t,.15,.35,1);o.start(t);o.stop(t+1.2)},
  splash:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,.35,'bandpass',1500,.7,.5,.005);burst(d,t+.02,.25,'highpass',3500,.7,.2)},
  quack:p=>{const d=at(p),t=ctx.currentTime;for(let i=0;i<2;i++){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(520,t+i*.16);o.frequency.exponentialRampToValueAtTime(380,t+i*.16+.1);const f=filt('bandpass',1100,3),g=ctx.createGain();o.connect(f);f.connect(g);g.connect(d);env(g,t+i*.16,.01,.3,.12);o.start(t+i*.16);o.stop(t+i*.16+.2)}},
  step:()=>{const t=ctx.currentTime;""")
# frame: hit stop, no dog, animals hold still when petted, tree landing, new ticks
rep("""function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const time=now/1000;""","""function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;const time=now/1000;pollPad(dt);if(hitStop>0){hitStop-=dt;dt*=.05}""")
rep("""const K={chop:'1H_Melee_Attack_Chop',dig:'2H_Melee_Attack_Chop',build:'1H_Melee_Attack_Chop',plant:'PickUp',""","""const K={chop:'1H_Melee_Attack_Chop',mine:'1H_Melee_Attack_Chop',slash:'1H_Melee_Attack_Slice_Horizontal',pet:'Interact',dig:'2H_Melee_Attack_Chop',build:'1H_Melee_Attack_Chop',plant:'PickUp',""")
rep(""" // dog follows
 {const b=player.position,dx=b.x-.9-dog.position.x,dz=b.z+.9-dog.position.z,d=Math.hypot(dx,dz);if(d>1.6){const sp=Math.min(d-1.4,5*dt);const nx=dog.position.x+dx/d*sp,nz=dog.position.z+dz/d*sp;if(!collide(nx,nz)){dog.position.x=nx;dog.position.z=nz}dog.rotation.y=Math.atan2(dx,dz);beastAnim(dog,d>3.5?'run':'walk',d>3.5?1:1.4)}else beastAnim(dog,'idle');dog.position.y=groundY(dog.position.x,dog.position.z);dog.userData.mx.update(dt)}
 // sheep wander
 sheep.forEach(s=>{const u=s.userData;u.wait-=dt;if(u.wait<0){u.tx=-15+R(-2.5,2.5);u.tz=-4+R(-4.5,4.5);u.wait=R(4,9)}""",
""" // farm animals wander the paddock, and stand still while you pet them
 sheep.forEach(s=>{const u=s.userData;if(u.gift&&Math.random()<dt*2)sparkle({x:s.position.x,y:s.position.y+1.2,z:s.position.z},1,'#FFD0DC',{r:.4,h:.4,life:1});
  if(u.hold>0){u.hold-=dt;if(u.hold<=0)beastAnim(s,'idle');s.position.y=hgt(s.position.x,s.position.z);u.mx.update(dt);return}
  u.wait-=dt;if(u.wait<0){u.tx=PEN.x+R(-2.8,2.8);u.tz=PEN.z+R(-4,4);u.wait=R(4,9)}""")
rep("""  if(!t.alive&&t.g.visible){t.fall=Math.min(1,t.fall+dt*1.3);const a=t.fall*t.fall*Math.PI/2;t.g.rotation.set(Math.cos(t.dir)*a,0,-Math.sin(t.dir)*a,'YXZ');
   if(t.fall>=1){t.g.scale.multiplyScalar(.9);if(t.g.scale.x<.05)t.g.visible=false}}});""",
"""  if(t.g&&!t.alive&&t.g.visible){t.fall=Math.min(1,t.fall+dt*1.3);const a=t.fall*t.fall*Math.PI/2;t.g.rotation.set(Math.cos(t.dir)*a,0,-Math.sin(t.dir)*a,'YXZ');
   if(t.fall>=1&&!t.landed){t.landed=true;treeLands(t)}
   if(t.fall>=1&&(t.lt=(t.lt||0)+dt)>.5){t.g.scale.multiplyScalar(.88);if(t.g.scale.x<.05){t.g.visible=false;t.lt=0}}}});""")
rep(""" choppable.forEach(t=>{if(t.shake>0){t.shake-=dt;t.g.rotation.z=""",""" choppable.forEach(t=>{if(t.shake>0&&t.g){t.shake-=dt;t.g.rotation.z=""")
rep(""" tickParts(dt);tickPops(dt);tickBanner(dt);tickFlies(dt);""",""" tickParts(dt);tickPops(dt);tickBanner(dt);tickFlies(dt);tickFx(dt);tickLife(dt,time,h,day);""")
rep("""const a=camShake*.25;camera.position.x+=(Math.random()-.5)*a;camera.position.y+=(Math.random()-.5)*a}""","""const a=Math.min(.5,camShake)*.7;camera.position.x+=(Math.random()-.5)*a;camera.position.y+=(Math.random()-.5)*a}""")
# regrow resets landing; wild trees keep their model once made
rep("""if(t.stump){scene.remove(t.stump);t.stump=null}t.g.visible=true;""","""if(t.stump){scene.remove(t.stump);t.stump=null}t.landed=false;t.lt=0;t.g.visible=true;""")
# input: 7 tools, the sword only once you have it
rep("""const cycleTool=d=>setTool((S.tool+d+5)%5);""","""const cycleTool=d=>{const n=S.sword?7:6;setTool((S.tool+d+n)%n)};""")
rep(""" if(k>='1'&&k<='5'){if(k==='3'&&S.tool===2)cycleSeed();else setTool(+k-1)}});""",""" if(k>='1'&&k<='7'){if(k==='7'&&!S.sword)return;if(k==='3'&&S.tool===2)cycleSeed();else setTool(+k-1)}});""")
rep("""window.__game={scene,camera,camOff,anim,dog,sheep,""","""window.__game={scene,camera,camOff,anim,sheep,ROCKS,BRAMBLES,TUFTS,realize,mtnH,PEN,hitRock,slash,petAnimal,renderHot,""")
rep("""Tip: pick a tool, walk up to something and hold Space or click. Sparkles mean something to find""","""Tip: pick a tool, walk up to something and hold Space or click. A controller works too""")
open(p,'w').write(s);print('ok')
