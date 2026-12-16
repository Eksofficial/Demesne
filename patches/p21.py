P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# ---- one look for everyone: Toy village ----
rep("const CFG={fx:0,","const CFG={fx:6,")
rep("if(s.fxv===3&&s.fx>=0&&s.fx<FX.length)CFG.fx=s.fx|0;","")
rep("JSON.stringify({fx:CFG.fx,fxv:3,","JSON.stringify({fx:6,fxv:4,")
rep('<h3>Screen effect</h3><div id="fxList"></div>','<div id="fxList" hidden></div>')
rep("function setFx(i,quiet){CFG.fx=i;","function setFx(i,quiet){i=6;CFG.fx=i;")
open(P,'w').write(s);print('p21 ok')
