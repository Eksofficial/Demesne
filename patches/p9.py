import re,sys
P='/home/user/demo/index.html'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit(f'count {c}!={n} for: {a[:90]}')
    s=s.replace(a,b)
# ---- crops: pumpkin -> cabbage, carrot -> parsnip (internal keys stay) ----
R("harvest pumpkins","harvest cabbages")
R("Turnips are quick, carrots pay more, pumpkins pay most.","Turnips are quick, parsnips pay more, cabbages pay most.")
R("Hollins End Farm, early autumn. Grow turnips, carrots and pumpkins,","Hollins End Farm, autumn in the year 1340. Grow turnips, parsnips and cabbages,")
R("{id:'seeds',name:'Pumpkin seeds'}","{id:'seeds',name:'Seeds'}")
R("{id:'can',name:'Watering can'}","{id:'can',name:'Watering pot'}")
R("SEEDCOL={turnip:'#D9C6E6',carrot:'#EE8A2C',pumpkin:'#E07B2A'","SEEDCOL={turnip:'#D9C6E6',carrot:'#E6D7A8',pumpkin:'#8DB65A'")
R("pumpkins:{n:['pumpkin','pumpkins'],p:40,c:'#E07B2A'},carrots:{n:['carrot','carrots'],p:28,c:'#EE8A2C'}","pumpkins:{n:['cabbage','cabbages'],p:40,c:'#8DB65A'},carrots:{n:['parsnip','parsnips'],p:28,c:'#E6D7A8'}")
R("goldens:{n:['golden pumpkin','golden pumpkins']","goldens:{n:['golden cabbage','golden cabbages']")
R("berries:{n:['blackberry punnet','blackberry punnets']","berries:{n:['basket of blackberries','baskets of blackberries']")
R("name:'Carrot',col:'#EE8A2C'","name:'Parsnip',col:'#E6D7A8'")
R("name:'Pumpkin',col:'#E07B2A'","name:'Cabbage',col:'#8DB65A'")
R("name:'Golden pumpkin'","name:'Golden cabbage'")
R("banner('A golden pumpkin!','It sells for 400 coins'","banner('A golden cabbage!','It sells for 400 pennies'")
R("'Carrot seeds in the shop'","'Parsnip seeds in the shop'")
R("'The copper can waters three crops at once'","'The copper pot waters three crops at once'")
R("'The copper watering can'","'The copper watering pot'")
R("<b>Copper watering can</b>","<b>Copper watering pot</b>")
# crop models: recolour the pumpkin model into a cabbage head and the carrot into a parsnip
R("const GOLDM={","const CROPMAT={pumpkin:{Orange:'#A9CB78'},golden:{Orange:'#A9CB78'},carrot:{LightOrange:'#E9DDB2'}};\nconst GOLDM={")
R("mats:t.type==='golden'&&st===4?GOLDM:undefined","mats:t.type==='golden'&&st===4?GOLDM:CROPMAT[t.type]")
# icons
R("""if(['pumpkins','goldens'].includes(k))b=`<ellipse cx="10" cy="12" rx="8" ry="6" fill="${col}"/><path d="M10 6v-3" stroke="#6E5236" stroke-width="2"/><path d="M6 8q4 5 0 9M14 8q-4 5 0 9" stroke="#0002" fill="none"/>`;""",
  """if(['pumpkins','goldens'].includes(k))b=`<circle cx="10" cy="11" r="7.5" fill="${k==='goldens'?col:'#5E8E3A'}"/><circle cx="10" cy="11" r="5" fill="${col}"/><path d="M10 6v10M10 11l-4-3M10 11l4-3M10 14l-3-2M10 14l3-2" stroke="#0003" stroke-width="1" fill="none"/>`;""")
R("""b=`<path d="M3 8h9" stroke="#E8DCC8" stroke-width="2.5"/><path d="M11 6h6v5q-3 4-6 0z" fill="#E8DCC8"/>`""",
  """b=`<path d="M10 3 L17 9 Q16 16 10 18 Q4 16 3 9 Z" fill="#B9BEC4"/><path d="M10 5v12M10 6l-5 4M10 6l5 4M10 7l-3 8M10 7l3 8" stroke="#7E848C" stroke-width="1" fill="none"/>`""")
