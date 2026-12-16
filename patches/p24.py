P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
i=s.find("</style>");s=s[:i]+"""#deepfx{position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at 50% 55%,rgba(10,6,14,0) 18%,rgba(10,6,14,.75) 62%,rgba(6,4,10,.97) 100%)}
"""+s[i:]
rep("if(T.kind==='cook'){openCook();return}","if(T.kind==='cook'){openCook();return}if(T.kind==='mladder'){useLadder(T.dir);return}if(T.kind==='mchest'){openChest();return}")
rep("window.__game={VTASTE,","window.__game={MFL,goFloor,foeHit,buildFloor,leaveDeepNow,useLadder,openChest,ROCKS,\nVTASTE,")
s=s.replace("window.__game={MFL,",open('/home/user/patch/p24_act.js').read()+"\nwindow.__game={MFL,",1)
open(P,'w').write(s);print('p24 ok')
