// ===== p22: seasonal crops, tool upgrades, cooking, fishing =====
const FISHK=['perch','trout','eel','pike','carp'],DISHK=['stew','pie','pottage','supper','pasty'];
DISHK.forEach(k=>ITEMS[k].keep=1);
function fillNew(){for(const k in ITEMS)if(S[k]===undefined||S[k]===null)S[k]=0;for(const k in CROPS)if(S.seeds[k]===undefined)S.seeds[k]=0;
 for(const[k,v]of[['pickT',1],['rod',0],['pot',0],['frostWarn',{}]])if(S[k]===undefined)S[k]=v;
 if(S.rod&&!DPOOL.some(d=>d[0]==='fish'))DPOOL.push(['fish','Catch {n} fish',2,4]);if(S.pot&&!DPOOL.some(d=>d[0]==='cook'))DPOOL.push(['cook','Cook {n} meals',1,2])}
fillNew();SAVEX.push({save(){},load(){fillNew()}});
// journal: new crops, fish and the kitchen
JOUR[0][1].push('leeks','kale','garlic','onions','peas');JOUR.splice(2,0,['Fish',FISHK.slice()]);JOUR.push(['Kitchen',DISHK.slice()]);
JTOTAL=JOUR.reduce((a,j)=>a+j[1].length,0);MILES[MILES.length-1][0]=JTOTAL;
// ---- seasons decide what grows ----
const inSeason=k=>!CSEA[k]||CSEA[k].includes(seasonIdx(Math.min(S.day,END_DAY)));
const SEASONSEEDS=si=>Object.keys(CROPS).filter(k=>k!=='golden'&&CSEA[k].includes(si)).map(k=>CROPS[k].name.toLowerCase());
seedPick=function(){if(S.seeds[S.seedSel]>0&&inSeason(S.seedSel))return S.seedSel;return Object.keys(CROPS).find(k=>k!=='golden'&&S.seeds[k]>0&&inSeason(k))};
function noSeedTxt(){const si=seasonIdx(Math.min(S.day,END_DAY));if(Object.keys(CROPS).some(k=>S.seeds[k]>0))return `None of your seeds grow in ${SN[si].toLowerCase()}. The crate sells ${SN[si].toLowerCase()} seeds`;return 'Out of seeds. Buy more at the crate'}
cycleSeed=function(){const ks=Object.keys(CROPS).filter(k=>S.seeds[k]>0&&inSeason(k));if(!ks.length){toast(noSeedTxt());return}const i=ks.indexOf(S.seedSel);setSeed(ks[(i+1)%ks.length]);toast(`${CROPS[S.seedSel].name} seeds selected (${S.seeds[S.seedSel]})`)};
{const _sc=seasonCheck;seasonCheck=function(){const si=seasonIdx(S.day),shown=(S.winterShown&&S.seasonShown===undefined)?1:(S.seasonShown||0);let fr=0;
 if(si>shown&&S.day<=END_DAY){tiles.forEach(t=>{if(t.crop>=0&&!inSeason(t.type)&&!ripe(t)){t.crop=-1;t.wet=false;drawTile(t);fr++}})}
 _sc();
 if(fr){const b=$('wtBody');if(b&&b.insertAdjacentHTML)b.insertAdjacentHTML('afterbegin',`<p>Frost took ${fr} young crop${fr>1?'s':''} that can’t grow in ${SN[si].toLowerCase()}.</p>`)}
 if(si>shown){const k=seedPick();if(k&&k!==S.seedSel)setSeed(k)}
 const warn={13:1,27:2}[S.day];if(warn&&!S.frostWarn[S.day]){S.frostWarn[S.day]=1;setTimeout(()=>banner(`${SN[warn]} starts in two days`,`Only ${SEASONSEEDS(warn).join(', ')} and golden cabbage grow then`,'#9FD0E8'),4200)}}}
