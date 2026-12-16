P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
rep('<button id="bJour" aria-label="Journal">','<button id="bBag" aria-label="Bag" title="Bag (B)"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 6 h10 l1 9.5 h-12z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 6 v-1.5 a2.5 2.5 0 0 1 5 0 v1.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button><button id="bJour" aria-label="Journal">')
rep('<div id="settings" class="p dlg"','''<div id="bag" class="p dlg" role="dialog" aria-label="Bag"><h2>Your bag</h2><div id="bgBody"></div><button class="close" id="bgClose">Close</button></div>
<div id="chest" class="p dlg" role="dialog" aria-label="Storage chest"><h2>Storage chest</h2><p>Click something to move all of it across. The crate never sells what’s in the chest.</p><p class="shh">In your bag</p><div id="chBag" class="bgg"></div><p class="shh">In the chest</p><div id="chStore" class="bgg"></div><div class="row2"><button class="close" id="chClose">Close</button><button id="chAll">Store everything but meals</button></div></div>
<div id="settings" class="p dlg"''')
i=s.find("</style>");s=s[:i]+""".bgg{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:7px;margin:4px 0 8px}
.bgi{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 3px;min-height:0;position:relative}.bgi b{font-size:13px}.bgi small{font-size:10px;opacity:.75}
.bgi.kept{outline:2px solid #8FD18A;outline-offset:-2px}.bgi.kept::after{content:'';position:absolute;top:4px;right:5px;width:7px;height:7px;border-radius:50%;background:#8FD18A}
.bgf{color:var(--muted);font-size:12px;margin:6px 0}#bag.dlg,#chest.dlg{width:min(520px,94vw)}
"""+s[i:]
rep("if(v){for(const k in ITEMS)if(!ITEMS[k].keep)S[k]=0;","if(v){for(const k in ITEMS)if(!isKept(k))S[k]=0;")
rep("if(T.kind==='cook'){openCook();return}","if(T.kind==='cook'){openCook();return}if(T.kind==='chest'){openChestDlg();return}")
rep("window.__game={MFL,","window.__game={openBag,renderBag,openChestDlg,moveItem,todaySpecials,SPECIALS,CHESTP,isKept,bagValue:()=>bagValue(),\nMFL,")
s=s.replace("window.__game={openBag,",open('/home/user/patch/p25_act.js').read()+"\nwindow.__game={openBag,",1)
open(P,'w').write(s);print('p25 ok')