R("""else if(k==='marble')b=`<circle cx="10" cy="10" r="6.5" fill="#6FB7C9"/><path d="M6 8q4 4 8-1" stroke="#E86A4A" stroke-width="2" fill="none"/>""",
  """else if(k==='marble')b=`<circle cx="10" cy="10" r="6.5" fill="#B5774A"/><path d="M6 8q4 4 8-1" stroke="#8A5232" stroke-width="2" fill="none"/>""")
R("""else if(k==='penny')b=`<circle cx="10" cy="10" r="7" fill="#C8CCD2"/><circle cx="10" cy="10" r="5" fill="none" stroke="#8E949A"/><path d="M8 8h4M10 8v5" stroke="#8E949A" stroke-width="1.5"/>`""",
  """else if(k==='penny')b=`<circle cx="10" cy="10" r="7" fill="#B9874A"/><circle cx="10" cy="10" r="5" fill="none" stroke="#7E5426"/><circle cx="10" cy="9" r="2.2" fill="#7E5426"/>`""")
R("""else if(k==='coin')b=`<circle cx="10" cy="10" r="8" fill="#F3B85A"/><circle cx="10" cy="10" r="5" fill="none" stroke="#B9782C" stroke-width="1.6"/><path d="M8 7 h3" stroke="#FFF0C0" stroke-width="1.6"/>`""",
  """else if(k==='coin')b=`<circle cx="10" cy="10" r="8" fill="#D4D8DE"/><circle cx="10" cy="10" r="6" fill="none" stroke="#8E949C" stroke-width="1.2"/><path d="M10 5v10M5 10h10" stroke="#7E848C" stroke-width="2"/><path d="M6 6h2" stroke="#FFFFFF" stroke-width="1.4"/>`""")