// ---- the crate: seasonal seeds and tools ----
const TOOLSHOP=[
 {id:'can',n:'Copper watering pot',d:'Waters three crops in a row at once',c:{coins:220},show:()=>S.can<2,buy:()=>{S.can=2}},
 {id:'rod',n:'Fishing rod',d:'Fish from the riverbank, day or night',c:{coins:60},show:()=>!S.rod,buy:()=>{S.rod=1;fillNew()}},
 {id:'pot',n:'Cooking pot',d:'Cook meals at the fire for lots of energy',c:{coins:90},show:()=>!S.pot,buy:()=>{S.pot=1;fillNew()}},
 {id:'pick',n:'Copper pickaxe',d:'Every rock breaks one swing sooner',c:{coins:200,copper:10},show:()=>S.pickT<2,buy:()=>{S.pickT=2;ROCKS.forEach(r=>{if(r.alive&&r.hp>1)r.hp=Math.max(1,r.hp-1)})}},
 {id:'axe',n:'Iron axe',d:'Fells any tree in one swing',c:{coins:350,copper:8,gold:2},show:()=>S.axe<3,need:()=>S.axe<2?'Get the sharper axe from the board first':'',buy:()=>{S.axe=3;choppable.forEach(t=>{if(t.alive)t.hp=Math.min(t.hp,1)})}}];
renderShop=function(){const fl=S.skill.farm.lv,si=seasonIdx(Math.min(S.day,END_DAY));
 let h=`<p class="shh">${SN[si]} seeds</p>`+SEEDSHOP.map(([k,n,c,lv],i)=>!inSeason(k)?'':`<div class="ord"><div><b>${CROPS[k].name} seeds × ${n}</b><span>${c} pennies</span><small>${lv>fl?`Needs Farming level ${lv}`:`Ripe after ${CROPS[k].grow} watered night${CROPS[k].grow>1?'s':''} · sells for ${PRICE(CROPS[k].item)}`} · you have ${S.seeds[k]}</small></div><button data-i="${i}" ${lv>fl||S.coins<c?'disabled':''}>Buy</button></div>`).join('');
 const ts=TOOLSHOP.filter(t=>t.show());
 if(ts.length)h+=`<p class="shh">Tools</p>`+ts.map(t=>{const nd=t.need&&t.need();return `<div class="ord"><div><b>${t.n}</b><span>${chCost(t.c)}</span><small>${nd||t.d}</small></div><button data-t="${t.id}" ${nd||!chCan(t.c)?'disabled':''}>Buy</button></div>`}).join('');
 $('shBody').innerHTML=h};
$('shBody').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b||b.disabled)return;const t=TOOLSHOP.find(x=>x.id===b.dataset.t);if(!t||!chCan(t.c))return;
 chPay(t.c);t.buy();SND('buy');banner(t.n,t.d,'#F3B85A');hud();renderShop()});
// ---- cooking at the fire ----
const RECIPES=[
 {k:'stew',in:{turnips:2,mushrooms:1},e:35},{k:'pie',in:{berries:3,nuts:1},e:30},{k:'pottage',in:{leeks:1,kale:1,garlic:1},e:45},
 {k:'supper',in:{fish:1,carrots:1},e:50},{k:'pasty',in:{onions:2,peas:2},e:55}];
const have=k=>k==='fish'?FISHK.filter(f=>f!=='carp').reduce((a,f)=>a+(S[f]||0),0):(S[k]||0);
const canCook=r=>Object.keys(r.in).every(k=>have(k)>=r.in[k]);
const dName=k=>ITEMS[k].n[0][0].toUpperCase()+ITEMS[k].n[0].slice(1);
function inTxt(r){return Object.keys(r.in).map(k=>{const n=r.in[k],ok=have(k)>=n;return `<span style="display:inline;font-size:inherit;color:${ok?'#CDE8B0':'#E59A8A'}">${k==='fish'?`${n} river fish`:`${n} ${ITEMS[k].n[n>1?1:0]}`} (${have(k)})</span>`}).join(' · ')}
function renderCook(){$('ckBody').innerHTML=RECIPES.map((r,i)=>`<div class="ord"><div><b>${dName(r.k)}</b><span>+${r.e} energy · you have ${S[r.k]}</span><small>${inTxt(r)}</small></div><div class="ckb"><button data-c="${i}" ${canCook(r)?'':'disabled'}>Cook</button><button data-e="${i}" ${S[r.k]>0&&S.energy<100?'':'disabled'}>Eat</button></div></div>`).join('')+'<p><small>Tip: click a meal in your bag, or press F, to eat it anywhere.</small></p>'}
{const _od=openDlg;openDlg=function(id){_od(id);if(id==='cook')renderCook()}}
function openCook(){openDlg('cook')}
function cookIt(i){const r=RECIPES[i];if(!r||!canCook(r))return false;
 for(const k in r.in){let n=r.in[k];if(k==='fish'){for(const f of FISHK){if(f==='carp')continue;const t=Math.min(n,S[f]);S[f]-=t;n-=t;if(!n)break}}else S[k]-=n}
 S[r.k]++;S.min+=20;S.cooked=(S.cooked||0)+1;ev('cook',1);SND('warm',FIRE);sparkle({x:FIRE.x,y:.8,z:FIRE.z},16,'#FFD08A',{r:.4,h:1,up:1,life:1.2,size:.08});
 if(discover(r.k))banner(`New recipe: ${dName(r.k)}`,'Added to your journal','#E8C88A',icon(r.k,34));gainXP('forage',4);hud();if(S.dlg==='cook')renderCook();return true}
