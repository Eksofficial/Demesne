p='/home/user/demo/index.html';s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt,(old[:70],s.count(old));s=s.replace(old,new)
i=s.index("function targetInfo(){");j=s.index("const sel=new THREE.Mesh(",i)
body=s[i:j]
R=[("function targetInfo(){","function targetInfo(){const C=[];const R_=x=>{C.push(x)};"),
("if(d2(WOOD)<4.4)return ","if(d2(WOOD)<4.4)R_("),
(":{label:`Woodpile: ${S.wood} logs. Bring logs to stack`,none:true};",":{label:`Woodpile: ${S.wood} logs. Bring logs to stack`,none:true});"),
("if(bs)return bs.kind==='dig'?","if(bs)R_(bs.kind==='dig'?"),
("label:`Gather the ${FORAGE[bs.kind]}`,tool:4,cost:0}}","label:`Gather the ${FORAGE[bs.kind]}`,tool:4,cost:0})}"),
("if(!S.bridge&&d2(BRIDGE)<3.2)return ","if(!S.bridge&&d2(BRIDGE)<3.2)R_("),
("(you carry ${S.logs} logs)`,none:true};","(you carry ${S.logs} logs)`,none:true});"),
("if(dir.dot(f)>.2||bd<1.4)return{kind:'tree'","if(dir.dot(f)>.2||bd<1.4)R_({kind:'tree'"),
("cost:S.skill.wood.lv>=3?2:4}}","cost:S.skill.wood.lv>=3?2:4})}"),
("if(d2(BIN)<3.6){const v=bagValue();return{kind:'bin'","if(d2(BIN)<3.6){const v=bagValue();R_({kind:'bin'"),
("'Open the seed shop',tool:4}}","'Open the seed shop',tool:4})}"),
("if(d2(BOARD)<4.4)return{kind:'board',label:'Read the order board',tool:4};","if(d2(BOARD)<4.4)R_({kind:'board',label:'Read the order board',tool:4});"),
("if(d2(DOOR)<3)return{kind:'door'","if(d2(DOOR)<3)R_({kind:'door'"),
("of ${coldNeed(S.day)} logs)`,tool:4};","of ${coldNeed(S.day)} logs)`,tool:4});"),
("if(d2(FIRE)<4.5&&S.energy<100)return{kind:'fire',label:'Warm up by the fire',tool:4};","if(d2(FIRE)<4.5&&S.energy<100)R_({kind:'fire',label:'Warm up by the fire',tool:4});"),
("if(t){const a=tileAction(t);return Object.assign({kind:'tile',t},a)}\n return null}",
 """if(t){const a=tileAction(t);R_(Object.assign({kind:'tile',t},a))}
 if(!C.length)return null;
 // like Luma Island: the tool in your hand decides what you do; hands and interactions work with anything
 const fits=c=>!c.none&&c.tool===S.tool,free=c=>!c.none&&(c.tool===undefined||c.tool===4);
 const T=C.find(fits)||C.find(free)||C.find(c=>!c.none)||C[0];
 if(!T.none&&T.tool!==undefined&&T.tool!==4&&T.tool!==S.tool){T.wrong=true;T.need=T.tool;T.label=`${T.label} · needs the ${TOOLN[T.tool]} (${T.tool+1})`}
 return T}""")]
for a,b in R:
    assert body.count(a)==1,(a[:60],body.count(a));body=body.replace(a,b)
assert body.count("return")==2,body.count("return")
s=s[:i]+"const TOOLN=['axe','hoe','seeds','watering can','hands'];\n"+body+s[j:]

rep("function act(){if(S.act||fading||S.dlg||S.boardOpen)return;const T=targetInfo();if(!T){SND('deny');return toast('Nothing to do here')}if(T.none){SND('deny');return toast(T.label)}",
 "const REPEAT={tree:1,tile:1,spot:1};\nfunction act(quiet){if(S.act||fading||S.dlg||S.boardOpen)return;const T=targetInfo();if(quiet&&(!T||T.none||T.wrong||!REPEAT[T.kind]))return;if(!T){SND('deny');return toast('Nothing to do here')}if(T.none){SND('deny');return toast(T.label)}\n if(T.wrong){SND('deny');return toast(`Switch to the ${TOOLN[T.need]} with ${T.need+1}`+(matchMedia('(pointer:coarse)').matches?' or tap it below':', Q or E'))}")
