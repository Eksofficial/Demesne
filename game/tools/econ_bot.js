const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto('http://localhost:8211/index.html');await p.waitForFunction(()=>window.__game&&window.__game.finish,{timeout:90000});
await p.click('#go').catch(()=>{});await p.waitForTimeout(1500);await p.click('#skip').catch(()=>{});await p.waitForTimeout(800);
// day bot, runs in page
const dayJS=`(()=>{const g=__game,S=g.S;const out={};
 const clickBtns=(sel)=>{const bs=[...document.querySelectorAll(sel)].filter(x=>!x.disabled);return bs};
 // 1. shop: parse in-season seed offers, rank by profit per seed-day
 g.openDlg('shop');
 const offers=()=>{g.renderShop();return [...document.querySelectorAll('#shBody .ord')].map(o=>{const bt=o.querySelector('button[data-i]');if(!bt)return null;const tx=o.textContent;
   const n=+(tx.match(/× (\\d+)/)||[])[1],c=+(tx.match(/(\\d+) pennies/)||[])[1],gr=+(tx.match(/Ripe after (\\d+)/)||[])[1],sp=+(tx.match(/sells for (\\d+)/)||[])[1];
   if(!gr)return null;return {i:bt.dataset.i,btn:bt,n,c,gr,sp,score:(sp-c/n)/gr,name:tx.slice(0,18)}}).filter(Boolean).sort((a,b)=>b.score-a.score)};
 let guard=0;out.bought={};
 while(guard++<60){const have=Object.values(S.seeds).reduce((a,b)=>a+b,0);if(have>=g.tiles.filter(t=>t.crop<0).length)break;
   const o=offers().find(x=>!x.btn.disabled);if(!o)break;o.btn.click();out.bought[o.name]=(out.bought[o.name]||0)+1}
 // copper watering pot / tools via shop buttons (coin-only ones)
 g.renderShop();
 for(const id of ['can']){const bt=document.querySelector('#shBody button[data-i="'+id+'"]');if(bt&&!bt.disabled)bt.click()}
 for(const id of ['rod','pot']){g.renderShop();const bt=document.querySelector('#shBody button[data-t="'+id+'"]');if(bt&&!bt.disabled&&S.coins>900)bt.click()}
 g.renderShop();
 g.openDlg&&document.getElementById('shop')&&(document.getElementById('shop').style.display='none');S.dlg=null;
 // 2. work the plots
 let acts=0,dark=()=>S.min>=19.5*60||S.min<5*60;
 const tryAct=(t)=>{const a=g.tileAction(t);if(a.none||!a.tool&&a.tool!==0)return false;if(a.cost&&S.energy<a.cost)return false;
   if(a.seed){const k=Object.keys(S.seeds).find(k=>S.seeds[k]>0);if(dark()||!k)return false;S.seedSel=k;a.seed=k}
   g.finish(Object.assign({kind:'tile',t},a),{x:t.x,y:0,z:t.z});acts++;return true};
 for(let pass=0;pass<4;pass++){
   for(const t of g.tiles){if(t.crop>=0&&g.tileAction(t).label&&/Harvest/.test(g.tileAction(t).label))tryAct(t)}
   for(const t of g.tiles){const a=g.tileAction(t);if(/Water/.test(a.label||''))tryAct(t)}
   for(const t of g.tiles){const a=g.tileAction(t);if(a.seed)tryAct(t)}
   for(const t of g.tiles){if(!t.tilled&&S.energy>=3)tryAct(t)}
 }
 // 3. sell
 const before=S.coins;g.finish({kind:'bin'},{x:0,y:0,z:0});
 // 4. board upgrade: sharper axe if affordable
 out.coins=S.coins;out.sold=S.coins-before;out.acts=acts;out.energy=S.energy;out.plots=g.tiles.filter(t=>t.tilled).length;out.tiles=g.tiles.length;out.farmLv=S.skill.farm.lv;out.seeds=JSON.stringify(out.bought);out.min=S.min;
 return out})()`;
const rows=[];let lastCoins=0;
for(let d=1;d<=42;d++){
 const r=await p.evaluate(dayJS);
 // board: sharper axe at 3 stars is gated; just record affordability
 const meta=await p.evaluate(()=>({day:__game.S.day,axe:__game.S.axe,can:__game.S.can}));
 rows.push(Object.assign({d:meta.day},r,{can:meta.can}));
 await p.evaluate(()=>__game.sleep(false));await p.waitForTimeout(3600);
 for(let k=0;k<3;k++){await p.evaluate(()=>{for(const id of ['wtGo','dlgOk']){const e=document.getElementById(id);if(e&&e.offsetParent)e.click()}});await p.waitForTimeout(250)}
}
console.log('day coins sold acts en tilled/total farmLv can');
for(const r of rows)console.log([r.d,r.coins,r.sold,r.acts,r.energy,r.plots+'/'+r.tiles,r.farmLv,r.can].join('\t'));
console.log('errors',JSON.stringify([...new Set(errs)].slice(0,8)));await b.close()})();
