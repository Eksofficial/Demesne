// ===== p26: balance pass for the 42 days =====
// fish were worth far more per point of energy than crops: lower prices, each cast costs a little more
Object.assign(ITEMS.perch,{p:22});Object.assign(ITEMS.trout,{p:32});Object.assign(ITEMS.eel,{p:45});Object.assign(ITEMS.pike,{p:56});Object.assign(ITEMS.carp,{p:180});
// meals are valued a little above what goes into them (board orders use these values)
Object.assign(ITEMS.stew,{p:64});Object.assign(ITEMS.pie,{p:52});Object.assign(ITEMS.pottage,{p:168});Object.assign(ITEMS.supper,{p:84});Object.assign(ITEMS.pasty,{p:186});
// the golden cabbage seed was too cheap a shortcut
{const g=SPECIALS.find(x=>x.id==='gseed');if(g)g.c=220}
// a late-game tool to spend on
TOOLSHOP.push({id:'gcan',n:'Gilded watering pot',d:'Waters five crops in a row at once',c:{coins:600,gold:3},show:()=>S.can<3,need:()=>S.can<2?'Get the copper watering pot first':'',buy:()=>{S.can=3}});
// board orders: drawn from what is in season and what you can reach, and they grow as the year goes on
const ORD_FORAGE=['mushrooms','berries','nuts'];
newOrders=function(){const due=marketDay(S.day);const pick=k=>CLIENTS[(S.day*3+k*5)%CLIENTS.length];const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
 const si=seasonIdx(Math.min(due,END_DAY)),fl=S.skill.farm.lv,grow=1+Math.min(1,S.day/END_DAY)*.8,q=(a,b)=>Math.max(1,Math.round(ri(a,b)*grow));
 const pay=(need,mul,plus=0)=>Math.round((Object.entries(need).reduce((v,[k,q_])=>v+q_*PRICE(k),0)*mul+plus)/5)*5;
 const crops=SEEDSHOP.filter(([k,,,lv])=>lv<=fl&&(CSEA[k]||[0]).includes(si)&&k!=='turnip').map(([k])=>CROPS[k].item);if(!crops.length)crops.push('turnips');
 const c1=crops[Math.floor(rnd()*crops.length)],c2=crops.filter(c=>c!==c1)[Math.floor(rnd()*Math.max(1,crops.length-1))]||'turnips';
 const O=[[{[c1]:q(4,6)},1.5,0,1]];
 O.push(rnd()<.5||c2==='turnips'?[{logs:q(10,16)},1.8,0,1]:[{[c2]:q(3,5),turnips:q(4,6)},1.6,25,2]);
 const fg=ORD_FORAGE.filter(()=>true);const f1=fg[Math.floor(rnd()*3)],f2=fg[(fg.indexOf(f1)+1)%3];
 O.push(S.rod&&rnd()<.6?[{[['perch','trout','eel','pike'][Math.floor(rnd()*(S.day>14?4:2))]]:q(2,3)},1.7,15,1]:[{[f1]:q(3,5),[f2]:q(3,4)},1.7,20,1]);
 if(S.pot&&rnd()<.6){const ok=RECIPES.filter(r=>Object.keys(r.in).every(k=>k==='fish'?!!S.rod:k in ITEMS&&(!CROPS[Object.keys(CROPS).find(c=>CROPS[c].item===k)]||(CSEA[Object.keys(CROPS).find(c=>CROPS[c].item===k)]||[0,1,2]).includes(si))));
  const r=ok[Math.floor(rnd()*ok.length)]||RECIPES[0];O.push([{[r.k]:S.day>20?2:1},1.3,30,2])}
 else O.push([{turnips:q(5,8),mushrooms:q(2,4)},1.6,30,2]);
 const deep=(S.mineDeep||0)>=3&&rnd()<.5;
 O.push(deep?[{gold:ri(2,3),amethyst:ri(1,2)},1.6,30,2]:S.quarry&&rnd()<.6?[{stone:q(5,8),copper:q(2,4)},1.8,10,1]:[{stone:q(6,10)},1.8,10,1]);
 S.orders=O.map(([need,mul,plus,st],i)=>({who:i===4?'Ada the mason':pick(i),need,reward:pay(need,mul,plus),st,due}))};
if(S.day===1&&S.orders&&!S.orders.some(o=>o.done))newOrders();
