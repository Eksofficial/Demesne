// ===== p25: the bag, a storage chest and the crate's daily specials =====
for(const[k,v]of[['store',{}],['keep',{}],['special',{}]])if(!S[k])S[k]=v;
SAVEX.push({save(){},load(){for(const k of['store','keep','special'])if(!S[k])S[k]={}}});
const BAGCAT=[['Crops',['turnips','carrots','pumpkins','goldens','garlic','leeks','kale','onions','peas']],['Forage',['mushrooms','berries','nuts']],['Fish',FISHK],
 ['Minerals and wood',['logs','stone','copper','gold','amethyst']],['Animals',['milk','wool']],['Meals',DISHK]];
const isKept=k=>!!(ITEMS[k].keep||S.keep[k]);
function cell(k,n,o={}){return `<button class="bgi${S.keep[k]&&!ITEMS[k].keep?' kept':''}" data-k="${k}" title="${ITEMS[k].n[0]}">${icon(k,30)}<b>${n}</b><small>${o.sub||''}</small></button>`}
function renderBag(){const nf=Object.values(S.finds).reduce((a,b)=>a+b,0);let h='';
 for(const[t,ks]of BAGCAT){const have=ks.filter(k=>S[k]>0);if(!have.length)continue;h+=`<p class="shh">${t}</p><div class="bgg">${have.map(k=>cell(k,S[k],{sub:DISHK.includes(k)?'Eat':S.keep[k]?'Kept':PRICE(k)+'p'})).join('')}</div>`}
 if(!h)h='<p>Your bag is empty. Go and gather something!</p>';
 const sd=Object.keys(CROPS).filter(k=>S.seeds[k]>0).map(k=>`${CROPS[k].name} ${S.seeds[k]}`).join(' · ');
 h+=`<p class="bgf">${sd?`Seeds: ${sd}`:'No seeds'}${nf?` · ${nf} finds to sell`:''}</p><p class="bgf">Click a meal to eat it. Click anything else to keep it from the crate, so you don’t sell ore you need.</p>`;
 $('bgBody').innerHTML=h}
function openBag(){openDlg('bag');renderBag()}
$('bgBody').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k;if(DISHK.includes(k)){eatIt(k)}else{S.keep[k]=!S.keep[k];SND('pop')}renderBag()});
$('bgClose').onclick=closeDlg;$('bBag').onclick=()=>S.dlg==='bag'?closeDlg():openBag();
$('inv').addEventListener('click',e=>{const sp=e.target.closest('span[id^="it-"]');if(sp&&DISHK.includes(sp.id.slice(3)))return;openBag()});
if(!window.process)addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((k==='b'||k==='i')&&!e.repeat&&running&&!S.boardOpen&&(!S.dlg||S.dlg==='bag')){e.preventDefault();e.stopImmediatePropagation();S.dlg==='bag'?closeDlg():openBag()}},true);
// the crate never sells meals or anything you keep
{const _bv=bagValue;bagValue=function(){let v=0;for(const k in ITEMS)if(!isKept(k))v+=(S[k]||0)*PRICE(k);for(const k in S.finds)v+=S.finds[k]*FINDS[k].p;return v}}
// ---- the storage chest by the cottage door ----
const CHESTP={x:DOOR.x+1.8,z:DOOR.z+.35};
{const g=new THREE.Group(),wm=tmat('planks.jpg','#8a6a50'),im=mat('#4A4038',{metalness:.5,roughness:.5});g.add(mesh(tbox(1,.5,.62),wm,0,.25,0));const lid=mesh(tbox(1.04,.14,.66),wm,0,.57,0);g.add(lid);
 for(const sx of[-.36,.36]){g.add(mesh(tbox(.07,.66,.68),im,sx,.33,0))}const lk=mesh(tbox(.12,.14,.04),im,0,.44,.33);g.add(lk);g.position.set(CHESTP.x,hgt(CHESTP.x,CHESTP.z),CHESTP.z);g.rotation.y=-.2;scene.add(g);solids.push({x:CHESTP.x,z:CHESTP.z,r:.55})}
