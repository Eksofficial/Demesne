p='/home/user/demo/index.html';s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:100])
    s=s.replace(a,b)
# post fog uniform for weather
rep("fogTop:{value:new THREE.Color()},fogBot:{value:new THREE.Color()},night:{value:0}}","fogTop:{value:new THREE.Color()},fogBot:{value:new THREE.Color()},night:{value:0},wfog:{value:0}}")
rep("uniform vec3 fogTop;uniform vec3 fogBot;varying vec2 vUv;","uniform vec3 fogTop;uniform vec3 fogBot;uniform float wfog;varying vec2 vUv;")
rep("float f=1.-exp(-max(0.,z-24.)/26.);","float f=1.-exp(-max(0.,z-24.+wfog*17.)/(26.-wfog*15.));")
# hud weather / golden hour label
rep("const part=h<9?'Misty morning':h<17?'Mild and bright':h<20?'Golden evening':'Clear night';",
    "const wx=S.weather==='rain'?'Rain':S.weather==='fog'?'Fog':'';const part=(h>=17&&h<19.5&&wx!=='Rain')?'Golden hour':wx?(h<12?`${wx} this morning`:h<20?`${wx} today`:`${wx} tonight`):h<9?'Misty morning':h<17?'Mild and bright':h<20?'Golden evening':'Clear night';")
# fire once a day
rep("if(d2(FIRE)<4.5&&S.energy<100)R_({kind:'fire',label:'Warm up by the fire',tool:4});",
    "if(d2(FIRE)<4.5){if(S.fireDay!==S.day)R_({kind:'fire',label:S.min>=17*60?'Sit by the fire for the evening':'Sit by the fire',tool:4});else if(d2(FIRE)<2.6)R_({label:'You sat by the fire today. It will be ready again tomorrow',none:true})}\n if(d2(SHELFP)<3)R_({kind:'shelf',label:`Look at your collection (${shelfCount()} of ${SHELFK.length})`,tool:4});")
rep("if(T.kind==='fire'){S.energy=Math.min(100,S.energy+10);S.min+=20;toast('Toasty. +10 energy')}",
    "if(T.kind==='fire'){S.fireDay=S.day;S.energy=Math.min(100,S.energy+15);S.min+=30;popText({x:FIRE.x,y:1.2,z:FIRE.z},'+15 energy','#FFC98A');sparkle({x:FIRE.x,y:.6,z:FIRE.z},24,'#FFB060',{r:.5,h:1.2,up:1.2,life:1.4,size:.09});setTimeout(openFireside,350)}")
# sleep confirm
rep("if(T.kind==='door'){SND('door',P);sleep()}","if(T.kind==='door'){SND('door',P);askSleep()}")
rep("if(T.kind==='board'){openBoard();return}","if(T.kind==='board'){openBoard();return}\n if(T.kind==='shelf'){openDlg('journal');return}")
# combo for chop and mine
rep("const k=actKind(T);S.act={T,k,t:0,dur:DUR[k]||.6,",
    "const k=actKind(T);if(k==='chop'||k==='mine'){const nw=performance.now()/1000;S.combo=nw-(S.lastHit||-9)<1.5?Math.min(5,(S.combo||0)+1):1}else if(k!=='slash')S.combo=0;\n S.act={T,k,t:0,dur:(DUR[k]||.6)*((k==='chop'||k==='mine')?Math.max(.62,1-.1*((S.combo||1)-1)):1),")
rep("if(T.kind==='tree'){const t=T.t;t.hp--;t.shake=.45;SND('chop',P);",
    "if(T.kind==='tree'){const t=T.t;t.hp=Math.max(0,t.hp-comboHit(P));t.shake=.45;SND('chop',P);")
rep("const K=RKD[r.kind],rp={x:r.x,y:hgt(r.x,r.z)+.5,z:r.z};r.hp--;",
    "const K=RKD[r.kind],rp={x:r.x,y:hgt(r.x,r.z)+.5,z:r.z};r.hp=Math.max(0,r.hp-comboHit(rp));")
