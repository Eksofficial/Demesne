// ---------- audio: placeholder sounds as 3D emitters + a soft cello tune (all synthesised, no files) ----------
const AU=(()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 let ctx=null,master,sfxBus,musicBus,ambBus,verb,noiseBuf,brownBuf,crackleBuf;const em={};let musicOn=true,soundOn=true;
 function mkNoise(sec,kind){const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let last=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==='brown'){last=(last+.02*w)/1.02;d[i]=last*3.5}else d[i]=w}
  if(kind==='crackle'){for(let i=0;i<n;i++)d[i]*=.04;for(let k=0;k<sec*26;k++){const p=Math.floor(Math.random()*n),L=Math.floor(ctx.sampleRate*(.002+Math.random()*.012)),a=.3+Math.random()*.7;for(let j=0;j<L&&p+j<n;j++)d[p+j]+=(Math.random()*2-1)*a*Math.pow(1-j/L,2)}}
  const f=Math.floor(ctx.sampleRate*.05);for(let i=0;i<f;i++){const t=i/f;d[i]*=t;d[n-1-i]*=t}return b}
 function panner(x,y,z,ref=2,roll=1.1){const p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=ref;p.rolloffFactor=roll;p.maxDistance=80;setPos(p,x,y,z);return p}
 function setPos(p,x,y,z){if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z)}
 function loop(buf,chain,gain,dest){const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=Math.random()*buf.duration*.5;const g=ctx.createGain();g.gain.value=gain;let n=s;for(const c of chain){n.connect(c);n=c}n.connect(g);g.connect(dest);s.start(0,Math.random()*buf.duration);return g}
 function filt(type,f,q=.7){const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b}
 function makeVerb(){const c=ctx.createConvolver(),n=Math.floor(ctx.sampleRate*2.6),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}c.buffer=b;return c}
 function init(){if(ctx)return ctx.resume();ctx=new AC();master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination);
  const comp=ctx.createDynamicsCompressor();comp.connect(master);
  sfxBus=ctx.createGain();sfxBus.connect(comp);ambBus=ctx.createGain();ambBus.connect(comp);musicBus=ctx.createGain();musicBus.gain.value=.34;
  verb=makeVerb();const vg=ctx.createGain();vg.gain.value=.55;musicBus.connect(comp);musicBus.connect(verb);verb.connect(vg);vg.connect(comp);
  noiseBuf=mkNoise(3,'white');brownBuf=mkNoise(4,'brown');crackleBuf=mkNoise(3.7,'crackle');
  // campfire: crackle + low roar, placed at the fire
  em.fire=panner(FIRE.x,.6,FIRE.z,1.6,1.4);em.fire.connect(ambBus);loop(crackleBuf,[filt('highpass',700)],.9,em.fire);loop(brownBuf,[filt('lowpass',380)],.5,em.fire);
  // river: follows the nearest bank point to the player
  em.river=panner(riverX(0),0,0,3,1.0);em.river.connect(ambBus);const rb=filt('bandpass',900,.6);loop(brownBuf,[filt('highpass',250),rb],1.6,em.river);loop(noiseBuf,[filt('bandpass',2600,1.2)],.05,em.river);
  em.rb=rb;
  // wind in the trees: everywhere, slow gusts
  const wg=ctx.createGain();wg.gain.value=.0;wg.connect(ambBus);loop(noiseBuf,[filt('bandpass',520,.5),filt('lowpass',1400)],.12,wg);em.wind=wg;
  // chimney/cottage hum, very soft
  em.house=panner(HOUSE.x,2,HOUSE.z,1.5,1.6);em.house.connect(ambBus);loop(brownBuf,[filt('lowpass',160)],.25,em.house);
  startMusic()}
 function env(g,t,a,peak,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d)}
 function at(pos){if(!pos)return sfxBus;const p=panner(pos.x,(pos.y||0)+.6,pos.z,2.2,1.1);p.connect(sfxBus);setTimeout(()=>p.disconnect(),4000);return p}
 function burst(dest,t,dur,type,f,q,peak,attack=.003){const s=ctx.createBufferSource();s.buffer=noiseBuf;const b=filt(type,f,q),g=ctx.createGain();s.connect(b);b.connect(g);g.connect(dest);env(g,t,attack,peak,dur);s.start(t,Math.random()*2);s.stop(t+attack+dur+.05);return b}
 function tone(dest,t,f,dur,peak,type='sine',f2,attack=.005){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);const g=ctx.createGain();o.connect(g);g.connect(dest);env(g,t,attack,peak,dur);o.start(t);o.stop(t+attack+dur+.05)}
 const S={
  chop:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,.12,'bandpass',1800,1.5,.9);tone(d,t,170,.22,.8,'sine',70);burst(d,t+.01,.25,'lowpass',500,.7,.4)},
  fall:p=>{const d=at(p),t=ctx.currentTime;for(let i=0;i<6;i++)tone(d,t+i*.09,90+Math.random()*60,.25,.15,'sawtooth',60);burst(d,t+.9,1.1,'lowpass',260,.8,1.2,.02);burst(d,t+.95,.6,'bandpass',1400,.8,.4,.01)},
  dig:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,.18,'bandpass',900,.9,.9);burst(d,t+.05,.3,'lowpass',300,.7,.7)},
  plant:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,.1,'lowpass',700,.7,.5);burst(d,t+.18,.1,'lowpass',600,.7,.4);tone(d,t+.25,880,.18,.08)},
  water:(p,dur)=>{const d=at(p),t=ctx.currentTime;const b=burst(d,t,dur,'bandpass',1600,2,.55,.15);b.frequency.linearRampToValueAtTime(2600,t+dur)},
  harvest:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,.15,'bandpass',600,1,.6);tone(d,t+.08,320,.2,.5,'sine',180)},
  coin:()=>{const t=ctx.currentTime;tone(sfxBus,t,1320,.25,.18,'triangle');tone(sfxBus,t+.09,1760,.45,.18,'triangle')},
  buy:()=>{const t=ctx.currentTime;tone(sfxBus,t,660,.2,.15,'triangle');tone(sfxBus,t+.1,990,.35,.15,'triangle')},
  warm:p=>{const d=at(p),t=ctx.currentTime;burst(d,t,1.1,'lowpass',500,.6,.5,.3)},
  deny:()=>{const t=ctx.currentTime;tone(sfxBus,t,220,.18,.12,'triangle',180)},
  door:p=>{const d=at(p),t=ctx.currentTime;tone(d,t,180,.4,.2,'sawtooth',120);burst(d,t+.35,.2,'lowpass',400,.7,.6)},
  step:()=>{const t=ctx.currentTime;burst(sfxBus,t,.07,'bandpass',1100+Math.random()*500,.8,.12,.006)},
  bird:p=>{const d=at(p),t=ctx.currentTime;const n=2+Math.floor(Math.random()*4),b=2400+Math.random()*1600;for(let i=0;i<n;i++)tone(d,t+i*.13,b*(1+Math.random()*.2),.08,.07,'sine',b*(.7+Math.random()*.6))},
  bleat:p=>{const d=at(p),t=ctx.currentTime;const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(300,t);o.frequency.linearRampToValueAtTime(260,t+.6);
   const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=18;lg.gain.value=22;lfo.connect(lg);lg.connect(o.frequency);
   const f=filt('bandpass',900,3),g=ctx.createGain();o.connect(f);f.connect(g);g.connect(d);env(g,t,.06,.35,.6);o.start(t);lfo.start(t);o.stop(t+.8);lfo.stop(t+.8)}};
 function play(n,...a){if(!ctx||!soundOn||!S[n])return;try{S[n](...a)}catch(e){}}
 // ---- soft cello song (D major, 66 bpm), two cellos and a long reverb ----
 const BPM=66,BEAT=60/BPM;
 const MEL=[[66,2],[64,1],[62,1],[62,2],[59,2],[59,1],[62,1],[67,2],[64,3],[57,1],[69,2],[66,1],[69,1],[69,1],[66,1],[61,2],[62,1],[64,1],[67,1],[66,1],[64,2],[62,2],
  [59,2],[62,1],[67,1],[66,3],[64,1],[67,2],[64,1],[59,1],[61,2],[64,1],[69,1],[66,2],[62,1],[59,1],[62,2],[67,2],[66,1],[64,1],[62,1],[61,1],[62,4],[0,8]];
 const BASS=[[50,4],[47,4],[43,4],[45,4],[50,4],[42,4],[43,4],[45,4],[43,4],[50,4],[40,4],[45,4],[47,4],[43,4],[45,4],[38,4],[0,8]];
 const mf=m=>440*Math.pow(2,(m-69)/12);
 function cello(t,m,dur,vel,pan){const f=mf(m),g=ctx.createGain(),lp=filt('lowpass',650+vel*900,.6),body=filt('peaking',230,1.2);body.gain.value=5;const body2=filt('peaking',520,1.5);body2.gain.value=3;
  const P=ctx.createStereoPanner?ctx.createStereoPanner():null;if(P)P.pan.value=pan;
  const vib=ctx.createOscillator(),vg=ctx.createGain();vib.frequency.value=5.1;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.006,t+Math.min(.6,dur*.5));vib.connect(vg);
  const os=[-5,5].map(dt=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;vg.connect(o.frequency);o.connect(lp);return o});
  lp.connect(body);body.connect(body2);body2.connect(g);if(P){g.connect(P);P.connect(musicBus)}else g.connect(musicBus);
  const a=Math.min(.35,dur*.3),end=t+dur;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16*vel,t+a);g.gain.linearRampToValueAtTime(.12*vel,end-.05);g.gain.exponentialRampToValueAtTime(.0005,end+.7);
  lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(650+vel*900,t+a);
  os.forEach(o=>{o.start(t);o.stop(end+.8)});vib.start(t);vib.stop(end+.8)}
 let mT=0,mi=0,bi=0,bT=0;
 function schedule(){if(!ctx)return;const now=ctx.currentTime,ahead=now+1.2;
  if(!musicOn){mT=Math.max(mT,now);bT=Math.max(bT,now);return}
  while(mT<ahead){const[m,b]=MEL[mi];if(m)cello(mT,m,b*BEAT*.98,.75+.25*Math.random(),.15);mT+=b*BEAT;mi=(mi+1)%MEL.length}
  while(bT<ahead){const[m,b]=BASS[bi];if(m)cello(bT,m,b*BEAT*.99,.55,-.2);bT+=b*BEAT;bi=(bi+1)%BASS.length}}
 function startMusic(){mT=bT=ctx.currentTime+1.5;setInterval(schedule,250)}
 let birdT=3,bleatT=6;
 function update(dt,pl){if(!ctx)return;const l=ctx.listener,x=pl.x,y=pl.y+1.6,z=pl.z;
  if(l.positionX){l.positionX.value=x;l.positionY.value=y;l.positionZ.value=z;l.forwardX.value=0;l.forwardY.value=0;l.forwardZ.value=-1;l.upX.value=0;l.upY.value=1;l.upZ.value=0}else{l.setPosition(x,y,z);l.setOrientation(0,0,-1,0,1,0)}
  setPos(em.river,riverX(z),0,z);em.rb.frequency.value=800+160*Math.sin(ctx.currentTime*.3);
  em.wind.gain.value=.5+.4*Math.sin(ctx.currentTime*.21)*Math.sin(ctx.currentTime*.13+1);
  birdT-=dt;if(birdT<0){birdT=1.5+Math.random()*5;const a=Math.random()*6.28,r=8+Math.random()*12;play('bird',{x:x+Math.cos(a)*r,y:4,z:z+Math.sin(a)*r})}
  bleatT-=dt;if(bleatT<0){bleatT=9+Math.random()*14;const s=sheep[Math.floor(Math.random()*sheep.length)];play('bleat',s.position)}}
 return{init,play,update,toggleMusic(){musicOn=!musicOn;if(ctx)musicBus.gain.setTargetAtTime(musicOn?.34:0,ctx.currentTime,.3);return musicOn},
  toggleSound(){soundOn=!soundOn;if(ctx){sfxBus.gain.value=soundOn?1:0;ambBus.gain.value=soundOn?1:0}return soundOn}}})();
const SND=(n,...a)=>AU&&AU.play(n,...a);
