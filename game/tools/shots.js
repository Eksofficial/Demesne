// Visual regression shots: node game/tools/shots.js <outdir> [baseUrl]
// Serves nothing itself: start `python3 -m http.server 8211` in game/ first. Needs playwright.
const {chromium}=require('playwright');
const out=process.argv[2]||'.',base=process.argv[3]||'http://localhost:8211/index.html';
const SHOTS=[ // name, day, hour, x, z
 ['aut_farm_day',3,12,-3,-1],['aut_farm_dusk',3,18.3,-3,-1],['aut_farm_night',3,22,-1,-1.5],['aut_river',3,11,20,10],['aut_mine',3,12,-40,-60],
 ['win_farm_day',18,12,-3,-1],['win_farm_dusk',18,17.5,-3,-1],['win_river',18,11,20,10],['win_night',18,22,-1,-1.5],
 ['spr_farm_day',32,12,-3,-1],['spr_river',32,11,20,10],['spr_dawn',32,6.5,-3,-1]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--no-sandbox']});
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base);await p.waitForTimeout(8000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(1500);
await p.evaluate(()=>{const s=document.getElementById('skip');s&&s.click()});await p.waitForTimeout(3000);
await p.addStyleTag({content:'body>*:not(canvas){display:none!important}'});
const only=process.argv[4];for(const [n,d,h,x,z] of SHOTS){if(only&&!new RegExp(only).test(n))continue;await p.evaluate(([d,h,x,z])=>{const G=__game;G.S.day=d;G.S.min=h*60;G.player.position.set(x,0,z)},[d,h,x,z]);await p.waitForTimeout(9000);await p.screenshot({path:out+'/'+n+'.png'})}
console.log('errors:',errs.slice(0,5));await b.close()})();