rep("if(T.cost&&S.energy<T.cost){SND('deny');return toast('Too tired. Sleep in the cottage')}","if(T.cost&&S.energy<T.cost){if(quiet)return;SND('deny');return toast('Too tired. Sleep in the cottage')}")
rep(" if(T.tool!==undefined&&T.tool!==S.tool)setTool(T.tool);\n","")

i=s.index("addEventListener('keydown',e=>{if($('start').style.display!=='none')return;");j=s.index("function collide(",i)
s=s[:i]+r"""const HOLD={key:false,mouse:false,btn:false};let holdCD=0;
const cycleTool=d=>setTool((S.tool+d+5)%5);
addEventListener('keydown',e=>{if($('start').style.display!=='none')return;const k=e.key.toLowerCase();if(e.repeat&&(k===' '||k==='e'||k==='q'||k==='j'))return;
 if(S.boardOpen){if(k==='escape'||k===' '){e.preventDefault();closeBoard()}return}if(S.dlg){if(k==='escape'||k===' '||k==='j'){e.preventDefault();closeDlg()}return}if(k==='j'){openDlg('journal');return}keys[k]=true;
 if(k===' '){e.preventDefault();HOLD.key=true;act()}if(k==='e')cycleTool(1);if(k==='q')cycleTool(-1);
 if(k>='1'&&k<='5'){if(k==='3'&&S.tool===2)cycleSeed();else setTool(+k-1)}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k===' ')HOLD.key=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;HOLD.key=HOLD.mouse=HOLD.btn=false});
const ub=$('use');ub.addEventListener('pointerdown',e=>{e.preventDefault();HOLD.btn=true;act()});
['pointerup','pointercancel','pointerleave'].forEach(t=>ub.addEventListener(t,()=>{HOLD.btn=false}));
ub.addEventListener('contextmenu',e=>e.preventDefault());
$('prompt').addEventListener('click',()=>{const T=targetInfo();if(T&&T.wrong)setTool(T.need)});
canvas.addEventListener('wheel',e=>{if(!running||S.dlg||S.boardOpen)return;e.preventDefault();cycleTool(e.deltaY>0?1:-1)},{passive:false});
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3(),ndc=new THREE.Vector2();
const JOY={id:null,x0:0,y0:0,dx:0,dy:0};const joyEl=$('joy'),knob=$('knob');
// mouse: the farmer turns to the cursor; left button uses the tool, hold it to keep going
canvas.addEventListener('pointerdown',e=>{if(!running)return;
 if(e.pointerType==='mouse'){if(e.button!==0)return;ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,camera);plane.constant=-player.position.y;
  if(ray.ray.intersectPlane(plane,hit)){const dx=hit.x-player.position.x,dz=hit.z-player.position.z;if(dx*dx+dz*dz>.09&&!S.act)player.rotation.y=Math.atan2(dx,dz)}
  HOLD.mouse=true;act();return}
 // touch: a floating stick wherever the thumb lands
 if(JOY.id===null){JOY.id=e.pointerId;JOY.x0=e.clientX;JOY.y0=e.clientY;JOY.dx=JOY.dy=0;joyEl.style.display='block';joyEl.style.left=e.clientX+'px';joyEl.style.top=e.clientY+'px';knob.style.transform='translate(-50%,-50%)';try{canvas.setPointerCapture(e.pointerId)}catch(_){}}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==JOY.id)return;let dx=e.clientX-JOY.x0,dy=e.clientY-JOY.y0;const d=Math.hypot(dx,dy),M=46;if(d>M){dx*=M/d;dy*=M/d}JOY.dx=dx/M;JOY.dy=dy/M;knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`});
const joyEnd=e=>{if(e.pointerId!==JOY.id)return;JOY.id=null;JOY.dx=JOY.dy=0;joyEl.style.display='none'};
canvas.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')HOLD.mouse=false;joyEnd(e)});canvas.addEventListener('pointercancel',joyEnd);
addEventListener('pointerup',e=>{if(e.pointerType==='mouse')HOLD.mouse=false});
let goal=null;

"""+s[j:]

