P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# ---------------- sound pass ----------------
# new sounds: footsteps by surface, goblins, sword clang, hurt, woodpile, owl, rooster, drips
rep("  step:()=>{const t=ctx.currentTime;burst(sfxBus,t,.07,'bandpass',1100+Math.random()*500,.8,.12,.006)},",
r"""  step:(surf)=>{const t=ctx.currentTime,j=Math.random();
   if(surf==='wood'){tone(sfxBus,t,150+j*40,.09,.16,'sine',110);burst(sfxBus,t,.05,'bandpass',700+j*200,1.4,.16,.003);burst(sfxBus,t+.02,.08,'bandpass',2400,2,.04)}
   else if(surf==='stone'){burst(sfxBus,t,.045,'bandpass',2600+j*900,2.2,.13,.002);burst(sfxBus,t+.01,.09,'lowpass',500,.7,.1);burst(caveSend,t,.05,'bandpass',2600,2,.1,.002)}
   else if(surf==='dirt'){burst(sfxBus,t,.09,'bandpass',900+j*400,.9,.15,.004);burst(sfxBus,t+.03,.06,'highpass',3000,.8,.04)}
   else{burst(sfxBus,t,.11,'lowpass',650+j*250,.7,.16,.01);burst(sfxBus,t+.02,.08,'bandpass',2200+j*800,1.2,.05,.01)}},
  clang:p=>{const d=at(p),t=ctx.currentTime;[1,2.76,5.4].forEach((m,i)=>tone(d,t,620*m*(1+Math.random()*.03),.35-i*.08,.16/(i+1),'triangle'));burst(d,t,.06,'bandpass',4200,1.5,.5,.002);tone(d,t,110,.18,.5,'sine',60)},
  gob:p=>{const d=at(p),t=ctx.currentTime;const n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const o=ctx.createOscillator();o.type='square';const f=380+Math.random()*260,t0=t+i*.11;o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*(Math.random()<.5?1.5:.7),t0+.09);const b=filt('bandpass',1500+Math.random()*900,4),g=ctx.createGain();o.connect(b);b.connect(g);g.connect(d);env(g,t0,.01,.22,.09);o.start(t0);o.stop(t0+.13)}},
  gobhit:p=>{const d=at(p),t=ctx.currentTime;const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(520,t+.18);const b=filt('bandpass',1700,3),g=ctx.createGain();o.connect(b);b.connect(g);g.connect(d);env(g,t,.01,.4,.2);o.start(t);o.stop(t+.25);burst(d,t,.12,'lowpass',400,.7,.6)},
  gobdie:p=>{const d=at(p),t=ctx.currentTime;const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(1000,t);o.frequency.exponentialRampToValueAtTime(180,t+.6);const b=filt('bandpass',1400,2.5),g=ctx.createGain();o.connect(b);b.connect(g);g.connect(d);env(g,t,.01,.4,.6);o.start(t);o.stop(t+.7);tone(d,t+.45,70,.4,.8,'sine',40);burst(d,t+.45,.4,'lowpass',260,.8,.9,.004);[1568,2093,2637].forEach((f,i)=>tone(sfxBus,t+.6+i*.07,f,.3,.05,'triangle'))},
  hurt:p=>{const t=ctx.currentTime;tone(sfxBus,t,95,.25,.6,'sine',55);burst(sfxBus,t,.15,'lowpass',600,.7,.5,.003);const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(240,t+.02);o.frequency.exponentialRampToValueAtTime(150,t+.2);const b=filt('bandpass',700,2),g=ctx.createGain();o.connect(b);b.connect(g);g.connect(sfxBus);env(g,t+.02,.02,.12,.2);o.start(t);o.stop(t+.3)},
  stack:p=>{const d=at(p),t=ctx.currentTime;for(let i=0;i<4;i++){const tt=t+i*.09+Math.random()*.03;tone(d,tt,240+Math.random()*120,.08,.3,'sine',180);burst(d,tt,.05,'bandpass',1200+Math.random()*600,2,.25,.002)}},
  owl:p=>{const d=at(p),t=ctx.currentTime;[[0,.35],[.5,.18],[.75,.5]].forEach(([o0,L])=>{const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(420,t+o0);o.frequency.linearRampToValueAtTime(380,t+o0+L);const g=ctx.createGain();o.connect(g);g.connect(d);env(g,t+o0,.06,.16,L);o.start(t+o0);o.stop(t+o0+L+.1)})},
  rooster:p=>{const d=at(p),t=ctx.currentTime;[[0,.14,600,760],[.18,.14,700,820],[.36,.6,820,560]].forEach(([o0,L,f1,f2])=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f1,t+o0);o.frequency.linearRampToValueAtTime(f2,t+o0+L);const b=filt('bandpass',1300,3),g=ctx.createGain();o.connect(b);b.connect(g);g.connect(d);env(g,t+o0,.02,.25,L);o.start(t+o0);o.stop(t+o0+L+.1)})},
  drip:p=>{const d=at(p),t=ctx.currentTime,f=1400+Math.random()*1400;tone(d,t,f,.12,.12,'sine',f*1.6);tone(caveSend,t,f,.12,.08,'sine',f*1.6)},
  creak:p=>{const d=at(p),t=ctx.currentTime;const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(90+Math.random()*30,t);o.frequency.linearRampToValueAtTime(70,t+.5);const b=filt('bandpass',900,6),g=ctx.createGain();o.connect(b);b.connect(g);g.connect(d);env(g,t,.1,.12,.5);o.start(t);o.stop(t+.7)},""")