function eatIt(k){if(!(S[k]>0)||S.energy>=100)return false;const r=RECIPES.find(x=>x.k===k);S[k]--;const g=Math.min(100-S.energy,r.e+(S.herbs?10:0));S.energy+=g;SND('warm');
 popText(player.position,`+${g} energy`,'#FFC98A',true);sparkle(player.position,14,'#FFD08A',{r:.5,h:1.6,up:1,life:1.1,size:.07});toast(`You ate the ${ITEMS[k].n[0]}`);hud();if(S.dlg==='cook')renderCook();return true}
function eatBest(){const need=100-S.energy;if(need<=0){toast('You are full of energy');return}const own=RECIPES.filter(r=>S[r.k]>0);if(!own.length){toast('No meals in your bag. Cook some at the fire');return}
 own.sort((a,b)=>Math.abs(a.e-need)-Math.abs(b.e-need));eatIt(own[0].k)}
$('ckBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.c!==undefined)cookIt(+b.dataset.c);else if(b.dataset.e!==undefined)eatIt(RECIPES[+b.dataset.e].k)});
$('ckClose').onclick=closeDlg;$('fsCook').onclick=()=>{closeDlg();openCook()};
{const _of=openFireside;openFireside=function(){_of();$('fsCook').style.display=S.pot?'':'none'}}
$('inv').addEventListener('click',e=>{const sp=e.target.closest('span[id^="it-"]');if(!sp)return;const k=sp.id.slice(3);if(DISHK.includes(k))eatIt(k)});
if(!window.process)addEventListener('keydown',e=>{if(e.key==='f'&&!S.dlg&&!S.boardOpen&&running&&!e.repeat)eatBest()});
EXTRA_T.push((R_,d2)=>{if(S.pot&&d2(FIRE)<2.8)R_({kind:'cook',at:FIRE,label:'Cook a meal at the fire',tool:4})});
// ---- fishing on the riverbank ----
const FISHS=[{k:'perch',z:.3,sp:1.1,s:[0,1,2],w:4},{k:'trout',z:.24,sp:1.4,s:[0,2],w:3},{k:'eel',z:.2,sp:1.6,s:[0,1],w:2,night:1},{k:'pike',z:.16,sp:1.9,s:[1,2],w:2},{k:'carp',z:.1,sp:2.4,s:[0,1,2],w:.35}];
let FI=null;const bobber=new THREE.Group();{const m=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshStandardMaterial({color:0xD8443A,roughness:.5}));const w=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshStandardMaterial({color:0xF4ECD8}));w.position.y=.08;bobber.add(m,w)}
bobber.visible=false;scene.add(bobber);
function bankSpot(p){const rx=riverX(p.z),dx=p.x-rx;if(Math.abs(dx)<RW-.4||Math.abs(dx)>RW+2)return null;if(Math.abs(p.z-BZ)<3)return null;return{x:rx+Math.sign(dx)*(RW-1.1),z:p.z}}
EXTRA_T.push((R_,d2,p)=>{const b=bankSpot(p);if(!b)return;if(!S.rod)R_({label:'Fish are rising in the river. A rod from the crate would catch them',none:true});else R_({kind:'fish',at:b,label:'Cast a line',tool:4})});
function pickFish(){const si=seasonIdx(Math.min(S.day,END_DAY)),night=S.min>=19*60;const L=FISHS.filter(f=>f.s.includes(si));let tot=0;const ws=L.map(f=>{const w=f.w*(f.night&&night?2.5:1);tot+=w;return w});let r=Math.random()*tot;for(let i=0;i<L.length;i++){r-=ws[i];if(r<=0)return L[i]}return L[0]}
function fishCast(){if(S.energy<2){toast('Too tired to fish. Sleep in the cottage');fishEnd();return}S.energy-=2;S.min+=10;
 const b=bankSpot(player.position)||{x:player.position.x,z:player.position.z};bobber.position.set(b.x,-.82,b.z);bobber.visible=true;player.rotation.y=Math.atan2(b.x-player.position.x,b.z-player.position.z);
 FI={ph:'wait',t:1.2+Math.random()*2.3,mk:0,dir:1,b};$('fiBar').classList.remove('on');$('fiTitle').textContent='Fishing';$('fiTxt').textContent='The line drifts. Wait for a bite…';$('fiGo').textContent='Reel in';SND('pop');hud()}