R("can:'<path d=\"","can:'<path data-pot=\"1\" d=\"")  # marker only, keeps the shape
R(".coin{width:20px;height:20px;border-radius:50%;background:var(--amber);border:2px solid #B9782C}",".coin{width:20px;height:20px;border-radius:50%;background:#D4D8DE;border:2px solid #8E949C}")
R(".coinf{width:16px;height:16px;border-radius:50%;background:var(--amber);border:2px solid #B9782C}",".coinf{width:16px;height:16px;border-radius:50%;background:#D4D8DE;border:2px solid #8E949C}")
R("pipe:{n:'Clay pipe'","pipe:{n:'Pilgrim badge'")
R("marble:{n:'Glass marble'","marble:{n:'Clay marble'")
R("penny:{n:'Old silver penny'","penny:{n:'Old Roman coin'")
# ---- money: coins -> pennies, in the words only ----
s,n=re.subn(r'(?<=[\d\}]) coins\b',' pennies',s); print('coins->pennies',n)
R('title="Coins"','title="Pennies"')
R("<b>${S.coins}</b>coins","<b>${S.coins}</b>pennies")
R("'coins earned'","'pennies earned'")
R("Timber, and coin for the tiles.","Timber, and pennies for the thatcher.")
R("10 logs and 150 pennies for the tiles","10 logs and 150 pennies for the thatcher")
R("'Put the roof back on the mill'","'Thatch the mill roof'")
# ---- people and places ----
R("'Mrs. Penhallow at the inn'","'Goodwife Penhallow, alewife'")
R("'The schoolhouse stove'","'The priory kitchen'")
R("'The chapel bake sale'","'The reeve at the manor'")
R("I cut too much for the chapel wall.","I cut too much for the church tower.")
R("pay better than the shipping crate.","pay better than the carter’s crate.")
R("A warm night. The stove burned","A warm night. The hearth burned")
R("“Keep the stove warm,","“Keep the hearth warm,")
R("'The kettle is on. Tomorrow can wait a little.'","'The pottage is on the fire. Tomorrow can wait a little.'")
R("Keep your shovel handy today.","Keep your spade handy today.")
R("Your gran grew the finest pumpkins this side of the weir.","Your gran grew the finest cabbages this side of the weir.")
R("Pumpkin seeds from your gran’s own crop.","Cabbage seeds from your gran’s own crop.")
R("S.seeds.pumpkin+=3;toast('Old Wren gave you 3 pumpkin seeds'","S.seeds.pumpkin+=3;toast('Old Wren gave you 3 cabbage seeds'")
R("Don’t spend it all on pumpkin seeds.","Don’t spend it all at the alehouse.")
R("{t:'Harvest a ripe pumpkin'","{t:'Harvest a ripe cabbage'")
R("use them on a ripe pumpkin in the field.","use them on a ripe cabbage in the field.")
R("Hollins End Farm came to you this autumn, along with a note in Gran’s hand.","Autumn, in the year 1340. Hollins End Farm came to you, along with a note in Gran’s hand.")
# ---- buildings: thatched roofs ----
R("{s:2.35,center:true,mats:{RoofTiles:'#7A4A34',","{s:2.35,center:true,mats:{RoofTiles:'#B8935A',")
R("{s:1.6,center:true,mats:{Plaster:'#CDBFA6',RoofTiles:'#6A4436',","{s:1.6,center:true,mats:{Plaster:'#CDBFA6',RoofTiles:'#A6854E',")
# ---- outfits: muted wool and linen colours on every character ----
R("function rigged(n){","""// period palette: pull the bright game colours toward undyed wool, linen and earth dyes
function periodize(o,t,a){const T=new THREE.Vector3(t[0],t[1],t[2]);o.traverse(c=>{if(!c.isMesh)return;const one=m=>{const k=m.clone();k.onBeforeCompile=sh=>{sh.uniforms.uTint={value:T};sh.uniforms.uDes={value:a};
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\\nuniform vec3 uTint;uniform float uDes;').replace('#include <map_fragment>','#include <map_fragment>\\n{float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=mix(diffuseColor.rgb,l*uTint,uDes);}')};return k};
 c.material=Array.isArray(c.material)?c.material.map(one):one(c.material)})}
function rigged(n){""")
R("recolor(body,{});body.scale.setScalar(.95);player.add(body);","recolor(body,{});periodize(body,[1.16,1.0,.78],.5);body.scale.setScalar(.95);player.add(body);")
R("hide:/^(Spellbook|Spellbook_open|1H_Wand|2H_Staff)$/","hide:/^(Spellbook|Spellbook_open|1H_Wand|2H_Staff|Mage_Hat)$/,tint:[1.04,1.0,.9],des:.7")
R("hide:/^(1H_Axe_Offhand|Barbarian_Round_Shield|1H_Axe|2H_Axe|Mug)$/","hide:/^(1H_Axe_Offhand|Barbarian_Round_Shield|1H_Axe|2H_Axe|Mug|Barbarian_Hat)$/,tint:[1.18,.98,.74],des:.55")
i=s.find("{id:'bram',name:'Bram the miller'");assert i>0
j=s.find("hide:",i);s=s[:j]+"tint:[1.14,1.0,.82],des:.75,"+s[j:]
R("const body=rigged(o.m);body.traverse(c=>{if(o.hide.test(c.name))c.visible=false});","const body=rigged(o.m);body.traverse(c=>{if(o.hide.test(c.name))c.visible=false});periodize(body,o.tint,o.des);")
R("const b=rigged(v.m);b.traverse(c=>{if(v.hide.test(c.name))c.visible=false;if(c.isMesh){c.castShadow=false;c.receiveShadow=false}});","const b=rigged(v.m);b.traverse(c=>{if(v.hide.test(c.name))c.visible=false;if(c.isMesh){c.castShadow=false;c.receiveShadow=false}});periodize(b,v.tint,v.des);")
# ---- music: an old dance tune in D dorian ----
a=s.find(" // ---- soft cello song");b=s.find(" const mf=m=>",a)
s=s[:a]+""" // ---- an old dance tune in D dorian: a plucked lute, a recorder on every other pass, a soft drone and a tabor ----
 const BPM=84,BEAT=60/BPM;
 const MEL=[[62,2],[65,1],[67,1.5],[69,.5],[67,1],[65,1],[64,1],[62,1],[64,2],[60,1],
  [62,2],[65,1],[69,1.5],[71,.5],[72,1],[69,1],[67,1],[64,1],[62,3],
  [69,2],[72,1],[74,1.5],[72,.5],[69,1],[72,1],[69,1],[67,1],[69,3],
  [65,2],[67,1],[69,1],[67,1],[65,1],[64,1],[60,1],[64,1],[62,3],[0,3]];
 const BASS=[50,43,50,48,50,45,48,50,45,50,48,45,41,50,48,50,0].map(m=>[m,3]);
"""+s[b:]
a=s.find(" let mT=0,mi=0,bi=0,bT=0;");b=s.find(" let birdT=",a)
s=s[:a]+r""" function lute(t,m,dur,vel,pan){const f=mf(m),g=ctx.createGain(),lp=filt('lowpass',3200,.8),bd=filt('peaking',300,1.1);bd.gain.value=4;
  const P=ctx.createStereoPanner?ctx.createStereoPanner():null;if(P)P.pan.value=pan;
  const os=[['sawtooth',1,0,.55],['triangle',1,7,1],['sine',2,-5,.22]].map(([ty,mul,dt,a])=>{const o=ctx.createOscillator(),og=ctx.createGain();o.type=ty;o.frequency.value=f*mul;o.detune.value=dt;og.gain.value=a;o.connect(og);og.connect(lp);return o});
  lp.connect(bd);bd.connect(g);if(P){g.connect(P);P.connect(musicBus)}else g.connect(musicBus);
  const end=t+Math.min(2.4,.9+dur*.5);lp.frequency.setValueAtTime(3600,t);lp.frequency.exponentialRampToValueAtTime(650,t+.35);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.26*vel,t+.004);g.gain.exponentialRampToValueAtTime(.08*vel,t+.25);g.gain.exponentialRampToValueAtTime(.0005,end);
  os.forEach(o=>{o.start(t);o.stop(end+.05)})}
 function recorder(t,m,dur,vel,pan){const f=mf(m),g=ctx.createGain(),lp=filt('lowpass',f*3,.5);
  const P=ctx.createStereoPanner?ctx.createStereoPanner():null;if(P)P.pan.value=pan;
  const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;const o2=ctx.createOscillator();o2.type='triangle';o2.frequency.value=f;const g2=ctx.createGain();g2.gain.value=.25;o2.connect(g2);g2.connect(lp);o.connect(lp);
  const vib=ctx.createOscillator(),vg=ctx.createGain();vib.frequency.value=5.4;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.007,t+Math.min(.5,dur*.6));vib.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
  const nb=ctx.createBufferSource();nb.buffer=noiseBuf;const nf=filt('bandpass',f*2,2),ng=ctx.createGain();ng.gain.value=.05;nb.connect(nf);nf.connect(ng);ng.connect(g);
  lp.connect(g);if(P){g.connect(P);P.connect(musicBus)}else g.connect(musicBus);
  const end=t+dur;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11*vel,t+.06);g.gain.setValueAtTime(.095*vel,Math.max(t+.07,end-.06));g.gain.linearRampToValueAtTime(0,end+.08);
  [o,o2,vib].forEach(x=>{x.start(t);x.stop(end+.12)});nb.start(t,Math.random()*2);nb.stop(end+.12)}
 function bourdon(t,dur){const g=ctx.createGain(),lp=filt('lowpass',420,.4);lp.connect(g);g.connect(musicBus);
  const os=[50,57].map((m,i)=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=i?4:-3;o.connect(lp);return o});
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+1.4);g.gain.setValueAtTime(.03,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+1.4);os.forEach(o=>{o.start(t);o.stop(t+dur+1.5)})}
 function tabor(t,acc){tone(musicBus,t,118,.2,.055*acc,'sine',58);burst(musicBus,t,.07,'lowpass',800,.7,.035*acc)}
 let mT=0,mi=0,bi=0,bT=0,dT=0,pass=0;
 function schedule(){if(!ctx)return;const now=ctx.currentTime,ahead=now+1.2;
  if(!musicOn){mT=Math.max(mT,now);bT=Math.max(bT,now);dT=Math.max(dT,now);return}
  while(mT<ahead){const[m,b]=MEL[mi];if(m){lute(mT,m,b*BEAT,.8+.2*Math.random(),.2);if(pass%2)recorder(mT,m+12,b*BEAT*.96,.85,-.2)}mT+=b*BEAT;mi++;if(mi>=MEL.length){mi=0;pass++}}
  while(bT<ahead){const[m,b]=BASS[bi];if(m){lute(bT,m,BEAT*1.5,.55,-.25);lute(bT+BEAT,m+7,BEAT,.35,-.25);lute(bT+2*BEAT,m+12,BEAT,.3,-.25);if(pass>0){tabor(bT,1);tabor(bT+2*BEAT,.45)}}bT+=b*BEAT;bi=(bi+1)%BASS.length}
  while(dT<ahead){bourdon(dT,12*BEAT);dT+=12*BEAT}}
 function startMusic(){mT=bT=dT=ctx.currentTime+1.5;setInterval(schedule,250)}
"""+s[b:]
open(P,'w').write(s)
print('ok',len(s))
s=open(P).read()
# keep warm skin tones: desaturate warm pixels much less
R("{float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=mix(diffuseColor.rgb,l*uTint,uDes);}",
  "{vec3 q=diffuseColor.rgb;float l=dot(q,vec3(.299,.587,.114));float w=step(q.b,q.g)*step(q.g,q.r)*smoothstep(.04,.2,q.r-q.b);diffuseColor.rgb=mix(q,l*uTint,uDes*(1.-.75*w));}")