# cave reverb send, night crickets, mill wheel water, mine rumble and torch crackle
rep("let ctx=null,master,sfxBus,musicBus,ambBus,verb,noiseBuf,brownBuf,crackleBuf;","let ctx=null,master,sfxBus,musicBus,ambBus,verb,noiseBuf,brownBuf,crackleBuf,caveSend,caveG;")
rep("  noiseBuf=mkNoise(3,'white');brownBuf=mkNoise(4,'brown');crackleBuf=mkNoise(3.7,'crackle');",
r"""  noiseBuf=mkNoise(3,'white');brownBuf=mkNoise(4,'brown');crackleBuf=mkNoise(3.7,'crackle');
  // the mine echoes: sounds feed a reverb as you go in
  caveG=ctx.createGain();caveG.gain.value=0;sfxBus.connect(caveG);caveSend=ctx.createGain();caveSend.connect(caveG);const cv=makeVerb(),cvg=ctx.createGain();cvg.gain.value=1.1;caveG.connect(cv);cv.connect(cvg);cvg.connect(comp);
  // crickets at night: a few chirping voices
  const cr=ctx.createGain();cr.gain.value=0;cr.connect(ambBus);em.crick=cr;for(let i=0;i<3;i++){const o=ctx.createOscillator();o.frequency.value=4200+i*380;const am=ctx.createOscillator(),ag=ctx.createGain(),og=ctx.createGain();am.type='square';am.frequency.value=13+i*3.7;ag.gain.value=.5;og.gain.value=.5;am.connect(ag);ag.connect(og.gain);
   const slow=ctx.createOscillator(),sg=ctx.createGain(),vg=ctx.createGain();slow.frequency.value=.7+i*.31;sg.gain.value=.5;vg.gain.value=.5;slow.connect(sg);sg.connect(vg.gain);o.connect(og);og.connect(vg);const pn=ctx.createStereoPanner?ctx.createStereoPanner():null;if(pn){pn.pan.value=[-.6,.1,.7][i];vg.connect(pn);pn.connect(cr)}else vg.connect(cr);o.connect(og);[o,am,slow].forEach(x=>x.start())}
  // the mill wheel: water churning at the wheel
  em.mill=panner(MILL.x+2,.5,MILL.z,2,1.3);em.mill.connect(ambBus);em.millG=loop(brownBuf,[filt('bandpass',650,.8)],0,em.mill);loop(noiseBuf,[filt('bandpass',3000,1.5)],.0,em.mill);
  // the mine: a low rumble, and the torches crackle
  em.mine=panner(MINE.x,1,MINE.z-3,2.5,1.4);em.mine.connect(ambBus);loop(brownBuf,[filt('lowpass',120)],.6,em.mine);loop(crackleBuf,[filt('highpass',1200)],.35,em.mine);""")
