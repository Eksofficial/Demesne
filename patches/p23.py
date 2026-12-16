P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
rep('<button id="tkNext">Next</button>','<button id="tkNext">Next</button><button id="tkGift" class="ghost">Give a gift</button>')
rep('<div id="settings" class="p dlg"','<div id="gift" class="p dlg" role="dialog" aria-label="Give a gift"><h2 id="gfTitle">A gift</h2><p>Pick something from your bag. Everyone has favourites, and one gift a day each.</p><div id="gfBody"></div><button class="close" id="gfClose">Close</button></div>\n<div id="settings" class="p dlg"')
rep('<div id="charter"></div><div id="daily"></div>','<div id="charter"></div><div id="reqs" style="display:none"></div><div id="daily"></div>')
i=s.find("</style>");s=s[:i]+"""#reqs{position:static;padding:8px 12px;background:rgba(52,34,25,.62);border-radius:14px;color:var(--cream);font-size:12px}
#reqs h4{margin:0 0 5px;font-size:13px;display:flex;justify-content:space-between}#reqs .dl{display:flex;gap:6px;align-items:flex-start;margin:3px 0}#reqs .dl i{width:8px;height:8px;margin-top:4px;border-radius:50%;border:1.5px solid var(--muted);flex:none}
#reqs .dl.rdy i{background:#8FD18A;border-color:#8FD18A}#reqs .dl span{flex:1}#reqs small{color:var(--muted);font-size:11px}#reqs em{font-style:normal;color:var(--muted)}
#tkGift{float:right;margin-right:8px;background:transparent;border:1.5px solid var(--amber);color:var(--amber)}#tkGift:disabled{opacity:.45}
#gfBody{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;margin:10px 0 14px}
.gfi{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;min-height:0}.gfi b{font-size:12px}
.gk{position:absolute;top:2px;right:5px;font-style:normal;font-size:12px}.gk.love{color:#F4A0B4}.gk.like{color:#8FD18A}.gk.hate{color:#E59A8A}
"""+s[i:]
rep("window.__game={RECIPES,","window.__game={VTASTE,STORY,giveGift,newRequests,renderReqs,heartsHtml,openGift,\nRECIPES,")
s=s.replace("window.__game={VTASTE,",open('/home/user/patch/p23_act.js').read()+"\nwindow.__game={VTASTE,",1)
open(P,'w').write(s);print('p23 ok')