EXTRA_T.push((R_,d2)=>{if(d2(CHESTP)<2.2)R_({kind:'chest',at:CHESTP,label:'Open the storage chest',tool:4})});
function renderChest(){const bag=Object.keys(ITEMS).filter(k=>S[k]>0),st=Object.keys(S.store).filter(k=>ITEMS[k]&&S.store[k]>0);
 $('chBag').innerHTML=bag.length?bag.map(k=>cell(k,S[k],{sub:'Store'})).join(''):'<p class="bgf">Empty</p>';
 $('chStore').innerHTML=st.length?st.map(k=>cell(k,S.store[k],{sub:'Take'})).join(''):'<p class="bgf">Empty</p>'}
function openChestDlg(){openDlg('chest');renderChest();SND('door',CHESTP)}
function moveItem(k,toStore){if(toStore){const n=S[k]||0;if(!n)return;S.store[k]=(S.store[k]||0)+n;S[k]=0}else{const n=S.store[k]||0;if(!n)return;S[k]=(S[k]||0)+n;S.store[k]=0}SND('pop');hud();renderChest()}
$('chBag').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b)moveItem(b.dataset.k,true)});
$('chStore').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b)moveItem(b.dataset.k,false)});
$('chAll').onclick=()=>{for(const k in ITEMS)if(S[k]>0&&!DISHK.includes(k)){S.store[k]=(S.store[k]||0)+S[k];S[k]=0}SND('pop');hud();renderChest()};
$('chClose').onclick=closeDlg;
// ---- the crate's daily specials ----
const SPECIALS=[
 {id:'gseed',n:'Golden cabbage seed',d:'Grows in any season and sells for 400',c:180,give:()=>{S.seeds.golden=(S.seeds.golden||0)+1}},
 {id:'fire',n:'Bundle of firewood × 10',d:'Goes straight onto your woodpile',c:90,give:()=>{S.wood+=10;drawWood()}},
 {id:'cop',n:'Copper ore × 5',d:'From a tinker passing through',c:110,give:()=>{S.copper+=5}},
 {id:'gold',n:'Gold ore × 1',d:'Rare this far from the hills',c:140,give:()=>{S.gold+=1}},
 {id:'stone',n:'Cut stone × 10',d:'Left over from the church tower',c:70,give:()=>{S.stone+=10}},
 {id:'supper',n:'Fish supper × 2',d:'Hot from the alehouse, +50 energy each',c:120,give:()=>{S.supper+=2}},
 {id:'bundle',n:'Seasonal seed bundle',d:'2 seeds of every crop in season',c:100,give:()=>{for(const k in CROPS)if(k!=='golden'&&inSeason(k))S.seeds[k]+=2}},
 {id:'logs',n:'Seasoned timber × 12',d:'Ready for building',c:80,give:()=>{S.logs+=12}}];
function todaySpecials(){const d=Math.min(S.day,END_DAY);let h=(d*2654435761)>>>0;const pool=SPECIALS.filter(x=>!(x.id==='fire'&&seasonIdx(d)===2));const out=[];
 while(out.length<3&&pool.length){h=(h*1103515245+12345)>>>0;out.push(pool.splice(h%pool.length,1)[0])}return out}
{const _rs=renderShop;renderShop=function(){_rs();const sp=todaySpecials(),got=S.special[S.day]||[];
 $('shBody').innerHTML+=`<p class="shh">Today’s specials <small>(new stock every morning)</small></p>`+sp.map(x=>{const sold=got.includes(x.id);return `<div class="ord"><div><b>${x.n}</b><span>${x.c} pennies</span><small>${sold?'Sold out for today':x.d}</small></div><button data-sp="${x.id}" ${sold||S.coins<x.c?'disabled':''}>${sold?'Sold':'Buy'}</button></div>`}).join('')}}
$('shBody').addEventListener('click',e=>{const b=e.target.closest('button[data-sp]');if(!b||b.disabled)return;const x=SPECIALS.find(q=>q.id===b.dataset.sp);const got=S.special[S.day]=S.special[S.day]||[];
 if(!x||got.includes(x.id)||S.coins<x.c)return;S.coins-=x.c;got.push(x.id);x.give();SND('buy');toast(`Bought: ${x.n}`);hud();renderShop()});
