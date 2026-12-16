P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# ---- the game is now called Demesne ----
rep("<title>Furrow & Fold demo</title>","<title>Demesne</title>")
rep("A small playable demo of Furrow &amp; Fold, a cozy 3D farming game.","Demesne, a cozy medieval farming game in 3D.")
rep("<h1>Furrow <span>&amp;</span> Fold</h1>","<h1>Demesne</h1>")
rep("<small>A quick demo with the basics</small>","<button class=\"go2\" id=\"goNew\" hidden>New game</button><small>A cozy medieval farming game</small>")
i=s.find("</style>");s=s[:i]+"#start .go2{display:block;margin:8px auto 0;background:none;border:1px solid rgba(255,214,150,.32);color:#FCEBD0;font:500 15px Fredoka,sans-serif;padding:8px 20px;border-radius:12px;cursor:pointer}\n#start .go2[hidden]{display:none}\n"+s[i:]
# ---- saving ----
SAVE=r"""
// ---------- saving: the game keeps itself every morning and when you leave the page ----------
const SAVEK='demesne_save_v1',SAVEX=[];
function saveGame(quiet){if(!running||CINE.on||fading&&!quiet)return false;try{
 const o={v:1,t:Date.now(),S:{},tiles:tiles.map(t=>[t.tilled?1:0,t.crop,t.type||null,t.wet?1:0]),trees:[],rocks:ROCKS.map(r=>[r.alive?1:0,r.hp,r.back||0]),br:BRAMBLES.map(b=>b.alive?1:0),tu:TUFTS.map(u=>u.alive?1:0),
  myst:MYST,gobs:GOBS.map(g=>g.alive?1:0),sheep:sheep.map(a=>{const u=a.userData;return[u.love||0,u.petToday?1:0,u.gift?1:0]}),pos:[player.position.x,player.position.z]};
 for(const k in S){if(/^(act|busy|dlg|boardOpen)$/.test(k))continue;o.S[k]=S[k]}
 choppable.forEach((t,i)=>{if(!t.alive)o.trees.push([i,t.regrow===undefined?-1:t.regrow,t.stump?1:0])});
 for(const f of SAVEX)f.save&&f.save(o);
 localStorage.setItem(SAVEK,JSON.stringify(o));if(!quiet)toast('Game saved',1.6);return true}catch(e){console.log('save failed',e);return false}}
function hasSave(){try{return !!localStorage.getItem(SAVEK)}catch(e){return false}}
function loadGame(){let o;try{o=JSON.parse(localStorage.getItem(SAVEK))}catch(e){return false}if(!o||o.v!==1)return false;
 Object.assign(S,o.S);S.act=null;S.dlg=null;S.boardOpen=false;
 tiles.forEach((t,i)=>{const a=o.tiles[i];if(!a)return;t.tilled=!!a[0];t.crop=a[1];t.type=a[2]||t.type;t.wet=!!a[3];drawTile(t)});
 for(const[i,rg,st]of o.trees){const t=choppable[i];if(!t)continue;realize(t);t.alive=false;t.landed=true;t.fall=1;t.lt=0;t.g.visible=false;
  if(rg>=0){t.regrow=rg;t.r=.35;if(st){const s2=model('TreeStump',.42,{center:true});s2.position.set(t.x,t.y-.04,t.z);scene.add(s2);t.stump=s2}}}
 (o.rocks||[]).forEach((a,i)=>{const r=ROCKS[i];if(!r)return;if(!a[0]&&r.alive){r.alive=false;r.gone=true;r.back=a[2];scene.remove(r.g)}else if(a[0])r.hp=a[1]});
 (o.br||[]).forEach((a,i)=>{const b=BRAMBLES[i];if(b&&!a&&b.alive){b.alive=false;b.gone=true;scene.remove(b.g)}});
 (o.tu||[]).forEach((a,i)=>{const u=TUFTS[i];if(u){u.alive=!!a;u.g.visible=!!a}});
 if(o.myst){Object.assign(MYST,o.myst);for(const k in MYST.set)if(MYST.set[k]&&BRW.sock[k])BRW.sock[k].material=pGlow('#FFC86A',1.6);
  if(MYST.door>=2){BRW.sink=1;BRW.slab.position.y=-1.06}if(MYST.shrine===2)SHR.gift.visible=S.day<=MYST.shrineDay}
 (o.gobs||[]).forEach((a,i)=>{const v=GOBS[i];if(v&&!a){v.alive=false;v.st='dead';v.die=9;v.g.visible=false}});
 (o.sheep||[]).forEach((a,i)=>{const u=sheep[i]&&sheep[i].userData;if(u){u.love=a[0];u.petToday=!!a[1];u.gift=!!a[2]}});
 for(const f of SAVEX)f.load&&f.load(o);
 refreshMill();if(S.bridge)drawBridge();drawWood();renderHot();setTool(S.tool);
 if(o.pos&&!collide(o.pos[0],o.pos[1]))player.position.set(o.pos[0],hgt(o.pos[0],o.pos[1]),o.pos[1]);else player.position.set(DOOR.x,hgt(DOOR.x,DOOR.z+.8),DOOR.z+.8);
 camera.position.copy(player.position).add(camOff);camera.lookAt(player.position);tickStream(0,true);hud();renderDaily();return true}
function continueGame(){if(!loadGame()){beginGame();return}if(AU)AU.init();applyVol();$('start').style.display='none';const w=S.weather;morningSpots();S.weather=w;canvas.focus();
 const fd=$('fade');fd.innerHTML='';fd.style.transition='none';fd.style.opacity=1;setTimeout(()=>{fd.style.transition='opacity 1.2s ease';fd.style.opacity=0;setTimeout(()=>fd.style.transition='',1300)},120);
 running=true;TUT.on=false;banner('Welcome back',`Day ${S.day}. Everything is as you left it`,'#F3B85A')}
function newGame(){try{localStorage.removeItem(SAVEK)}catch(e){}beginGame()}
addEventListener('visibilitychange',()=>{if(document.hidden)saveGame(true)});addEventListener('pagehide',()=>saveGame(true));
$('goNew').onclick=()=>{if(!hasSave()||confirm('Start a new game? Your saved game will be replaced.'))newGame()};
"""
rep("$('go').addEventListener('click',beginGame);",SAVE+"$('go').addEventListener('click',()=>hasSave()?continueGame():beginGame());")
rep("$('go').disabled=false;$('go').textContent='Start';","$('go').disabled=false;if(hasSave()){$('go').textContent='Continue';$('goNew').hidden=false}else $('go').textContent='Start';")
rep("$('wtNew').onclick=()=>location.reload();","$('wtNew').onclick=()=>{try{localStorage.removeItem('demesne_save_v1')}catch(e){}location.reload()};")
# save every morning
rep("toast((forced?'You nodded off outside. ':'')+night.msg+' New forage and dig spots are out.',5);winterCheck()",
    "toast((forced?'You nodded off outside. ':'')+night.msg+' New forage and dig spots are out. Game saved.',5);winterCheck();saveGame(true)")
rep("window.__game={AU,","window.__game={saveGame,loadGame,hasSave,continueGame,AU,")
open(P,'w').write(s);print('p18 ok')
