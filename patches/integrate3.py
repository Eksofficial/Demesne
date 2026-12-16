p="/home/user/demo/index.html";s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert a in s, "MISSING: "+a[:90]
    s=s.replace(a,b,cnt)
def rerange(start,end,new):
    global s
    i=s.index(start);j=s.index(end,i);s=s[:i]+new+s[j:]
core=open("/home/user/patch/core.js").read()
rep("// ---------- the loop: woodpile",core+"tiles.forEach(drawTile);renderSkills();\n// ---------- the loop: woodpile")
# generic orders
rerange("function newOrders(){","const stars=",
r"""function newOrders(){const due=marketDay(S.day);const pick=k=>CLIENTS[(S.day*3+k*5)%CLIENTS.length];const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
 const crop=S.skill.farm.lv>=2&&rnd()<.5?'carrots':'pumpkins',a=crop==='pumpkins'?ri(3,5):ri(4,7),l=ri(8,14),t=ri(5,9),m=ri(3,5),b=ri(4,7),n=ri(3,5);
 const pay=(need,mul,plus=0)=>Math.round(Object.entries(need).reduce((v,[k,q])=>v+q*PRICE(k),0)*mul+plus);
 const O=[[{[crop]:a},1.5,0,1],[{logs:l},1.8,0,1],[{turnips:t,mushrooms:m},1.6,30,2],[{berries:b,nuts:n},1.7,20,1]];
 S.orders=O.map(([need,mul,plus,st],i)=>({who:pick(i),need,reward:pay(need,mul,plus),st,due}))}
const canFill=o=>!o.done&&Object.entries(o.need).every(([k,q])=>S[k]>=q);
const needTxt=o=>Object.entries(o.need).map(([k,q])=>`${q} ${ITEMS[k].n[q>1?1:0]}`).join(' and ');
""")
rep("You're carrying ${S.pumpkins} pumpkin${S.pumpkins==1?'':'s'} and ${S.logs} log${S.logs==1?'':'s'}.`;","Board prices beat the crate.`;")
rep("S.pumpkins-=o.need.pumpkins;S.logs-=o.need.logs;S.coins+=o.reward;S.standing+=o.st;S.filled++;o.done=true;SND('coin');",
    "for(const k in o.need)S[k]-=o.need[k];S.coins+=o.reward;S.standing+=o.st;S.filled++;o.done=true;SND('coin');flyCoins(BOARD,o.reward);ev('order');")
rep("if(sc>=1){t.alive=true;t.hp=S.axe>1?2:3;","if(sc>=1){t.alive=true;t.hp=Math.max(1,(S.axe>1?2:3)-(S.skill.wood.lv>=5?1:0));")
# sounds
rep("  step:()=>{const t=ctx.currentTime;",
"""  pop:()=>{const t=ctx.currentTime;tone(sfxBus,t,700+Math.random()*200,.08,.12,'sine',1400)},
  tick:()=>{const t=ctx.currentTime;tone(sfxBus,t,988,.12,.14,'triangle');tone(sfxBus,t+.08,1318,.3,.14,'triangle')},
  level:()=>{const t=ctx.currentTime;[587,740,880,1175].forEach((f,i)=>tone(sfxBus,t+i*.09,f,.5,.12,'triangle'));tone(sfxBus,t+.36,1480,.9,.08,'sine')},
  find:()=>{const t=ctx.currentTime;[1318,1568,1976,2637].forEach((f,i)=>tone(sfxBus,t+i*.06,f,.6,.07,'sine'));burst(sfxBus,t,.5,'highpass',6000,.7,.08,.01)},
  step:()=>{const t=ctx.currentTime;""")
# html
rep('<div id="help" class="p"><b>Move</b> WASD or arrows, or click the ground<br><b>Use</b> E or Space, or click a tile or tree<br><b>Tools</b> 1 to 5 (picked for you when needed)</div>',
    '<div id="skills" class="p"></div>\n<div id="daily" class="p"></div>\n<div id="banner"></div>')
rep('<button id="bMus" class="p"','<button id="bJour" class="p" aria-label="Journal">Journal</button><button id="bMus" class="p"')
rep('<div id="toast"></div>','''<div id="shop" class="p dlg" role="dialog" aria-label="Seed shop"><h2>Seed shop</h2><p>Turnips are quick, carrots pay more, pumpkins pay most.</p><div id="shBody"></div><button class="close" id="shClose">Close</button></div>
<div id="journal" class="p dlg" role="dialog" aria-label="Journal"><h2>Field journal</h2><div id="jrBody"></div><button class="close" id="jrClose">Close</button></div>
<div id="toast"></div>''')
rep("<p>Hollins End Farm, early autumn. Winter comes on day 15. Stack 25 logs on the woodpile by the cottage before then, and keep some for cold nights: the stove burns more each night. Fill orders on the board by market day for good coin and standing.</p>",
    "<p>Hollins End Farm, early autumn. Grow turnips, carrots and pumpkins, gather what sparkles in the woods, and dig for old finds to fill your journal. Mend the old bridge to reach the far bank. Winter comes on day 15, so stack 25 logs on the woodpile before then.</p><p class=\"keys\">Move with WASD or a tap. Use with E, Space or a tap. J opens the journal.</p>")
