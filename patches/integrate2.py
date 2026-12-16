import re
p="/home/user/demo/index.html";s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert a in s, "MISSING: "+a[:90]
    s=s.replace(a,b,cnt)
def rerange(start,end,new):
    global s
    i=s.index(start);j=s.index(end,i)
    s=s[:i]+new+s[j:]
# 1 rocks near the bridge (keep rnd order)
rep("rocks.push([x,-.55+k*.4,z,k*1.1,k,k*.9,0,R(-.4,.4),0,jitter(pick(['#C2AE8A','#A89C86','#CDBF9E']),.15)]);",
    "{const a=[x,-.55+k*.4,z,k*1.1,k,k*.9,0,R(-.4,.4),0,jitter(pick(['#C2AE8A','#A89C86','#CDBF9E']),.15)];if(Math.abs(z+1)>1.3)rocks.push(a)}")
rep("if(rnd()<.5)rocks.push([x+s*.25,-.1+k*.3,z+.2,k*.8,k*.6,k*.7,0,R(-.5,.5),0,jitter('#C9B994',.15)]);",
    "if(rnd()<.5){const a=[x+s*.25,-.1+k*.3,z+.2,k*.8,k*.6,k*.7,0,R(-.5,.5),0,jitter('#C9B994',.15)];if(Math.abs(z+1)>1.3)rocks.push(a)}")
# 2 drawTile crops
rerange(" if(t.crop===0)for(const[a,b]of[[-.15,.1],[.12,-.08],[.05,.18]])add(G.sph,seedM,a,.12,b,.045,.045,.045);",
        "\n// starting plot",
        " if(t.crop>=0)cropModel(t,add)}")
rep("tiles.forEach(t=>{if(t.j===1&&t.i<6){t.tilled=true;t.crop=3}else if(t.j===2&&t.i<6){t.tilled=true;t.crop=2}",
    "tiles.forEach(t=>{if(t.j===1&&t.i<6){t.tilled=true;t.crop=3;t.type='pumpkin'}else if(t.j===2&&t.i<6){t.tilled=true;t.crop=t.i<3?2:0;t.type=t.i<3?'pumpkin':'turnip'}")
# starting-plot drawTile runs before core defines cropModel -> defer first draw
rep("else if(t.j===3&&t.i<3){t.tilled=true}drawTile(t)});","else if(t.j===3&&t.i<3){t.tilled=true}});")
# 3 hot click cycles seeds
rep("hot.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTool(+b.dataset.i)});",
    "hot.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(i===2&&S.tool===2)cycleSeed();else setTool(i)});")
# 4 hud
rep("$('pv').textContent=S.pumpkins;$('wv').textContent=S.logs;$('cnt2').textContent=S.seeds}",
    "$('cnt2').textContent=S.seeds[S.seedSel];\n const bag=Object.keys(ITEMS).filter(k=>S[k]>0).map(k=>`<span id=\"it-${k}\" title=\"${ITEMS[k].n[1]}\">${icon(k,17)}<b>${S[k]}</b></span>`);const nf=Object.values(S.finds).reduce((a,b)=>a+b,0);if(nf)bag.push(`<span id=\"it-finds\" title=\"finds to sell\">${icon('penny',17)}<b>${nf}</b></span>`);\n const ih=bag.length?bag.join(''):'<em>Your bag is empty</em>';if($('inv')._h!==ih){$('inv').innerHTML=ih;$('inv')._h=ih}}")
