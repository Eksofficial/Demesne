import re,sys
P='/home/user/demo/index.html'
s=open(P).read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    if n!=cnt: print('COUNT',n,'for',old[:90]);sys.exit(1)
    s=s.replace(old,new)
# ---- CSS ----
css=r"""
#fade{transition:opacity 1.1s cubic-bezier(.45,0,.25,1)!important}
#fade .fdT{display:flex;flex-direction:column;align-items:center;gap:8px}#fade .fdT small{font-size:17px;font-weight:500;color:#E8D2B8;opacity:.85}
#lbT,#lbB{position:fixed;left:0;right:0;height:0;background:#120b10;z-index:25;transition:height .9s cubic-bezier(.45,0,.25,1);pointer-events:none}#lbT{top:0}#lbB{bottom:0}
body.cine #lbT,body.cine #lbB{height:12vh}
#cap{position:fixed;left:50%;bottom:3.2vh;transform:translateX(-50%);width:min(760px,88vw);text-align:center;font-size:clamp(15px,2.3vh,21px);line-height:1.35;color:#F6E7D0;z-index:26;opacity:0;transition:opacity .38s;pointer-events:none;text-shadow:0 2px 6px rgba(0,0,0,.5)}
#skip{position:fixed;right:18px;top:calc(12vh - 46px);z-index:27;display:none;font:600 14px 'Fredoka',sans-serif;border:1.5px solid rgba(255,214,150,.5);border-radius:999px;padding:6px 14px;background:rgba(58,38,28,.85);color:#F6E7D0;cursor:pointer}
#skip:hover,#skip:focus-visible{background:#F3B85A;color:#3A261C;outline:none}
body.cine #top,body.cine #hot,body.cine #side,body.cine #prompt,body.cine #use,body.cine #joy,body.cine #tut,body.cine #ring,body.cine #toast,body.cine .vbub{visibility:hidden!important}
#tut{position:fixed;right:14px;top:64px;width:250px;z-index:6;display:none;padding:10px 12px;border-radius:14px;background:rgba(52,34,25,.9);border:1.5px solid rgba(255,214,150,.35);box-shadow:0 6px 18px rgba(40,20,10,.28);transition:border-color .3s,background .3s}
#tut.ok{border-color:#B8E07A;background:rgba(60,70,30,.92)}#tutN{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}#tutT{display:block;font-size:17px;color:var(--amber);margin:2px 0 4px}#tutH{font-size:13px;line-height:1.4;color:var(--cream);margin:0}
#tutSkip{margin-top:8px;font:500 12px 'Fredoka',sans-serif;background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;padding:0}
@media (max-width:760px){#tut{right:8px;width:200px;padding:8px 10px}#tutT{font-size:15px}#tutH{font-size:12px}}
.vbub{position:fixed;z-index:4;display:none;transform:translate(-50%,-100%);width:22px;height:22px;border-radius:50%;background:#F3B85A;color:#3A261C;font:700 15px/22px 'Fredoka',sans-serif;text-align:center;pointer-events:none;box-shadow:0 2px 0 #9A5A2A}
#talk{left:50%;top:auto;bottom:118px;transform:translateX(-50%);width:min(620px,94vw);padding:12px 14px}
#talk .tkW{display:flex;gap:14px;align-items:flex-start}#tkPic{width:96px;height:96px;image-rendering:pixelated;border-radius:12px;border:2px solid var(--amber);flex:none}
.tkR{flex:1;min-width:0}#tkName{font-size:18px;color:var(--amber)}#tkName .hearts{color:#F4A0B4;font-size:13px;margin-left:8px;letter-spacing:1px}
#talk #tkTxt{color:var(--cream);font-size:16px;min-height:66px;margin:6px 0 8px;line-height:1.4}#tkNext{float:right;min-width:80px}
@media (pointer:coarse){#talk{bottom:172px}}@media (max-width:640px){#tkPic{width:64px;height:64px}#talk #tkTxt{font-size:14px;min-height:58px}}
.vpic{width:34px;height:34px;image-rendering:pixelated;border-radius:8px;float:left;margin:0 9px 0 0}
#settings{left:auto;right:16px;top:50%;transform:translateY(-50%);width:min(380px,92vw);max-height:90vh}
@media (max-width:640px){#settings{right:4vw}}
#settings .fxb{display:flex;flex-direction:column;align-items:flex-start;width:100%;margin:0 0 6px;text-align:left;background:rgba(255,214,150,.12);color:var(--cream);border:2px solid transparent;padding:7px 12px}
#settings .fxb small{font-weight:400;font-size:12px;color:var(--muted)}#settings .fxb.on{border-color:var(--amber);background:rgba(243,184,90,.24)}#settings .fxb.on span:after{content:'  ✓';color:var(--amber)}
.vrow{display:flex;align-items:center;gap:10px;margin:5px 0;font-size:14px}.vrow span{width:84px}.vrow input{flex:1;accent-color:#F3B85A}.vrow b{width:30px;text-align:right;font-size:13px;color:var(--muted)}
.krow{display:flex;align-items:center;justify-content:space-between;margin:5px 0;font-size:14px}#settings .krow button{min-width:110px;padding:5px 10px}#settings .krow button.wait{background:#FFE07A}
.knote{font-size:12px!important;margin:6px 0 0!important}
#settings #keyReset,#settings #tutSkip2{width:100%;margin-top:8px;background:rgba(255,214,150,.2);color:var(--cream)}
#finale{z-index:31}
"""
rep('</style>',css+'</style>')
# ---- HTML ----
gear='<button id="bSet" aria-label="Settings" title="Settings (Esc)"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="6.2" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="2.5 2.37"/><circle cx="9" cy="9" r="4.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="9" r="1.6" fill="currentColor"/></svg></button><button id="bMus"'
rep('<button id="bMus"',gear)
html="""<div id="lbT"></div><div id="lbB"></div><div id="cap"></div><button id="skip">Skip intro ▸</button>
<div id="tut"><span id="tutN"></span><b id="tutT"></b><p id="tutH"></p><button id="tutSkip">Skip tutorial</button></div>
<div id="talk" class="p dlg" role="dialog" aria-label="Conversation"><div class="tkW"><img id="tkPic" alt=""><div class="tkR"><b id="tkName"></b><p id="tkTxt"></p><button id="tkNext">Next</button></div></div></div>
<div id="settings" class="p dlg" role="dialog" aria-label="Settings"><h2>Settings</h2><h3>Screen effect</h3><div id="fxList"></div><h3>Volume</h3><div id="volList"></div><h3>Controls</h3><div id="keyList"></div><button id="keyReset">Reset keys</button><button id="tutSkip2">Skip the tutorial</button><button class="close" id="setClose">Close</button></div>
<div id="finale" class="p dlg" role="dialog" aria-label="The mill turns again"><h2>The mill turns again</h2><div id="fnBody"></div><button class="close" id="fnGo">Keep playing</button></div>
<div id="toast"></div>"""
rep('<div id="toast"></div>',html)
# ---- early globals ----
rep("let PIX=1;","let PIX=1;var FXMODE=0,EXTRA_T=[],BIND={up:'w',down:'s',left:'a',right:'d',use:' ',next:'e',prev:'q',journal:'j'};")
rep("PIX=Math.min(3.2,Math.max(2,h/300));","PIX=[0,0,1.35,2,2.3,1.6,3][FXMODE|0]||Math.min(3.2,Math.max(2,h/300));")
# post: dither toggle
rep("wfog:{value:0}},","wfog:{value:0},dith:{value:1}},")
rep("uniform float wfog;varying vec2 vUv;","uniform float wfog;uniform float dith;varying vec2 vUv;")
rep(" {vec2 q=mod(floor(vUv*res),4.);"," if(dith>.5){vec2 q=mod(floor(vUv*res),4.);")
# crt: modes
rep("uniforms:{tP:{value:rt2.texture},lres:{value:new THREE.Vector2(4,4)},dpx:{value:1}},","uniforms:{tP:{value:rt2.texture},lres:{value:new THREE.Vector2(4,4)},dpx:{value:1},mode:{value:0},tm:{value:0}},")
old_crt_head="fragmentShader:`uniform sampler2D tP;uniform vec2 lres;uniform float dpx;varying vec2 vUv;\nvoid main(){vec2 q=vUv*lres;"
assert old_crt_head in s
new_crt_head="fragmentShader:`uniform sampler2D tP;uniform vec2 lres;uniform float dpx;uniform float mode;uniform float tm;varying vec2 vUv;\nfloat h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nvec3 crtF(){vec2 q=vUv*lres;"
s=s.replace(old_crt_head,new_crt_head)
old_crt_tail=" vec2 d=vUv-.5;o*=1.-.35*dot(d,d);\n gl_FragColor=vec4(o,1.);}`});"
assert s.count(old_crt_tail)==1
new_crt_tail=r""" vec2 d=vUv-.5;o*=1.-.35*dot(d,d);return o;}
void main(){vec3 o;vec2 d=vUv-.5;
 if(mode<.5)o=crtF();
 else if(mode<1.5){vec2 ip=floor(vUv*lres)+.5;o=texture2D(tP,ip/lres).rgb*1.04;o*=1.-.22*dot(d,d);}
 else if(mode<2.5){vec3 c=texture2D(tP,vUv).rgb;vec3 g=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785398;g+=texture2D(tP,vUv+vec2(cos(a),sin(a))*2.6/lres).rgb;}g/=8.;
  o=mix(c,g,.22)+max(g-.5,0.)*.55;float l=dot(o,vec3(.299,.587,.114));o=mix(vec3(l),o,1.1)*1.03;o*=1.-.3*dot(d,d);}
 else if(mode<3.5){vec2 uv=vUv+vec2(0.,(h1(vec2(floor(tm*12.),1.))-.5)*.003);vec3 c=texture2D(tP,uv).rgb;float l=dot(c,vec3(.299,.587,.114));
  vec3 sep=vec3(l*1.08+.04,l*.94+.025,l*.74+.01);o=mix(c,sep,.62);o+=(h1(floor(vUv*lres*1.5)+floor(tm*24.))-.5)*.08;
  o*=1.+(h1(vec2(floor(tm*12.),3.))-.5)*.06;float sc=h1(vec2(floor(tm*5.),7.));if(sc>.72){float xs=h1(vec2(floor(tm*5.),9.));o*=1.-.3*smoothstep(.0018,0.,abs(vUv.x-xs));}
  o*=1.-.95*pow(clamp(dot(d,d)*1.7,0.,1.),1.4);}
 else if(mode<4.5){float ln=floor(vUv.y*lres.y);float tb=fract(tm*.06);float inB=1.-smoothstep(0.,.035,abs(vUv.y-tb));
  float jit=(h1(vec2(ln,floor(tm*24.)))-.5)*.5/lres.x+inB*(h1(vec2(ln,floor(tm*30.)))-.5)*7./lres.x+sin(vUv.y*9.+tm*2.)*.6/lres.x;vec2 uv=vUv+vec2(jit,0.);float off=1.4/lres.x;
  o=vec3(texture2D(tP,uv+vec2(off,0.)).r,texture2D(tP,uv).g,texture2D(tP,uv-vec2(off*1.2,0.)).b);float l=dot(o,vec3(.299,.587,.114));o=mix(vec3(l),o,.82)*vec3(1.03,.98,1.05);
  o+=(h1(floor(gl_FragCoord.xy/2.)+fract(tm)*91.)-.5)*.07+inB*.18*h1(vec2(floor(vUv.x*160.),floor(tm*30.)));o*=.9+.1*sin(gl_FragCoord.y*3.14159/max(1.,dpx*.6));o*=1.-.45*dot(d,d);}
 else if(mode<5.5){vec3 c=texture2D(tP,vUv).rgb;vec2 pp=gl_FragCoord.xy/max(1.,dpx*.5);float pn=h1(floor(pp/2.))*.55+h1(floor(pp/6.))*.45;float fib=h1(vec2(floor(pp.y/2.),floor(pp.x/30.)));
  float l=dot(c,vec3(.299,.587,.114));o=mix(vec3(l),c,.85);o=mix(o,vec3(.98,.93,.83),.14);o=floor(o*10.+.5)/10.;o*=.93+.07*pn+.03*fib;float v=smoothstep(.12,.42,dot(d,d)*1.6);o=mix(o,vec3(.95,.88,.76),v*.55);}
 else{vec2 ip=floor(vUv*lres)+.5;vec3 c=texture2D(tP,ip/lres).rgb;float l=dot(c,vec3(.299,.587,.114));vec2 q=mod(floor(vUv*lres),2.);
  float b=(q.x<.5?(q.y<.5?0.:.75):(q.y<.5?.5:.25))-.375;float st=clamp(floor(l*4.2+b*.9),0.,3.);
  o=st<.5?vec3(.07,.17,.11):st<1.5?vec3(.21,.38,.2):st<2.5?vec3(.55,.67,.29):vec3(.85,.9,.6);vec2 cell=fract(vUv*lres);o*=.93+.07*step(.12,min(cell.x,cell.y));}
 gl_FragColor=vec4(o,1.);}`});"""