# css
rep("#help{left:14px;top:110px;",
"""#skills{left:14px;top:118px;padding:7px 9px;display:flex;gap:7px}
.sk{width:66px;font-size:11px;line-height:1.1}.sk span{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sk b{font-size:18px;float:right;margin-top:-13px}.sk i{display:block;height:5px;border-radius:3px;background:rgba(0,0,0,.35);margin-top:5px;overflow:hidden}.sk u{display:block;height:100%;text-decoration:none;transition:width .3s}
#daily{left:14px;top:178px;padding:8px 12px;width:230px;cursor:pointer}#daily h4{margin:0 0 5px;font-size:14px;display:flex;justify-content:space-between}#daily h4 span{color:var(--amber)}
.dl{display:flex;align-items:center;gap:7px;font-size:13px;color:var(--muted);padding:2px 0}.dl i{width:13px;height:13px;border-radius:50%;border:2px solid var(--line);flex:none}.dl span{flex:1}.dl em{font-style:normal;font-size:12px;color:var(--cream)}
.dl.done{color:#8FD18A}.dl.done span{text-decoration:line-through}.dl.done i{background:#8FD18A;border-color:#8FD18A;animation:pulse .5s}
#daily.min .dl{display:none}#daily.min h4{margin:0}
#juice{position:fixed;inset:0;pointer-events:none;z-index:9;overflow:hidden}
.pop{position:absolute;left:0;top:0;font:600 15px 'Fredoka',sans-serif;white-space:nowrap;text-shadow:0 2px 0 #3A261C,0 0 8px #3A261C}.pop.big{font-size:22px}
.dpop{color:#8FD18A;transition:transform 1.2s,opacity 1.2s;animation:rise 1.2s forwards}
@keyframes rise{to{opacity:0;margin-top:-30px}}
.fly{position:absolute;transform:translate(-50%,-50%);transition:left .5s cubic-bezier(.5,-.3,.8,.6),top .5s cubic-bezier(.3,0,.9,.5),transform .5s;filter:drop-shadow(0 2px 2px #3A261C)}
.coinf{width:16px;height:16px;border-radius:50%;background:var(--amber);border:2px solid #B9782C}
.bump{animation:bump .35s}@keyframes bump{40%{transform:scale(1.35)}}@keyframes pulse{50%{transform:scale(1.5)}}
#inv span{display:flex;align-items:center;gap:3px}#inv b{font-weight:600}#inv em{font-size:13px;color:var(--muted);font-style:normal}#cv{display:inline-block}
#banner{position:fixed;left:50%;top:22%;transform:translate(-50%,-50%) scale(.6);opacity:0;pointer-events:none;z-index:10;display:flex;align-items:center;gap:12px;padding:12px 20px;border-radius:18px;background:rgba(58,38,28,.95);border:2px solid var(--amber);box-shadow:0 0 30px rgba(243,184,90,.45);transition:opacity .3s,transform .35s cubic-bezier(.3,1.6,.6,1);max-width:90vw}
#banner.show{opacity:1;transform:translate(-50%,-50%) scale(1)}#banner b{display:block;font-size:22px}#banner span{display:block;color:var(--muted);font-size:14px}.bic{flex:none}
.dlg{left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,92vw);max-height:86vh;overflow:auto;padding:16px 18px;display:none;z-index:20;background:rgba(58,38,28,.97)}
.dlg h2{margin:0 0 4px;font-size:24px}.dlg p{margin:0 0 10px;color:var(--muted);font-size:14px}.dlg h3{margin:12px 0 6px;font-size:15px;color:var(--amber)}
.dlg button{font:600 15px 'Fredoka',sans-serif;border:0;border-radius:10px;padding:8px 14px;background:var(--amber);color:#3A261C;cursor:pointer}.dlg button:disabled{opacity:.4;cursor:default}
.dlg .close{width:100%;margin-top:10px;background:rgba(255,214,150,.2);color:var(--cream)}
.jbar{height:8px;border-radius:5px;background:rgba(0,0,0,.35);overflow:hidden}.jbar i{display:block;height:100%;background:#8FD18A}
.jgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px}.jt{border:2px solid var(--line);border-radius:10px;padding:6px 4px;text-align:center;background:rgba(0,0,0,.2)}.jt small{display:block;font-size:11px;line-height:1.15;margin-top:2px}
.jt.q{opacity:.5}.jt.q b{display:block;font-size:22px;height:30px;line-height:30px}
#bJour.new::after{content:'';position:absolute;top:-4px;right:-4px;width:10px;height:10px;border-radius:50%;background:#E86A4A}#bJour{position:relative!important}
#start .keys{font-size:13px}
#help{left:14px;top:110px;""")
rep("@media (max-width:640px){#help{display:none}","@media (max-width:640px){#skills{top:auto;bottom:150px;left:8px;padding:5px 7px;gap:5px}.sk{width:52px;font-size:10px}#daily{top:100px;left:8px;width:170px;padding:6px 9px}#daily h4{font-size:13px}.dl{font-size:11px}#banner b{font-size:18px}#help{display:none}")
open(p,"w").write(s);print("ok3")