function fishStart(){openDlg('fish');fishCast()}
function fishPress(){if(!FI)return;if(FI.ph==='done'){fishCast();return}
 if(FI.ph==='wait'){FI.ph='done';$('fiTxt').textContent='Too soon. The ripples settle and nothing bites.';$('fiGo').textContent='Cast again';SND('deny');return}
 const f=FI.f,ok=FI.mk>=FI.z0&&FI.mk<=FI.z0+FI.zw;FI.ph='done';$('fiGo').textContent='Cast again';
 if(ok){S[f.k]++;S.fished=(S.fished||0)+1;ev('fish',1);gainXP('forage',f.k==='carp'?20:5);SND(f.k==='carp'?'find':'coin');
  const nm=ITEMS[f.k].n[0];$('fiTitle').textContent=`You caught ${/^[aeiou]/i.test(nm)?'an':'a'} ${nm}!`;$('fiTxt').innerHTML=`${icon(f.k,32)} It sells for ${PRICE(f.k)} pennies at the crate.`;
  emit({x:FI.b.x,y:-.6,z:FI.b.z},18,['#BFE6F2','#FFFFFF','#8CC8DA'],{size:.07,up:3,spread:.3,life:.8});fly(f.k,{x:FI.b.x,y:0,z:FI.b.z});
  if(discover(f.k))banner(`New fish: ${dName(f.k)}`,'Added to your journal',ITEMS[f.k].c,icon(f.k,34));else if(f.k==='carp')banner('A golden carp!','The rarest fish in the river','#F2B84A',icon('carp',34))}
 else{$('fiTitle').textContent='It got away';$('fiTxt').textContent=`Something slipped the hook. Press when the marker is in the green.`;SND('deny')}
 $('fiBar').classList.remove('on');hud()}
function fishEnd(){FI=null;bobber.visible=false;if(S.dlg==='fish')closeDlg()}
function fishTick(dt,time){if(!FI){if(bobber.visible&&S.dlg!=='fish')bobber.visible=false;return}if(S.dlg!=='fish'){fishEnd();return}
 const bob=bobber.position;bob.y=-.82+Math.sin(time*3)*.025;
 if(FI.ph==='wait'){FI.t-=dt;if(FI.t<=0){const f=pickFish();FI.f=f;FI.ph='bite';FI.t=4.5;FI.zw=Math.min(.5,f.z*(S.lure?1.35:1));FI.z0=.08+Math.random()*(.84-FI.zw);FI.mk=0;FI.dir=1;
   $('fiZone').style.left=(FI.z0*100)+'%';$('fiZone').style.width=(FI.zw*100)+'%';$('fiBar').classList.add('on');$('fiTitle').textContent='A bite!';$('fiTxt').textContent='Press Space or Reel in when the marker is in the green.';SND('pop');
   emit({x:bob.x,y:-.7,z:bob.z},10,['#BFE6F2','#FFFFFF'],{size:.05,up:1.5,spread:.2,life:.5})}}
 else if(FI.ph==='bite'){bob.y=-.9+Math.sin(time*18)*.05;FI.mk+=FI.dir*dt*FI.f.sp*.9;if(FI.mk>1){FI.mk=1;FI.dir=-1}if(FI.mk<0){FI.mk=0;FI.dir=1}$('fiMark').style.left=(FI.mk*100)+'%';
  FI.t-=dt;if(FI.t<=0){FI.ph='done';$('fiBar').classList.remove('on');$('fiTitle').textContent='It got away';$('fiTxt').textContent='You waited too long and the fish swam off.';$('fiGo').textContent='Cast again'}}}
$('fiGo').onclick=fishPress;$('fiDone').onclick=fishEnd;
{const _fh=window.__fh;window.__fh=(dt,time)=>{if(_fh)_fh(dt,time);fishTick(dt,time)}}
