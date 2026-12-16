// ---------- three seasons, the lord's charter and the Spring Fair ----------
const END_DAY=42,SN=['Autumn','Winter','Spring'];
function seasonIdx(d){return d<=14?0:d<=28?1:2}
function seasonName(d){return ['Autumn','Winter','Spring'][seasonIdx(d)]}
function nextSeasonTxt(){const d=S.day;if(d<=14)return ` · winter in ${15-d}`;if(d<=28)return ` · spring in ${29-d}`;if(d<42)return ` · Spring Fair in ${42-d}`;return d===42?' · Spring Fair today':''}
const FRIENDS=['wren','ada','bram'];
const CHARTER=[
 {id:'wood',s:0,t:'Stack 25 logs before winter',by:14,ck:()=>S.wood>=WINTER_GOAL,rw:60,prog:()=>`${Math.min(S.wood,WINTER_GOAL)}/${WINTER_GOAL}`},
 {id:'bridge',s:0,t:'Mend the old bridge',by:END_DAY,ck:()=>!!S.bridge,rw:80},
 {id:'mine',s:0,t:'Drive the goblins out of the old mine',by:END_DAY,ck:()=>!!S.mineCleared,rw:80},
 {id:'mill',s:1,t:'Get the old mill turning',by:END_DAY,ck:()=>(S.mill||0)>=4,rw:120,prog:()=>`${S.mill||0}/4`},
 {id:'tithe',s:1,t:'Pay the lord’s tithe at the board',by:28,ck:()=>!!S.tithe,rw:0},
 {id:'door',s:1,t:'Open the stone door in the hill',by:END_DAY,ck:()=>MYST.door>=2,rw:150},
 {id:'friends',s:2,t:'Become good friends with Wren, Ada and Bram',by:END_DAY,ck:()=>FRIENDS.every(k=>(S.fr[k]||0)>=6),rw:120,prog:()=>`${FRIENDS.filter(k=>(S.fr[k]||0)>=6).length}/3`},
 {id:'golden',s:2,t:'Grow a golden cabbage',by:END_DAY,ck:()=>!!S.goldGrown,rw:100},
 {id:'fair',s:2,t:'Enter a basket in the Spring Fair',by:END_DAY,ck:()=>!!S.fairIn,rw:0}];
S.charter=S.charter||{};
const TITHE={coins:250,logs:20,stone:10},BASKET={pumpkins:5,carrots:5,turnips:5};
const chCost=c=>Object.keys(c).map(k=>`${c[k]} ${k==='coins'?'pennies':ITEMS[k]?ITEMS[k].n[c[k]>1?1:0]:k}`).join(', ');
const chCan=c=>Object.keys(c).every(k=>(S[k]||0)>=c[k]);
const chPay=c=>{for(const k in c)S[k]-=c[k]};
let chSig='',chT=0;
function renderCharter(){const el=$('charter');if(!el)return;const si=seasonIdx(Math.min(S.day,END_DAY));
 const rows=CHARTER.filter(g=>g.s===si||(g.s<si&&!S.charter[g.id]&&S.day<=g.by));const done=CHARTER.filter(g=>g.s===si&&S.charter[g.id]).length;
 el.innerHTML=`<h4>${SN[si]} charter <span>${done}/3</span></h4>`+rows.map(g=>{const ok=S.charter[g.id],miss=!ok&&S.day>g.by;
  return`<div class="dl${ok?' done':''}${miss?' miss':''}"><i></i><span>${g.t}${g.by<END_DAY&&!ok&&!miss?` <small>by day ${g.by}</small>`:''}</span><em>${ok||miss?'':(g.prog?g.prog():'')}</em></div>`}).join('')}
$('charter').addEventListener('click',()=>$('charter').classList.toggle('min'));
function charterTick(){if(!running||CINE.on)return;let ch=false;
 for(const g of CHARTER){if(S.charter[g.id]||S.day>g.by)continue;let ok=false;try{ok=g.ck()}catch(e){}
  if(ok){S.charter[g.id]=S.day;ch=true;S.coins+=g.rw;S.standing=(S.standing||0)+1;
   setTimeout(()=>{banner('Charter task done',g.t+(g.rw?` · +${g.rw} pennies`:''),'#F2C25A');SND('level')},500)}}
 const sig=JSON.stringify([S.day,S.charter,CHARTER.map(g=>g.prog?g.prog():'')]);if(ch||sig!==chSig){chSig=sig;renderCharter()}if(ch)hud()}