# update: birds only by day, owl and crickets at night, rooster at dawn, mill and mine details, footsteps go through the cave send too
rep("  birdT-=dt;if(birdT<0){birdT=1.5+Math.random()*5;const a=Math.random()*6.28,r=8+Math.random()*12;play('bird',{x:x+Math.cos(a)*r,y:4,z:z+Math.sin(a)*r})}",
r"""  const hr=window.__hr==null?12:window.__hr,night=hr<5.3||hr>=20,dusk=hr>=19&&hr<20?(hr-19):night?1:0,ck=window.__caveK||0;
  em.crick.gain.value=.022*dusk*(1-ck);caveG.gain.setTargetAtTime(ck*.7,ctx.currentTime,.2);
  em.millG.gain.value=window.__mill?1.1:0;millT-=dt;if(window.__mill&&millT<0){millT=2.5+Math.random()*3;if(Math.hypot(x-MILL.x,z-MILL.z)<30)play('creak',{x:MILL.x+2,y:1,z:MILL.z})}
  dripT-=dt;if(dripT<0){dripT=.8+Math.random()*2.2;if(ck>.2)play('drip',{x:MINE.x+(Math.random()-.5)*12,y:2.5,z:MINE.z-2+(Math.random()-.5)*6})}
  const day=Math.floor(hr*10);if(hr>=5.5&&hr<6.5&&roostDay!==window.__day){roostDay=window.__day;play('rooster',{x:HOUSE.x+5,y:1,z:HOUSE.z+3})}
  birdT-=dt;if(birdT<0){birdT=1.5+Math.random()*5;const a=Math.random()*6.28,r=8+Math.random()*12;if(!night&&ck<.5)play('bird',{x:x+Math.cos(a)*r,y:4,z:z+Math.sin(a)*r});else if(night&&Math.random()<.18)play('owl',{x:x+Math.cos(a)*r*1.5,y:6,z:z+Math.sin(a)*r*1.5})}""")
rep("let birdT=3,bleatT=6;","let birdT=3,bleatT=6,millT=2,dripT=1,roostDay=-1;")
rep("bleatT-=dt;if(bleatT<0){bleatT=9+Math.random()*14;const s=sheep[",
    "bleatT-=dt;if(bleatT<0&&!night){bleatT=9+Math.random()*14;const s=sheep[")
# footsteps pick their sound from what you walk on
rep("if(moving){const st=Math.floor(walkT/Math.PI);if(st!==frame._st){frame._st=st;SND('step')}}",
    "if(moving){const st=Math.floor(walkT/Math.PI);if(st!==frame._st){frame._st=st;const pp=player.position;SND('step',caveK>.5?'stone':(S.bridge&&pp.x>BX0-.3&&pp.x<BX1+.3&&Math.abs(pp.z-BZ)<1.6)?'wood':(pp.x>PX0-1&&pp.x<PX0+COLS+1&&pp.z>PZ0-1&&pp.z<PZ0+ROWS+1)?'dirt':'grass')}}\n  window.__hr=S.min/60;window.__day=S.day;window.__mill=!!(MILLG.wheel&&MILLG.wheel.visible);")
# the woodpile clacks instead of chopping
rep("drawWood();SND('chop',P);","drawWood();SND('stack',P);")
rep("try{S[n](...a)}catch(e){}","try{S[n](...a)}catch(e){window.__auErr=n+': '+e}")
rep("return{init(){const r=init();","return{get ctx(){return ctx},init(){const r=init();")
rep("window.__game={GOBS,","window.__game={AU,GOBS,")
open(P,'w').write(s);print('p16 ok')
