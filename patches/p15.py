P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# where the mine sits, and keep trees, rocks and forage out of it
rep("const QUARRY={x0:16.8*WK,z1:-14.2*WK};","const QUARRY={x0:16.8*WK,z1:-14.2*WK};const MINE={x:PB.x1-12,z:PB.z1-10};")
rep("[POI.stone.x,POI.stone.z+4,2.6]];","[POI.stone.x,POI.stone.z+4,2.6],[MINE.x,MINE.z,10.5],[MINE.x-11,MINE.z,3]];")
rep("const nearPOI=(x,z,m=0)=>","for(let k=0;k<=10;k++){const t=k/10;POIT.push([18+(MINE.x-11-18)*t,-1+(MINE.z+1-(-1))*t,2.6])}for(const dx of[-6,0,6])POIT.push([MINE.x+dx,MINE.z+12,5]);const nearPOI=(x,z,m=0)=>")
# build it once the rocks exist; goblins once villagers exist
mine=open('/home/user/patch/p15_mine.js').read()
i=s.find("function hitRock(r,P){");s=s[:i]+"\n"+s[i:]
rep("const vNews=v=>","/*MINE*/\nconst vNews=v=>")
rep("/*MINE*/\n",mine+"\n")
rep("function tickP8(dt,time){tickStream(dt);","function tickP8(dt,time){tickStream(dt);tickGobs(dt,time);")
# the sword hits goblins
rep("for(const b of BRAMBLES){if(!b.alive)continue;const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);if(d<2.4&&(dx*f.x+dz*f.z)/(d||1)>.1){hitBramble(b);hit++}}",
    "for(const b of BRAMBLES){if(!b.alive)continue;const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);if(d<2.4&&(dx*f.x+dz*f.z)/(d||1)>.1){hitBramble(b);hit++}}\n for(const v of GOBS){if(!v.alive)continue;const dx=v.x-p.x,dz=v.z-p.z,d=Math.hypot(dx,dz);if(d<2.5&&(dx*f.x+dz*f.z)/(d||1)>-.2){gobHit(v,P);hit++}}")
rep("if(T.kind==='bramble'||T.kind==='grass')return'slash';","if(T.kind==='bramble'||T.kind==='grass'||T.kind==='goblin')return'slash';")
rep("const REPEAT={tree:1,tile:1,spot:1,rock:1,bramble:1,grass:1};","const REPEAT={tree:1,tile:1,spot:1,rock:1,bramble:1,grass:1,goblin:1};")
# goblins creep back two nights after the mine is cleared
rep("drawTile(t)});morningSpots();newDailies();","drawTile(t)});morningSpots();newDailies();if(S.gobClear&&S.day-S.gobClear>=2)gobReset();")
# the mine is dim inside, lit by torches
rep("sun.target.position.copy(player.position);","sun.target.position.copy(player.position);if(caveK>.01){sun.intensity*=1-.72*caveK;hemi.intensity*=1-.55*caveK}")
rep("window.__game={MILL,","window.__game={GOBS,MINE,gobHit,gobReset,MILL,")
# test button: 500 of everything, beside the sound button
i=s.find('id="bSnd"');j=s.find('</button>',i)+len('</button>')
s=s[:j]+'<button id="bTest" aria-label="Test: give 500 of everything" title="Test: +500 of everything"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><rect x="2.5" y="5" width="13" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 8.5h13" stroke="currentColor" stroke-width="1.6"/><path d="M9 1v6M6 4h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'+s[j:]
rep("$('go').addEventListener('click',beginGame);","$('bTest').onclick=()=>{for(const k in ITEMS)S[k]=(S[k]||0)+500;S.coins+=500;S.wood+=500;for(const k in S.seeds)S.seeds[k]+=500;S.energy=100;SND('coin');toast('Test: +500 of everything',2.4);hud();canvas.focus()};\n$('go').addEventListener('click',beginGame);")
open(P,'w').write(s);print('p15 ok')