rep("let mx=0,mz=0;if(keys.w||keys.arrowup)mz-=1;if(keys.s||keys.arrowdown)mz+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;",
 "let mx=0,mz=0;if(keys.w||keys.arrowup)mz-=1;if(keys.s||keys.arrowdown)mz+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;\n const jm=Math.hypot(JOY.dx,JOY.dy);if(jm>.18){mx+=JOY.dx;mz+=JOY.dy}")
rep("if(moving){const l=Math.hypot(mx,mz);mx/=l;mz/=l;const sp=4.3*dt;",
 "if(moving){const l=Math.hypot(mx,mz);const sl=jm>.18&&!(keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright)?Math.min(1,.35+jm*.75):1;mx/=l;mz/=l;const sp=4.3*dt*sl;")
rep("   if(p>=1){S.act=null;finishAct(A)}}","   if(p>=1){S.act=null;finishAct(A);holdCD=.12}}")
rep(" // target highlight + prompt\n"," // hold the button to keep chopping, digging, planting or watering\n holdCD-=dt;if((HOLD.key||HOLD.mouse||HOLD.btn)&&running&&holdCD<=0&&!S.act&&!fading)act(true);\n // target highlight + prompt\n")
rep("if(T){$('prompt').style.display='flex';$('pt').textContent=T.label}else $('prompt').style.display='none';",
 "if(T){$('prompt').style.display='flex';$('pt').textContent=T.label;$('prompt').classList.toggle('wrong',!!T.wrong)}else $('prompt').style.display='none';")
rep("const camOff=new THREE.Vector3(0,14.5*.85,19.5*.85)","const camOff=new THREE.Vector3(0,14.5*.85*.85,19.5*.85*.85)")
rep('<div id="prompt" class="p"><kbd>E</kbd><span id="pt"></span></div>','<div id="prompt" class="p"><kbd id="pk">Space</kbd><span id="pt"></span></div>\n<div id="joy"><div id="knob"></div></div>')
rep("Move with WASD or a tap. Use with E, Space or a tap. J opens the journal.","Move with WASD, or drag anywhere on a phone. Pick a tool with 1 to 5, Q and E, or the mouse wheel, then use it with Space, a click or the Use button. Hold it to keep going. J opens the journal.")
rep("toast('Tip: walk up to something and press E. Sparkles mean something to find',4)","toast(matchMedia('(pointer:coarse)').matches?'Tip: drag to walk, pick a tool below and hold Use. Sparkles mean something to find':'Tip: pick a tool, walk up to something and hold Space or click. Sparkles mean something to find',5)")
rep("toast('Sold. Press E again to buy seeds')","toast('Sold. Use the crate again to buy seeds')")
css="""
#joy{position:fixed;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;background:rgba(52,34,25,.35);border:2px solid rgba(255,236,200,.35);display:none;z-index:7;pointer-events:none}
#knob{position:absolute;left:50%;top:50%;width:46px;height:46px;border-radius:50%;background:rgba(255,236,200,.7);transform:translate(-50%,-50%)}
#prompt.wrong{color:#F3C08A}#prompt.wrong kbd{background:#E8B07A}
#use{touch-action:none;user-select:none;-webkit-user-select:none}
#c{touch-action:none}
@media (pointer:coarse){#pk{display:none}#prompt{pointer-events:auto;cursor:pointer;padding-left:14px}#use{bottom:96px;right:16px}#hot{bottom:10px;left:50%;transform:translateX(-50%)}#hot button{width:48px;height:48px}#prompt{bottom:162px}}
"""
rep("</style>",css+"</style>")
open(p,'w').write(s);print('ok')