s=s.replace(old_crt_tail,new_crt_tail)
rep('assets.js?v=5','assets.js?v=6')
# ---- MILL early, trees clear around it ----
rep("const QUARRY={x0:16.8,z1:-14.2};","const QUARRY={x0:16.8,z1:-14.2};const MILL={x:riverX(-19.5)-RW-2.3,z:-19.5};solids.push({x:MILL.x,z:MILL.z,r:0,box:[MILL.x-1.85,MILL.x+1.85,MILL.z-2.2,MILL.z+2.05]});")
rep("function blockedTree(x,z){return inClear(x,z)||","function blockedTree(x,z){return (x-MILL.x)**2+(z-MILL.z)**2<34||(x>-1.2&&x<3.4&&z>-18&&z<-8)||inClear(x,z)||")
rep("]].forEach(a=>makeTree(...a));","]].filter(a=>(a[0]-MILL.x)**2+(a[1]-MILL.z)**2>30).forEach(a=>makeTree(...a));")
# ---- targetInfo, act, finishAct ----
rep(" const t=tileAt(p.x+f.x*.95,p.z+f.z*.95)||tileAt(p.x,p.z);if(t){"," for(const fn of EXTRA_T)fn(R_,d2,p);\n const t=tileAt(p.x+f.x*.95,p.z+f.z*.95)||tileAt(p.x,p.z);if(t){")
rep(" if(T.kind==='shelf'){openDlg('journal');return}"," if(T.kind==='shelf'){openDlg('journal');return}\n if(T.kind==='talk'){talkTo(T.v);return}")
rep(" const face=T.t||T.s||"," const face=T.at||T.t||T.s||")
rep("mine:.95,slash:.55,pet:1.1};","mine:.95,slash:.55,pet:1.1,mill:2.4};")
rep("if(k==='build')SND('chop',S.act.pos)}","if(k==='build'||k==='mill')SND('chop',S.act.pos)}")
rep(" S.energy=Math.max(0,S.energy-(T.cost||0));S.min+=T.cost?6:0;const P=A.pos;\n"," S.energy=Math.max(0,S.energy-(T.cost||0));S.min+=T.cost?6:0;const P=A.pos;\n if(T.kind==='mill'){millStage(P);return}\n")
rep("const K={chop:'1H_Melee_Attack_Chop',","const K={cheer:'Cheer',mill:'1H_Melee_Attack_Chop',chop:'1H_Melee_Attack_Chop',")
rep("anim(K,A.k==='build'?{dur:.75,force:1}:","anim(K,(A.k==='build'||A.k==='mill')?{dur:.75,force:1}:")
# ---- clients ----
rep("'The miller by the weir',","'Bram the miller',")
rep("$('bdList').innerHTML=S.orders.map((o,i)=>`<div class=\"ord${o.done?' done':''}\"><div><b>${o.who}</b>","$('bdList').innerHTML=S.orders.map((o,i)=>`<div class=\"ord${o.done?' done':''}\"><div>${vpic(o.who)}<b>${o.who}</b>")
# ---- winter card mentions the mill ----
rep("<span><b>${S.coins}</b>coins</span></div>`;","<span><b>${S.coins}</b>coins</span></div><p>${S.mill>=4?'Down by the weir, the old mill is turning, and Bram has bread to share all winter.':'Down by the weir, the old mill still stands idle. You can keep working on it.'}</p>`;")
# ---- sleep fades ----
rep("function sleep(forced){fading=true;$('fade').textContent=`Day ${S.day+1}`;$('fade').style.opacity=1;","function sleep(forced){fading=true;fadeTxt(S.day+1,'');$('fade').style.opacity=1;")
rep("  player.position.set(DOOR.x,hgt(DOOR.x,DOOR.z+.8),DOOR.z+.8);player.rotation.y=0;hud();\n  setTimeout(()=>{$('fade').style.opacity=0;fading=false;toast((forced?'You nodded off outside. ':'')+night.msg+' New forage and dig spots are out.',5);winterCheck()},700)},700)}",
    "  player.position.set(DOOR.x,hgt(DOOR.x,DOOR.z+.8),DOOR.z+.8);player.rotation.y=0;hud();fadeTxt(S.day,daySub());\n  setTimeout(()=>{$('fade').style.opacity=0;fading=false;toast((forced?'You nodded off outside. ':'')+night.msg+' New forage and dig spots are out.',5);winterCheck()},1500)},1150)}")