rep('<div id="inv"><span><i style="background:#E07B2A"></i><span id="pv">0</span> pumpkins</span><span><i style="background:#A8784C"></i><span id="wv">0</span> logs</span></div>','<div id="inv"></div>')
# 5 tileAction
rerange("function tileAction(t){","function targetInfo(){",
"""function seedPick(){if(S.seeds[S.seedSel]>0)return S.seedSel;return['turnip','carrot','pumpkin'].find(k=>S.seeds[k]>0)}
function tileAction(t){if(!t.tilled)return{tool:1,label:'Dig the soil',cost:3};
 if(t.crop<0){const k=seedPick();return k?{tool:2,label:`Plant ${CROPS[k].name.toLowerCase()} seeds`,cost:1,seed:k}:{label:'Out of seeds. Buy more at the crate',none:true}}
 if(ripe(t))return{tool:4,label:`Harvest the ${CROPS[t.type].name.toLowerCase()}`,cost:0};
 if(!t.wet)return{tool:3,label:S.can>1?'Water this row':'Water the seedling',cost:2};
 const left=CROPS[t.type].grow-t.crop;return{label:`Watered. Ready in ${left} night${left>1?'s':''}`,none:true}}
""")
# 6 targetInfo additions
rep(" let best=null,bd=4;for(const t of choppable)",
""" {let bs=null,bd2=2.6;for(const sp of spots){if(!sp.alive)continue;const d=d2(sp);if(d<bd2){bd2=d;bs=sp}}
  if(bs)return bs.kind==='dig'?{kind:'spot',s:bs,label:'Dig up the sparkling spot',tool:1,cost:3}:{kind:'spot',s:bs,label:`Gather the ${FORAGE[bs.kind]}`,tool:4,cost:0}}
 if(!S.bridge&&d2(BRIDGE)<3.2)return S.logs>=BCOST.logs&&S.coins>=BCOST.coins?{kind:'bridge',label:`Repair the bridge (${BCOST.logs} logs, ${BCOST.coins} coins)`,tool:4,cost:10}:{label:`Broken bridge. Fix it with ${BCOST.logs} logs and ${BCOST.coins} coins (you carry ${S.logs} logs)`,none:true};
 let best=null,bd=4;for(const t of choppable)""")
rep("label:'Chop the tree',tool:0,cost:4}","label:'Chop the tree',tool:0,cost:S.skill.wood.lv>=3?2:4}")
rep("if(d2(BIN)<3.6)return{kind:'bin',label:S.pumpkins||S.logs?`Sell ${S.pumpkins} pumpkins, ${S.logs} logs at the crate`:'Buy 4 seeds for 40',tool:4};",
    "if(d2(BIN)<3.6){const v=bagValue();return{kind:'bin',label:v?`Sell your bag for ${v} coins`:'Open the seed shop',tool:4}}")
# 7 actKind + DUR
rep("function actKind(T){if(T.kind==='tree')return'chop';if(T.kind==='tile'){const t=T.t;return !t.tilled?'dig':t.crop<0?'plant':t.crop===3?'harvest':'water'}return T.kind}",
    "function actKind(T){if(T.kind==='tree')return'chop';if(T.kind==='spot')return T.s.kind==='dig'?'dig':'harvest';if(T.kind==='bridge')return'build';if(T.kind==='tile'){const t=T.t;return !t.tilled?'dig':t.crop<0?'plant':ripe(t)?'harvest':'water'}return T.kind}")
