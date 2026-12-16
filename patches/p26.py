P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
rep("S.energy<2){toast('Too tired to fish. Sleep in the cottage');fishEnd();return}S.energy-=2;","S.energy<3){toast('Too tired to fish. Sleep in the cottage');fishEnd();return}S.energy-=3;")
rep("u.j===t.j&&Math.abs(u.i-t.i)<=1&&","u.j===t.j&&Math.abs(u.i-t.i)<=(S.can>2?2:1)&&")
rep("[8,'The copper watering pot',()=>{S.can=2}]","[8,'The copper watering pot',()=>{S.can=Math.max(S.can,2)}]")
rep("window.__game={openBag,","window.__game={newOrders:()=>newOrders(),ITEMS,\nopenBag,")
s=s.replace("window.__game={newOrders:",open('/home/user/patch/p26_act.js').read()+"\nwindow.__game={newOrders:",1)
open(P,'w').write(s);print('p26 ok')
