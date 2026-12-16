import sys
P='/home/user/demo/index.html'
s=open('/home/user/demo/index_v12.html').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(a[:60],c)
    s=s.replace(a,b)
# positions of the four tales, kept clear of trees and rocks
a="const MILL={x:riverX(-19.5)-RW-2.3,z:-19.5};"
rep(a,a+"\nconst POI={stone:{x:-13,z:-18.5},dig:{x:-6.5,z:-17.5},shrine:{x:-14.5,z:9.5},door:{x:-9.6,z:-22.6}};const POIT=[[-13,-18.5,4.6],[-6.5,-17.5,2.8],[-14.5,9.5,4.2],[-9.6,-22.6,4],[-9.6,-18.6,2],[-10.4,-18.1,2.6],[-8.4,-17.8,2.8],[-9,-15.4,2.4],[-9.4,-11.8,1.3],[-11.6,-10.2,1.3],[-13,-14.5,2.6],[-14.5,13,2.6]];const nearPOI=(x,z,m=0)=>POIT.some(t=>(x-t[0])**2+(z-t[1])**2<(t[2]+m)**2);")
rep("function blockedTree(x,z){return ","function blockedTree(x,z){return nearPOI(x,z,.6)||")
rep("const taken=[];","const taken=POIT.map(t=>[t[0],t[1],t[2]]);")
rep(".filter(a=>(a[0]-MILL.x)**2+(a[1]-MILL.z)**2>30).forEach(a=>makeTree(...a));",".filter(a=>(a[0]-MILL.x)**2+(a[1]-MILL.z)**2>30&&!nearPOI(a[0],a[1],.6)).forEach(a=>makeTree(...a));")
rep("const K={cheer:'Cheer',mill:'1H_Melee_Attack_Chop',","const K={cheer:'Cheer',mill:'1H_Melee_Attack_Chop',poi:'Interact',poidig:'2H_Melee_Attack_Chop',poifish:'Use_Item',")
rep(" if(T.kind==='mill'){millStage(P);return}"," if(T.kind==='mill'){millStage(P);return}\n if(T.kind&&T.kind.startsWith('poi')){poiDone(T,P);return}")
rep("if(Math.abs(x-riverX(z))<RW+1.1||mtnH(x,z)>.35)continue;","if(Math.abs(x-riverX(z))<RW+1.1||mtnH(x,z)>.35||nearPOI(x,z,.8))continue;")
rep("if(inQuarry(x,z)||inPen(x,z)||mtnH(x,z)>.3||","if(inQuarry(x,z)||inPen(x,z)||mtnH(x,z)>.3||nearPOI(x,z,1.2)||")
blk=open('/home/user/patch/p10_block.js').read()
rep("\nconst camOff=","\n"+blk+"\nconst camOff=")
css=".tale{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.2);margin-bottom:7px}.tale b{display:block;font-size:15px}.tale span{display:block;color:var(--muted);font-size:12.5px;line-height:1.3}.tale.done{box-shadow:inset 0 0 0 2px rgba(243,184,90,.55)}.tale svg{flex:none}\n"
i=s.find('</style>');s=s[:i]+css+s[i:]
open(P,'w').write(s);print('p10 ok')