rep("door:.5,stack:1.2};","door:.5,stack:1.2,build:2.6};")
# 8 act
rep("function act(){if(S.act||fading)return;","function act(){if(S.act||fading||S.dlg||S.boardOpen)return;")
rep(" if(T.kind==='board'){openBoard();return}"," if(T.kind==='board'){openBoard();return}\n if(T.kind==='bin'&&!bagValue()){openDlg('shop');return}")
rep("const face=T.t||(T.kind==='bin'?BIN","const face=T.t||T.s||(T.kind==='bridge'?{x:BX0+1,z:BZ}:T.kind==='bin'?BIN")
rep("if(k==='fire')SND('warm',S.act.pos)}","if(k==='fire')SND('warm',S.act.pos);if(k==='build')SND('chop',S.act.pos)}")
# 9 finishAct
rerange("function finishAct(A){","let fading=false;",
r"""function bagValue(){let v=0;for(const k in ITEMS)v+=S[k]*PRICE(k);for(const k in S.finds)v+=S.finds[k]*FINDS[k].p;return v}
function finishAct(A){const T=A.T;if(T.kind==='tree'&&!T.t.alive)return;if(T.kind==='spot'&&!T.s.alive)return;
 S.energy=Math.max(0,S.energy-(T.cost||0));S.min+=T.cost?6:0;const P=A.pos;
 if(T.kind==='tree'){const t=T.t;t.hp--;t.shake=.4;SND('chop',P);emit({x:t.x,y:t.y+.9,z:t.z},10,['#C89A6A','#E8C9A0','#8B5A3A'],{size:.08,up:3.5,spread:.4});
  emit({x:t.x,y:t.y+2.6,z:t.z},8,t.kind==='pine'?['#4E7A5C','#5E8458']:['#D29A3A','#C8742E','#9EA442'],{size:.1,up:.8,g:2.2,spread:1.4,life:1.6,sp:1});gainXP('wood',2,{x:t.x,y:t.y,z:t.z});
  if(t.hp<=0){t.alive=false;t.dir=player.rotation.y;SND('fall',P);camShake=.3;const n=3+Math.floor(rnd()*3)+(S.skill.wood.lv>=2?1:0);S.logs+=n;popText({x:t.x,y:t.y+.6,z:t.z},`Timber! +${n} logs`,'#FCEBD0',true);
   setTimeout(()=>{fly('logs',{x:t.x,y:t.y,z:t.z},n);emit({x:t.x+Math.sin(t.dir)*2,y:t.y+.3,z:t.z+Math.cos(t.dir)*2},18,['#C8742E','#D29A3A','#8a6a50'],{size:.09,up:2.5,spread:2,life:1.2})},700);
   discover('logs');gainXP('wood',6);ev('chop');if(S.skill.wood.lv>=4&&rnd()<.2)setTimeout(()=>gotFind('heart',{x:t.x,y:t.y,z:t.z}),900);
   const st=mesh(tcyl(.3,.34,.4,8,1.5),tmat('bark.jpg','#c0b09c'),t.x,t.y+.2,t.z);scene.add(st);t.stump=st;t.regrow=S.day+3;t.r=.35}}
 if(T.kind==='tile'){const t=T.t,tp={x:t.x,y:hgt(t.x,t.z),z:t.z};
  if(!t.tilled){t.tilled=true;SND('dig',P);emit(tp,12,['#7a5a40','#9a7a5e','#5e4430'],{size:.08,up:3});gainXP('farm',1)}
  else if(t.crop<0){const k=T.seed||seedPick();if(!k||S.seeds[k]<=0)return;if(k!==S.seedSel)setSeed(k);t.crop=0;t.type=k;S.seeds[k]--;SND('plant',P);gainXP('farm',1,tp);emit(tp,5,['#E8D9B0'],{size:.05,up:2})}
  else if(ripe(t)){const c=CROPS[t.type];const n=1+(S.skill.farm.lv>=3&&rnd()<.25?1:0);S[c.item]+=n;t.crop=-1;t.wet=false;SND('harvest',P);
   emit({x:t.x,y:tp.y+.3,z:t.z},10,['#6E9A3E','#9CC25A',c.col],{size:.08,up:3.5});sparkle(tp,n>1?16:8,n>1?'#FFE07A':'#FFF2C8');if(n>1)popText(tp,'Double harvest!','#F3B85A',true);
   const isNew=discover(c.item);if(isNew)banner(`New crop: ${c.name}`,'Added to your journal',c.col,icon(c.item,34));if(t.type==='golden'){banner('A golden pumpkin!','It sells for 400 coins','#F6D24A',icon('goldens',34));SND('find')}
   gainXP('farm',c.xp,tp);fly(c.item,tp,n);ev('harvest',n)}
  else{let row=[t];if(S.can>1)row=tiles.filter(u=>u.j===t.j&&Math.abs(u.i-t.i)<=1&&u.crop>=0&&!ripe(u)&&!u.wet);if(!row.includes(t))row.push(t);
   row.forEach(u=>{u.wet=true;drawTile(u);emit({x:u.x,y:hgt(u.x,u.z)+.5,z:u.z},8,['#9FD0E8','#CFEAF5'],{size:.05,up:1,g:6})});gainXP('farm',row.length,tp);ev('water',row.length)}
  drawTile(t)}
 if(T.kind==='spot'){const sp=T.s;sp.alive=false;scene.remove(sp.g);const sP={x:sp.x,y:hgt(sp.x,sp.z),z:sp.z};
  if(sp.kind==='dig'){SND('dig',P);emit(sP,16,['#7a5a40','#9a7a5e','#5e4430'],{size:.09,up:3.5});gainXP('forage',8,sP);gotFind(rollFind(sp.east),sP)}
  else{const k=sp.kind,n=1+(rnd()<.35?1:0);S[k]+=n;SND('harvest',P);sparkle(sP,8);gainXP('forage',5,sP);fly(k,sP,n);ev('forage',n);
   if(discover(k))banner(`New forage: ${jName(k)}`,'Added to your journal',ITEMS[k].c,icon(k,34));
   if(k==='berries'){const e=S.skill.forage.lv>=2?6:3;S.energy=Math.min(100,S.energy+e);popText({x:sP.x,y:sP.y+.5,z:sP.z},`You eat a few. +${e} energy`,'#C9E89A')}}}
 if(T.kind==='bridge'){S.logs-=BCOST.logs;S.coins-=BCOST.coins;S.bridge=true;drawBridge();SND('level');camShake=.2;sparkle({x:(BX0+BX1)/2,y:DECK,z:BZ},40,'#FFE39A',{r:2.5,h:1.5,up:1,life:1.6,size:.1});
  banner('The bridge is mended','The far bank is open: more forage, and old ruins to dig','#8FD18A');gainXP('wood',20);for(let i=0;i<4;i++)addSpot(['mushrooms','berries','nuts'][i%3],true);for(let i=0;i<2;i++)addSpot('dig',true)}
 if(T.kind==='bin'){const v=bagValue();if(v){for(const k in ITEMS)S[k]=0;S.finds={};S.coins+=v;SND('coin');flyCoins(P,v);popText(P,`+${v} coins`,'#F3B85A',true);ev('sell',v);toast('Sold. Press E again to buy seeds')}}
 if(T.kind==='fire'){S.energy=Math.min(100,S.energy+10);S.min+=20;toast('Toasty. +10 energy')}
 if(T.kind==='door'){SND('door',P);sleep()}
 if(T.kind==='stack'){const n=S.logs;S.wood+=n;S.logs=0;drawWood();SND('chop',P);emit({x:WOOD.x,y:hgt(WOOD.x,WOOD.z)+.6,z:WOOD.z},10,['#C89A6A','#8B5A3A'],{size:.07});popText({x:WOOD.x,y:hgt(WOOD.x,WOOD.z),z:WOOD.z},`Woodpile ${S.wood}`,'#FCEBD0',true);ev('stack',n)}
 hud()}
""")
# 10 sleep growth + morning
rep("tiles.forEach(t=>{if(t.crop>=0&&t.crop<3&&t.wet)t.crop++;t.wet=false;drawTile(t)});",
    "tiles.forEach(t=>{if(t.crop>=0&&!ripe(t)&&t.wet)t.crop++;t.wet=false;drawTile(t)});morningSpots();newDailies();")