// the tithe in winter and the fair basket in spring, at the board
const nearBoard=()=>(player.position.x-BOARD.x)**2+(player.position.z-BOARD.z)**2<5;
function renderCharterBoard(){const si=seasonIdx(S.day),nb=nearBoard();let h='';
 if(si===1&&!S.tithe&&S.day<=28)h+=`<div class="ord"><div><b>The lord’s tithe</b><span>${chCost(TITHE)}</span><small>Due by day 28. The reeve collects it for the manor.</small></div><button id="bdTithe" ${chCan(TITHE)&&nb?'':'disabled'}>Pay</button></div>`;
 if(si===2&&!S.fairIn&&S.day<=END_DAY)h+=`<div class="ord"><div><b>Spring Fair basket</b><span>${chCost(BASKET)}</span><small>Judged at the fair on day ${END_DAY}. Add a golden cabbage if you have one, for a better prize.</small></div><button id="bdFair" ${chCan(BASKET)&&nb?'':'disabled'}>Enter</button></div>`;
 if(si===2&&S.fairIn)h+=`<div class="ord done"><div><b>Spring Fair basket</b><small>Entered. Judging is on day ${END_DAY}.</small></div><button disabled>Entered</button></div>`;
 $('bdCh').innerHTML=h}
{const _rb=renderBoard;renderBoard=function(){_rb();renderCharterBoard()}}
$('bdCh').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='bdTithe'&&chCan(TITHE)){chPay(TITHE);S.tithe=S.day;SND('coin');toast('The reeve marks the tithe as paid. The lord will be pleased.');}
 else if(b.id==='bdFair'&&chCan(BASKET)){chPay(BASKET);S.fairIn=true;if(S.goldens>0){S.goldens--;S.fairPrize=1}else S.fairPrize=2;SND('coin');toast(S.fairPrize===1?'Your basket is entered, golden cabbage on top.':'Your basket is entered for the fair.')}
 else return;hud();renderBoard();charterTick()});
// season changes, the fair and the ending
const chList=gs=>`<ul class="chl">${gs.map(g=>{const ok=S.charter[g.id];return`<li class="${ok?'ok':S.day>g.by?'no':''}">${ok?'✓':S.day>g.by?'–':'○'} ${g.t}${!ok&&g.by<END_DAY&&S.day<=g.by?` (by day ${g.by})`:''}</li>`}).join('')}</ul>`;
function showSeasonCard(si){const prev=CHARTER.filter(g=>g.s===si-1),nxt=CHARTER.filter(g=>g.s===si);
 $('wtTitle').textContent=si===1?'Winter comes to Hollins End':'Spring comes to Hollins End';
 const intro=si===1?(S.wood>=coldNeed(S.day)*3?'Snow fell in the night. The woodpile is stacked and the cottage will stay warm.':`Snow fell in the night. The woodpile has ${S.wood} logs, and winter nights burn 4 each.`)
  :'The snow is melting off the fields and the days are milder. Nights burn only a log or two now.';
 $('wtBody').innerHTML=`<p>${intro}</p><p class="chh">Last season’s charter</p>${chList(prev)}<p class="chh">This season</p>${chList(nxt)}
 <div class="wtStats"><span><b>${S.wood}</b>logs stacked</span><span><b>${S.filled}</b>orders filled</span><span><b>${stars(S.standing)}</b>standing</span><span><b>${S.coins}</b>pennies</span></div>`;
 $('winter').style.display='flex'}
function showFinale(){S.ended=true;const n=CHARTER.filter(g=>S.charter[g.id]).length;
 const title=n>=8?'the Lord’s Steward':n>=6?'Yeoman of Hollins End':n>=4?'Freeholder':'Cottar';
 if(S.fairIn&&!S.fairPaid){S.fairPaid=1;S.coins+=S.fairPrize===1?300:150}
 $('wtTitle').textContent='The Spring Fair';
 $('wtBody').innerHTML=`<p>All of Hollins End is out on the green. ${S.fairIn?(S.fairPrize===1?'Your basket, with its golden cabbage, takes first prize and 300 pennies.':'Your basket takes second prize and 150 pennies.'):'You watch the judging from the crowd this year.'}</p>
 <p>The steward reads out your charter: ${n} of ${CHARTER.length} tasks done. The lord names you <b>${title}</b>.</p>${chList(CHARTER)}
 <div class="wtStats"><span><b>${S.filled}</b>orders filled</span><span><b>${S.burned}</b>logs burned</span><span><b>${Object.keys(S.seen||{}).length}</b>journal entries</span><span><b>${S.coins}</b>pennies</span></div><p>You can keep farming here as long as you like.</p>`;
 $('wtGo').textContent='Keep farming';$('winter').style.display='flex';SND('level');hud()}