# ---- audio volumes + blip ----
rep("  pop:()=>{const t=ctx.currentTime;","  blip:id=>{const t=ctx.currentTime,f={wren:660,ada:440,bram:520}[id]||560;tone(sfxBus,t,f*(.92+Math.random()*.16),.06,.05,'triangle')},\n  pop:()=>{const t=ctx.currentTime;")
rep(""" return{init,play,update,toggleMusic(){musicOn=!musicOn;if(ctx)musicBus.gain.setTargetAtTime(musicOn?.34:0,ctx.currentTime,.3);return musicOn},
  toggleSound(){soundOn=!soundOn;if(ctx){sfxBus.gain.value=soundOn?1:0;ambBus.gain.value=soundOn?1:0}return soundOn}}})();""",
""" const VOL={master:1,music:1,sfx:1,amb:1};function applyVol(){if(!ctx)return;master.gain.value=.45*VOL.master;musicBus.gain.setTargetAtTime(musicOn?.34*VOL.music:0,ctx.currentTime,.08);sfxBus.gain.value=soundOn?VOL.sfx:0;ambBus.gain.value=soundOn?VOL.amb:0}
 return{init(){const r=init();applyVol();return r},play,update,setVol(v){Object.assign(VOL,v);applyVol()},toggleMusic(){musicOn=!musicOn;if(ctx)musicBus.gain.setTargetAtTime(musicOn?.34*VOL.music:0,ctx.currentTime,.3);return musicOn},
  toggleSound(){soundOn=!soundOn;applyVol();return soundOn}}})();""")
