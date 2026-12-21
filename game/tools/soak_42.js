const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto('http://localhost:8211/index.html');await p.waitForFunction(()=>window.__game&&window.__game.sleep,{timeout:90000});
await p.click('#go').catch(()=>{});await p.waitForTimeout(1500);await p.click('#skip').catch(()=>{});await p.waitForTimeout(1000);
const log=[];let stuck=0;
for(let i=0;i<46;i++){
 const before=await p.evaluate(()=>{const g=__game;return g.S.day});
 await p.evaluate(()=>{const g=__game;g.S.coins+=0;g.S.energy=100});
 await p.evaluate(()=>__game.sleep(false));
 await p.waitForTimeout(3600);
 // dismiss any overlay cards
 for(let k=0;k<3;k++){await p.evaluate(()=>{for(const id of ['wtGo','dlgOk','skip']){const e=document.getElementById(id);if(e&&e.offsetParent)e.click()}});await p.waitForTimeout(300)}
 const st=await p.evaluate(()=>{const g=__game,S=g.S;return {day:S.day,w:S.weather,e:S.energy,ended:!!S.ended,fading:document.getElementById('fade').style.opacity,win:getComputedStyle(document.getElementById('winter')).display}});
 if(st.day===before)stuck++;
 log.push(JSON.stringify(st));
 if(i===20){ // save/reload round trip
  await p.evaluate(()=>__game.saveGame(true));const d=await p.evaluate(()=>__game.S.day);
  await p.reload();await p.waitForFunction(()=>window.__game&&window.__game.sleep,{timeout:90000});
  await p.click('#go').catch(()=>{});await p.waitForTimeout(1500);await p.click('#skip').catch(()=>{});
  const d2=await p.evaluate(()=>{try{__game.loadGame()}catch(e){return 'ERR '+e}return __game.S.day});
  log.push('RELOAD saved day '+d+' -> loaded '+d2);}
}
console.log(log.join('\n'));console.log('stuck',stuck,'errors',JSON.stringify([...new Set(errs)].slice(0,10)));await b.close()})();