let greenDone=false,snapSnow=true,SNV=0;
function applySeason(){if(seasonIdx(S.day)===2&&!greenDone){greenDone=true;const G=LEAFPAL.Green,c=new THREE.Color();
  for(const px of INSTS){if(!/Orange|Yellow/.test(px.material.name||''))continue;for(let i=0;i<px.cols.length/3;i++){c.set(G[Math.floor(Math.random()*G.length)]).convertSRGBToLinear();c.toArray(px.cols,i*3)}fillInst(px)}
  choppable.forEach(t=>{if(t.g)t.g.traverse(o=>{if(o.isMesh&&/Orange|Yellow/.test(o.material.name))o.material.color=C(G[Math.floor(Math.random()*G.length)])});if(t.leaf!==LEAFPAL.Pine)t.leaf=G})}}
function seasonCheck(){if(S.winterShown&&S.seasonShown===undefined)S.seasonShown=1;charterTick();applySeason();
 if(S.day>END_DAY&&!S.ended){showFinale();return}
 const si=seasonIdx(S.day);if(si>(S.seasonShown||0)){S.seasonShown=si;S.winterShown=true;showSeasonCard(si);return}
 if(S.day===END_DAY&&!S.fairBan){S.fairBan=1;setTimeout(()=>banner('The Spring Fair is today',S.fairIn?'Your basket is entered. Judging is tonight':'Bring your basket to the board before bed','#F2C25A'),2600)}
 else if(S.day===27&&!S.tithe)setTimeout(()=>banner('The tithe is due tomorrow','Pay it at the board by the end of day 28','#F2C25A'),2600)}
// snowy days in winter
{const _rw=rollWeather;rollWeather=function(){_rw();if(seasonIdx(S.day)===1&&(S.weather==='rain'||(S.day===15)))S.weather='snow'}}
const SNN=1100,snP=new Float32Array(SNN*3),snG=new THREE.BufferGeometry();for(let i=0;i<SNN;i++){snP[i*3]=Math.random()*36-18;snP[i*3+1]=Math.random()*14;snP[i*3+2]=Math.random()*36-18}
snG.setAttribute('position',new THREE.BufferAttribute(snP,3));
const snowPts=new THREE.Points(snG,new THREE.PointsMaterial({color:0xffffff,size:.11,transparent:true,opacity:0,depthWrite:false}));snowPts.frustumCulled=false;scene.add(snowPts);
const wBase=water.material.color.clone(),wIce=C('#B8CCD8'),wEm=water.material.emissiveIntensity;
window.__fh=(dt,time)=>{const si=seasonIdx(S.day);const tgt=si===1?(S.day===15?.55:.78):(si===2&&S.day===29?.3:0);
 if(snapSnow){SNV=tgt;snapSnow=false}else SNV+=(tgt-SNV)*Math.min(1,dt*.5);
 SNOWU.set(0,1,0,0).applyMatrix4(camera.matrixWorldInverse);SNOWU.w=SNV;
 water.material.color.copy(wBase).lerp(wIce,SNV*.7);water.material.emissiveIntensity=wEm*(1-SNV*.6);
 const so=S.weather==='snow'?.9:0;snowPts.material.opacity+=(so-snowPts.material.opacity)*Math.min(1,dt*.8);snowPts.visible=snowPts.material.opacity>.01;
 if(snowPts.visible){const p=player.position;snowPts.position.set(p.x,hgt(p.x,p.z),p.z);
  for(let i=0;i<SNN;i++){let y=snP[i*3+1]-dt*(.9+(i%5)*.15);snP[i*3]+=Math.sin(time*.7+i)*dt*.35;if(y<0)y+=14;snP[i*3+1]=y}snG.attributes.position.needsUpdate=true}
 chT-=dt;if(chT<0){chT=.6;charterTick()}};
SAVEX.push({save(o){},load(o){snapSnow=true;greenDone=false;applySeason();chSig='';renderCharter()}});
[player,...VILL.map(v=>v.g),...GOBS.map(v=>v.g)].forEach(o=>o&&o.traverse(c=>{if(c.isMesh){nosnow(c.material);(Array.isArray(c.material)?c.material:[c.material]).forEach(m=>m.needsUpdate=true)}}));
renderCharter();