# golden hour bonuses
rep("const n=1+(S.skill.farm.lv>=3&&rnd()<.25?1:0);S[c.item]+=n;",
    "const gb=goldenHour()&&rnd()<.5?1:0;const n=1+(S.skill.farm.lv>=3&&rnd()<.25?1:0)+gb;S[c.item]+=n;if(gb)setTimeout(()=>popText({x:t.x,y:1.4,z:t.z},'Golden hour bonus','#FFD27A'),250);")
rep("const k=sp.kind,n=1+(rnd()<.35?1:0);S[k]+=n;",
    "const k=sp.kind,gb=goldenHour()&&rnd()<.5?1:0,n=1+(rnd()<.35?1:0)+gb;S[k]+=n;if(gb)popText({x:sP.x,y:sP.y+1,z:sP.z},'Golden hour bonus','#FFD27A');")
rep("S.energy=Math.min(100,S.energy+5);ev('pet');setTimeout(()=>popText(ap,`${u.name} ${'♥'.repeat(u.love)}${'♡'.repeat(5-u.love)}  +5 energy`",
    "const pe=goldenHour()?10:5;if(goldenHour())u.love=Math.min(5,u.love+1);S.energy=Math.min(100,S.energy+pe);ev('pet');setTimeout(()=>popText(ap,`${u.name} ${'♥'.repeat(u.love)}${'♡'.repeat(5-u.love)}  +${pe} energy`")
# fog: rarer finds
rep("function rollFind(east){const rw=(S.skill.forage.lv>=5?2:1)*(east?2:1);","function rollFind(east){const rw=(S.skill.forage.lv>=5?2:1)*(east?2:1)*(S.weather==='fog'?2.5:1);")
# day stats + weather in morning
rep("function ev(k,n=1){let ch=false;","function ev(k,n=1){S.today[k]=(S.today[k]||0)+n;let ch=false;")
rep(" if(S.bridge){for(let i=0;i<4;i++)addSpot(['mushrooms','berries','nuts'][i%3],true);for(let i=0;i<2;i++)addSpot('dig',true)}}",
    " if(S.bridge){for(let i=0;i<4;i++)addSpot(['mushrooms','berries','nuts'][i%3],true);for(let i=0;i<2;i++)addSpot('dig',true)}\n if(typeof weatherMorning==='function')weatherMorning()}")
rep("function newDailies(){const pool=DPOOL.slice();","function newDailies(){const pool=DPOOL.filter(d=>!(S.weather==='rain'&&d[0]==='water'));")
# discover -> shelf
rep("function discover(k){if(S.seen[k])return false;S.seen[k]=1;","function discover(k){if(S.seen[k])return false;S.seen[k]=1;if(window.shelfAdd)shelfAdd(k,true);")
# keyboard on the two new dialogs
rep("if(S.dlg){if(k==='escape'||k===' '||k==='j'){e.preventDefault();closeDlg()}return}",
    "if(S.dlg){if(S.dlg==='sleepq'&&(k==='enter'||k==='y')){e.preventDefault();$('sqYes').click();return}if(S.dlg==='fireside'&&k==='enter'){e.preventDefault();closeDlg();return}if(k==='escape'||k===' '||k==='j'||(S.dlg==='sleepq'&&k==='n')){e.preventDefault();closeDlg()}return}")
# rain ambience in audio
rep("  em.house=panner(HOUSE.x,2,HOUSE.z,1.5,1.6);",
    "  const rg=ctx.createGain();rg.gain.value=0;rg.connect(ambBus);loop(noiseBuf,[filt('highpass',1200),filt('lowpass',6000)],.5,rg);loop(crackleBuf,[filt('highpass',2500)],.25,rg);em.rain=rg;\n  em.house=panner(HOUSE.x,2,HOUSE.z,1.5,1.6);")
rep("  em.wind.gain.value=.5+.4*Math.sin(ctx.currentTime*.21)*Math.sin(ctx.currentTime*.13+1);",
    "  em.wind.gain.value=.5+.4*Math.sin(ctx.currentTime*.21)*Math.sin(ctx.currentTime*.13+1);if(em.rain)em.rain.gain.value=(window.__rainV||0)*.55;")