# ---- input ----
rep("addEventListener('keydown',e=>{if($('start').style.display!=='none')return;const k=e.key.toLowerCase();if(e.repeat&&(k===' '||k==='e'||k==='q'||k==='j'))return;\n if(S.boardOpen){if(k==='escape'||k===' '){e.preventDefault();closeBoard()}return}if(S.dlg){",
    "addEventListener('keydown',e=>{if($('start').style.display!=='none')return;if(captKey(e))return;const k=e.key.toLowerCase();if(e.repeat&&(k===BIND.use||k===BIND.next||k===BIND.prev||k===BIND.journal||k===' '))return;\n if(CINE.on){if(k==='escape'||k==='enter'||k===' '||k===BIND.use){e.preventDefault();skipCine()}return}\n if(S.boardOpen){if(k==='escape'||k===' '||k===BIND.use){e.preventDefault();closeBoard()}return}if(S.dlg){if(S.dlg==='settings'){if(k==='escape'){e.preventDefault();closeDlg()}return}if(S.dlg==='talk'){if(k==='escape'){e.preventDefault();closeDlg()}else if(k===' '||k==='enter'||k===BIND.use){e.preventDefault();talkNext()}return}if(S.dlg==='finale'){if(k==='escape'||k==='enter'||k===' '){e.preventDefault();closeDlg()}return}")