rep("night.msg,5);winterCheck()}","night.msg+' New forage and dig spots are out.',5);winterCheck()}")
# 11 collide
rep("function collide(x,z){if(Math.abs(x-riverX(z))<RW+.55)return true;if(x<-20||x>16||z<-22||z>12)return true;",
    "function collide(x,z){if(Math.abs(x-riverX(z))<RW+.55&&!onBridge(x,z))return true;if(x<-20||x>(S.bridge?24:16)||z<-22||z>12)return true;")
# 12 frame: ground, shake, particles
rep("player.position.y=hgt(player.position.x,player.position.z)+(moving?","player.position.y=groundY(player.position.x,player.position.z)+(moving?")
rep("dog.position.y=hgt(dog.position.x,dog.position.z)}","dog.position.y=groundY(dog.position.x,dog.position.z)}")
rep(" if(toastT>0){toastT-=dt;"," tickParts(dt);tickPops(dt);\n for(const sp of spots){if(!sp.alive)continue;sp.sp-=dt;if(sp.sp<0){sp.sp=sp.kind==='dig'?R(.25,.5):R(1,2.2);sparkle({x:sp.x,y:hgt(sp.x,sp.z),z:sp.z},sp.kind==='dig'?2:1,sp.kind==='dig'?'#FFE39A':'#FFF6D8',{r:.4,h:.4,dy:.1,life:1.1,size:.06})}}\n if(toastT>0){toastT-=dt;")
rep("camera.lookAt(camLook.x,camLook.y+.5,camLook.z);","camera.lookAt(camLook.x,camLook.y+.5,camLook.z);if(camShake>0){camShake-=dt;const a=camShake*.25;camera.position.x+=(Math.random()-.5)*a;camera.position.y+=(Math.random()-.5)*a}")
# 13 keys
rep("if(S.boardOpen){if(k==='escape'||k==='e'||k===' '){e.preventDefault();closeBoard()}return}keys[k]=true;",
    "if(S.boardOpen){if(k==='escape'||k==='e'||k===' '){e.preventDefault();closeBoard()}return}if(S.dlg){if(k==='escape'||k==='e'||k===' '||k==='j'){e.preventDefault();closeDlg()}return}if(k==='j'){openDlg('journal');return}keys[k]=true;")