# a linen coif for Old Wren, a felt hood for Ada
R("function rigged(n){","""function addCoif(body,col){if(!col)return;let hb=null;body.traverse(c=>{if(c.isBone&&c.name==='head')hb=c});if(!hb)return;
 const m=new THREE.MeshStandardMaterial({color:C(col),roughness:.95,side:THREE.DoubleSide}),grp=new THREE.Group();
 const back=new THREE.Mesh(new THREE.SphereGeometry(.7,20,14,Math.PI/2+.85,Math.PI*2-1.7,0,Math.PI*.8),m),cap=new THREE.Mesh(new THREE.SphereGeometry(.71,20,8,0,Math.PI*2,0,Math.PI*.36),m);
 grp.add(back,cap);grp.position.set(0,.44,-.1);grp.scale.set(1.06,1.02,1.1);grp.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true}});hb.add(grp)}
function rigged(n){""")
R("periodize(body,o.tint,o.des);","periodize(body,o.tint,o.des);addCoif(body,o.coif);")
R("periodize(b,v.tint,v.des);","periodize(b,v.tint,v.des);addCoif(b,v.coif);")
R("tint:[1.04,1.0,.9],des:.7","tint:[1.04,1.0,.9],des:.7,coif:'#D9CEB6'")
R("tint:[1.18,.98,.74],des:.55","tint:[1.18,.98,.74],des:.55,coif:'#8C6C4A'")
# portraits frame only what is visible
R("const bx=new THREE.Box3().setFromObject(b),H=bx.max.y-bx.min.y","const bx=new THREE.Box3();b.traverse(c=>{if(c.isMesh){let vis=true;for(let p=c;p;p=p.parent)if(!p.visible)vis=false;if(vis)bx.expandByObject(c)}}),H=bx.max.y-bx.min.y")
open(P,'w').write(s);print('p9b ok')