# combo sound
rep("  warm:p=>{","  combo:(p,lv)=>{const d=at(p),t=ctx.currentTime,f=440*Math.pow(1.19,lv);tone(d,t,f,.16,.32,'triangle',f*1.5);tone(d,t+.05,f*1.5,.2,.18,'sine',f*2)},\n  thunder:p=>{const t=ctx.currentTime;burst(sfxBus,t,2.6,'lowpass',160,.7,.5,.2)},\n  warm:p=>{")
# frame hook
rep("tickFx(dt);tickLife(dt,time,h,day);","tickFx(dt);tickLife(dt,time,h,day);tickWeather(dt,time,h,day);")
# dialogs
rep('<div id="toast"></div>','''<div id="sleepq" class="p dlg" role="dialog" aria-label="Go to bed?"><h2>Go to bed?</h2><p id="sqTxt"></p><div class="row2"><button id="sqYes">Sleep</button><button class="close" id="sqNo">Not yet</button></div></div>
<div id="fireside" class="p dlg" role="dialog" aria-label="By the fire"><h2 id="fsTitle">By the fire</h2><p id="fsSub"></p><div id="fsBody"></div><div class="row2"><button class="close" id="fsStay">Stay out a while</button><button id="fsBed">Head to bed</button></div></div>
<div id="toast"></div>''')
rep("</style>",""".row2{display:flex;gap:8px;margin-top:12px}.row2 button{flex:1;margin:0!important}
#fsBody{display:grid;grid-template-columns:1fr 1fr;gap:6px}#fsBody div{display:flex;align-items:center;gap:8px;background:rgba(255,214,150,.08);border-radius:10px;padding:6px 8px;font-size:14px}#fsBody b{font-size:18px;color:var(--amber)}
#fsBody .q{grid-column:1/-1;justify-content:center;color:var(--muted);font-style:italic;background:none}
.dlg button:focus-visible{outline:3px solid #FFE07A;outline-offset:2px}
</style>""")
NEW=r"""
// ---------- golden hour, fireside evening, combo, collection shelf, weather, sleep confirm ----------
S.today={};S.weather='clear';
const goldenHour=()=>{const h=S.min/60;return h>=17&&h<19.5&&S.weather!=='rain'};
function comboHit(pos){S.lastHit=performance.now()/1000;const c=S.combo||1,d=c>=3?2:1;if(c>=2){SND('combo',pos,c);popText({x:pos.x,y:(pos.y||0)+1.1,z:pos.z},c>=3?`Combo x${c}! Double hit`:`Combo x${c}`,c>=3?'#FFE07A':'#FFF2C8',c>=3);if(c>=3){hitStop=Math.max(hitStop,.08);ringFx(pos,1.9,'#FFE07A')}}return d}
// sleep confirm
function askSleep(){const n=coldNeed(S.day),b=Math.min(S.wood,n),h=S.min/60;
 $('sqTxt').textContent=(h<17?`It's only ${Math.floor(h)%12||12} ${h<12?'am':'pm'}. `:'')+(b<n?`Tonight needs ${n} logs and the woodpile has ${S.wood}, so it will be a cold night.`:`Tonight burns ${n} log${n>1?'s':''} from the woodpile.`)+' Watered crops grow while you sleep.';
 openDlg('sleepq')}
$('sqYes').onclick=()=>{closeDlg();sleep()};$('sqNo').onclick=closeDlg;
// fireside evening
const FSL=[['chop','trees chopped','logs'],['harvest','crops harvested','pumpkins'],['forage','things gathered','mushrooms'],['mine','rocks broken','stone'],['pet','animals petted','heartp'],['find','finds dug up','penny'],['stack','logs stacked','pile'],['sell','coins earned','coin']];
const COZY=['The fire pops. Somewhere a fox calls across the river.','Sparks drift up into the dark. The cottage smells of woodsmoke.','The kettle is on. Tomorrow can wait a little.','Your hands are warm again. The stars are coming out.'];
function openFireside(){const rows=FSL.filter(([k])=>S.today[k]).map(([k,t,ic])=>`<div>${icon(ic,24)}<span><b>${S.today[k]}</b> ${t}</span></div>`);
 $('fsTitle').textContent=`Day ${S.day} by the fire`;$('fsSub').textContent=`${S.dailyDone} of 3 tasks done today · ${S.wood} logs on the woodpile`;
 $('fsBody').innerHTML=(rows.length?rows.join(''):'<div class="q">A quiet day. Sometimes that is the best kind.</div>')+`<div class="q">${pick(COZY)}</div>`;openDlg('fireside');SND('warm',FIRE)}
$('fsStay').onclick=closeDlg;$('fsBed').onclick=()=>{closeDlg();SND('door',DOOR);sleep()};
// collection shelf by the cottage door
var SHELF=null;const SHELFK=['stone','copper','gold','geode','heart','goldens','button','pipe','marble','arrow','shoe','penny','fossil','brooch','seed'];const SHELFP={x:DOOR.x-2.1,z:DOOR.z+.55};
const shelfCount=()=>SHELFK.filter(k=>S.seen[k]).length;
{const g=new THREE.Group(),wm=tmat('planks.jpg','#8a6a50'),pm=tmat('bark.jpg','#a88a70');for(const sx of[-.78,.78]){const p=mesh(tbox(.09,1.5,.09),pm,sx,.75,0);g.add(p)}
 for(let r=0;r<3;r++){const b=mesh(tbox(1.7,.06,.34),wm,0,.32+r*.46,0);g.add(b)}const top=mesh(tbox(1.8,.08,.38),wm,0,1.52,0);g.add(top);
 const sign=mesh(tbox(.6,.18,.04),mat('#E8D2A8'),0,1.68,.05,false);g.add(sign);g.position.set(SHELFP.x,hgt(SHELFP.x,SHELFP.z),SHELFP.z);g.rotation.y=0;scene.add(g);SHELF={g,sp:{}};solids.push({x:SHELFP.x,z:SHELFP.z,r:.65})}
function tbox(w,h,d){return new THREE.BoxGeometry(w,h,d)}
window.shelfAdd=function(k,fresh){if(!SHELF||SHELF.sp[k]!==undefined)return;const i=SHELFK.indexOf(k);if(i<0||!PXI[k]){if(i>=0)SHELF.sp[k]=undefined;return}
 const tx=new THREE.TextureLoader().load(PXI[k]);tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,alphaTest:.5}));
 const col=i%5,row=2-Math.floor(i/5);s.position.set(-.6+col*.3,.32+row*.46+.16,.02);s.scale.setScalar(.3);SHELF.g.add(s);SHELF.sp[k]=s;
 if(fresh){s.scale.setScalar(.01);let t=0;const grow=()=>{t+=.05;s.scale.setScalar(.3*Math.min(1,t*1.2)*(1+Math.sin(Math.min(1,t)*Math.PI)*.35));if(t<1)requestAnimationFrame(grow)};setTimeout(grow,1500);
  setTimeout(()=>{sparkle({x:SHELFP.x,y:1,z:SHELFP.z},12,'#FFE07A',{r:.6,h:.8,up:.6,life:1})},1500)}};
function refreshShelf(){for(const k of SHELFK)if(S.seen[k])shelfAdd(k,false)}
// weather: rain waters the crops, fog brings rarer finds
const WX={rain:0,fog:0};
function rollWeather(){const prev=S.weather,r=rnd();S.weather=S.day<1?'clear':r<.2&&prev!=='rain'?'rain':r<.34&&prev!=='fog'?'fog':'clear'}
const _nw=nightWorld;nightWorld=function(){_nw();rollWeather();S.today={}};
function weatherMorning(){if(S.weather==='rain'){let n=0;tiles.forEach(t=>{if(t.crop>=0&&!ripe(t)){t.wet=true;drawTile(t);n++}});setTimeout(()=>banner('A rainy day',n?`The rain watered your ${n} crop${n>1?'s':''} for you`:'The fields get a good soak today','#A8C4E0'),1700)}
 else if(S.weather==='fog'){addSpot('dig',false);addSpot('dig',false);setTimeout(()=>banner('A foggy morning','Rare finds turn up more often today. Two extra dig spots are out','#C8BCD8'),1700)}}
const RAINN=700,rainPos=new Float32Array(RAINN*6),rainV=new Float32Array(RAINN);
const rainG=new THREE.BufferGeometry();rainG.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainG,new THREE.LineBasicMaterial({color:C('#D8E4F4'),transparent:true,opacity:.0,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
for(let i=0;i<RAINN;i++){rainV[i]=R(13,17);const x=R(-14,14),y=R(0,14),z=R(-14,10);rainPos.set([x,y,z,x-.05,y+.55,z+.05],i*6)}
let thunderT=40;
function tickWeather(dt,time,h,day){const tr=S.weather==='rain'?1:0,tf=S.weather==='fog'?1:S.weather==='rain'?.35:0;WX.rain+=(tr-WX.rain)*Math.min(1,dt*.8);WX.fog+=(tf-WX.fog)*Math.min(1,dt*.8);
 const morning=1-sstep(10.5,13,h);post.uniforms.wfog.value=Math.min(1,WX.fog*(S.weather==='fog'?.45+.55*morning:1));window.__rainV=WX.rain;
 if(WX.rain>.01){sun.intensity*=1-.6*WX.rain;hemi.intensity*=1-.25*WX.rain;const gr=new THREE.Color('#9AA4B4');post.uniforms.fogTop.value.lerp(gr,.55*WX.rain*day);post.uniforms.fogBot.value.lerp(gr,.5*WX.rain*day);scene.background.lerp(gr,.5*WX.rain*day)}
 if(WX.fog>.01&&S.weather==='fog'){const fg=new THREE.Color('#E4DCE8');post.uniforms.fogTop.value.lerp(fg,.35*WX.fog*day);post.uniforms.fogBot.value.lerp(fg,.35*WX.fog*day)}
 rain.visible=WX.rain>.02;rain.material.opacity=.55*WX.rain;
 if(rain.visible){const px=player.position.x,pz=player.position.z,py=player.position.y;for(let i=0;i<RAINN;i++){const o=i*6;let y=rainPos[o+1]-rainV[i]*dt;let x=rainPos[o],z=rainPos[o+2];
   if(y<py-1||Math.abs(x-px)>15||z-pz>11||z-pz<-15){y=py+R(10,15);x=px+R(-14,14);z=pz+R(-14,10);if(Math.random()<.04&&WX.rain>.5)emit({x,y:groundY(x,z)+.05,z},1,['#D8E4F4'],{size:.05,up:1.2,g:6,life:.25})}
   rainPos[o]=x;rainPos[o+1]=y;rainPos[o+2]=z;rainPos[o+3]=x-.05;rainPos[o+4]=y+.55;rainPos[o+5]=z+.05}rainG.attributes.position.needsUpdate=true;
  thunderT-=dt;if(thunderT<0){thunderT=R(35,70);SND('thunder')}}
 for(const f of LIFE.flies)if(WX.rain>.3)f.g.visible=false;
 if(goldenHour()&&running){if(S.goldDay!==S.day){S.goldDay=S.day;banner('Golden hour','Until 7:30 pm, harvests and gathering can give extra, and animals love a fuss','#FFC060');SND('find')}
  if(Math.random()<dt*3){const a=R(0,6.28),r=R(1,4);sparkle({x:player.position.x+Math.cos(a)*r,y:player.position.y+R(.4,1.6),z:player.position.z+Math.sin(a)*r},1,'#FFD890',{r:.1,h:.1,up:.3,life:1.6,size:.07})}}}
"""
rep("\n// ---- pixel-art icons ----",NEW+"\n// ---- pixel-art icons ----")
rep("document.documentElement.style.setProperty('--coinimg',`url(${PXI.coin})`);document.body.classList.add('pxok')",
    "document.documentElement.style.setProperty('--coinimg',`url(${PXI.coin})`);document.body.classList.add('pxok');refreshShelf()")
open(p,'w').write(s);print('ok')