rep("if(k==='escape'||k===' '||k==='j'||(S.dlg==='sleepq'&&k==='n')){e.preventDefault();closeDlg()}return}if(k==='j'){openDlg('journal');return}keys[k]=true;\n if(k===' '){e.preventDefault();HOLD.key=true;act()}if(k==='e')cycleTool(1);if(k==='q')cycleTool(-1);",
    "if(k==='escape'||k===' '||k===BIND.journal||(S.dlg==='sleepq'&&k==='n')){e.preventDefault();closeDlg()}return}if(k==='escape'){e.preventDefault();openDlg('settings');return}if(k===BIND.journal){openDlg('journal');return}keys[k]=true;\n if(k===BIND.use){e.preventDefault();HOLD.key=true;act()}if(k===BIND.next)cycleTool(1);if(k===BIND.prev)cycleTool(-1);")
rep("addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k===' ')HOLD.key=false});","addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k===BIND.use||k===' ')HOLD.key=false});")
# pad
rep("const menu=root=>{const bs=[...root.querySelectorAll('button:not([disabled])')].filter(e=>e.offsetParent!==null);if(!bs.length)return;let i=bs.indexOf(document.activeElement);",
    "const menu=root=>{const bs=[...root.querySelectorAll('button:not([disabled]),input[type=range]')].filter(e=>e.offsetParent!==null);if(!bs.length)return;let i=bs.indexOf(document.activeElement);const ae=document.activeElement;if(ae&&ae.type==='range'&&i>=0){const st=press(15)?5:press(14)?-5:0;if(st){ae.value=Math.max(0,Math.min(100,+ae.value+st));ae.dispatchEvent(new Event('input',{bubbles:true}));return}}")