rep("if(k>='1'&&k<='5')setTool(+k-1)});","if(k>='1'&&k<='5'){if(k==='3'&&S.tool===2)cycleSeed();else setTool(+k-1)}});")
# 14 pointer: spots + bridge
rep(" for(const P of[BIN,DOOR,FIRE])if((hit.x-P.x)**2+(hit.z-P.z)**2<1.6)",
    " for(const sp of spots)if(sp.alive&&(hit.x-sp.x)**2+(hit.z-sp.z)**2<1.1){goal={x:sp.x,z:sp.z,stop:.9,then:true};return}\n if(!S.bridge&&(hit.x-BRIDGE.x)**2+(hit.z-BRIDGE.z)**2<2){goal={x:BRIDGE.x-.6,z:BRIDGE.z,stop:.2,then:true};return}\n for(const P of[BIN,DOOR,FIRE,BOARD,WOOD])if((hit.x-P.x)**2+(hit.z-P.z)**2<1.6)")
# 15 start + debug
rep("$('go').addEventListener('click',()=>{if(AU)AU.init();$('start').style.display='none';running=true;toast('Tip: walk up to something and press E');canvas.focus()});",
    "$('go').addEventListener('click',()=>{if(AU)AU.init();$('start').style.display='none';running=true;morningSpots();newDailies();toast('Tip: walk up to something and press E. Sparkles mean something to find',4);canvas.focus()});")
rep("window.__game={S,tiles,choppable,act,targetInfo,player,setTool,sleep,overnight,openBoard,renderBoard,winterCheck,WOOD,BOARD};",
    "window.__game={S,tiles,choppable,act,targetInfo,player,setTool,sleep,overnight,openBoard,renderBoard,winterCheck,WOOD,BOARD,spots,morningSpots,openDlg,closeDlg,gainXP,gotFind,BRIDGE,BX0,BZ,drawBridge,ev,banner,emit,sparkle,bagValue};")
open(p,"w").write(s)
print("ok")
