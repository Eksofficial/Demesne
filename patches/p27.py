P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
rep('<button id="bJour" aria-label="Journal">','<button id="bMap" aria-label="Map" title="Map (M)"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4.5 l4.5-2 5 2 4.5-2 v11 l-4.5 2 -5-2 -4.5 2z M6.5 2.5 v11 M11.5 4.5 v11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button><button id="bJour" aria-label="Journal">')
rep('<div id="settings" class="p dlg"','''<div id="map" class="p dlg" role="dialog" aria-label="Map"><h2>The demesne</h2><p id="mapSub"></p><canvas id="mapCv" width="760" height="600"></canvas><button class="close" id="mapClose">Close</button></div>
<div id="settings" class="p dlg"''')
i=s.find("</style>");s=s[:i]+"#map.dlg{width:min(800px,96vw)}#mapCv{width:100%;height:auto;border-radius:10px;display:block;margin:6px 0 10px;box-shadow:inset 0 0 0 2px rgba(80,50,20,.4)}\n"+s[i:]
rep("window.__game={newOrders:","window.__game={openMap,drawMap,fogReveal,FW,FH,\nnewOrders:")
s=s.replace("window.__game={openMap,",open('/home/user/patch/p27_act.js').read()+"\nwindow.__game={openMap,",1)
open(P,'w').write(s);print('p27 ok')