rep(" if($('start').style.display!=='none'){if(PAD.con===false){}if(press(0)||press(9))$('go').click()}"," if($('start').style.display!=='none'){if(PAD.con===false){}if(press(0)||press(9))$('go').click()}\n else if(CINE.on){if(press(0)||press(1)||press(9))skipCine();PAD.mx=PAD.mz=PAD.m=0}")
rep(" else if(S.dlg){if(press(1)||press(3))closeDlg();else menu($(S.dlg));"," else if(S.dlg){if(S.dlg==='talk'){if(press(0)||press(7))talkNext();else if(press(1))closeDlg()}else if(press(1)||(press(3)&&S.dlg!=='settings')||(press(9)&&S.dlg==='settings'))closeDlg();else menu($(S.dlg));")
rep("if(press(3)||press(9))openDlg('journal')}","if(press(3))openDlg('journal');if(press(9))openDlg('settings')}")
rep("Triangle for the journal',5)","Triangle for the journal, Options for settings',5)")
# frame
rep("let mx=0,mz=0;if(keys.w||keys.arrowup)mz-=1;if(keys.s||keys.arrowdown)mz+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;",
    "let mx=0,mz=0;if(keys[BIND.up]||keys.arrowup)mz-=1;if(keys[BIND.down]||keys.arrowdown)mz+=1;if(keys[BIND.left]||keys.arrowleft)mx-=1;if(keys[BIND.right]||keys.arrowright)mx+=1;")
rep(" if(mx||mz){goal=null;if(S.act&&S.act.t>.15)S.act=null}"," if(CINE.on){mx=mz=0;goal=null}\n if(mx||mz){goal=null;if(S.act&&S.act.t>.15)S.act=null}")
rep("!(keys.w||keys.a||keys.s||keys.d||","!(keys[BIND.up]||keys[BIND.left]||keys[BIND.down]||keys[BIND.right]||")
rep("tickWeather(dt,time,h,day);","tickWeather(dt,time,h,day);tickP8(dt,time);")
rep(" if(running&&Math.floor(time*2)!==frame._h){"," if(CINE.on)cineCam(dt);\n if(running&&Math.floor(time*2)!==frame._h){")
# go button
m=re.search(r"\$\('go'\)\.addEventListener\('click',\(\)=>\{if\(AU\)AU\.init\(\);.*?canvas\.focus\(\)\}\);",s)
assert m; s=s[:m.start()]+"$('go').addEventListener('click',beginGame);"+s[m.end():]
# insert block before camOff
blk=open('/home/user/patch/p8_block.js').read()
rep("const camOff=new THREE.Vector3(",blk+"\nconst camOff=new THREE.Vector3(")
# debug hook
rep("window.__game={scene,","window.__game={MILL,VILL,talkTo,talkNext,TUT,TSTEPS,startTut,endTut,CINE,skipCine,beginGame,setFx,CFG,BIND,millStage,refreshMill,MILLG,portrait,crt,post,renderSettings,millFinale,scene,")
open(P,'w').write(s)
print('ok',len(s))
