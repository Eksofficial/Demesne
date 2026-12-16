P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# camera looks down more steeply, at about the same distance
rep("const camOff=new THREE.Vector3(0,6.4,13.4)","const camOff=new THREE.Vector3(0,10.6,9.6)")
# the action button always swings the tool in your hand; it only does something when a target is in reach
rep("if(!T){SND('deny');return toast('Nothing to do here')}if(T.none){SND('deny');return toast(T.label)}\n if(T.wrong){SND('deny');",
    "if((!T||T.none||T.wrong)&&SWING[S.tool]){toolSwing();return}\n if(!T){SND('deny');return toast('Nothing to do here')}if(T.none){SND('deny');return toast(T.label)}\n if(T.wrong){SND('deny');")
rep("const REPEAT={tree:1,",r"""const SWING={0:'chop',1:'dig',3:'water',5:'mine',6:'slash'};
function toolSwing(){const k=SWING[S.tool];if(k==='slash'&&!S.sword)return;const p=player.position,f={x:Math.sin(player.rotation.y),z:Math.cos(player.rotation.y)},at={x:p.x+f.x*1.1,z:p.z+f.z*1.1};
 S.combo=0;S.act={T:{kind:'swing',tool:S.tool},k,t:0,dur:{chop:.6,dig:.7,water:.85,mine:.6,slash:.5}[k],pos:{x:at.x,y:hgt(at.x,at.z),z:at.z},swing:1};
 if(k==='water')SND('water',S.act.pos,.8);else setTimeout(()=>SND(k==='slash'?'slash':'whoosh',S.act&&S.act.pos),k==='slash'?180:140)}
function whiff(A){const P=A.pos,k=A.k;
 if(k==='slash'){slash(P);return}
 if(k==='water'){emit({x:P.x,y:P.y+.5,z:P.z},14,['#BFE6F2','#FFFFFF','#8CC8DA'],{size:.06,up:.6,g:6,spread:.25,life:.6});return}
 if(k==='dig'){if(P.y<-.2)return;SND('thud',P);emit({x:P.x,y:P.y+.1,z:P.z},10,['#8B6A4A','#6E523A','#A88A68'],{size:.08,up:2.2,spread:.3,life:.6});return}}
const REPEAT={tree:1,""")
rep("function finishAct(A){const T=A.T;","function finishAct(A){const T=A.T;if(T.kind==='swing'){whiff(A);return}")
# the swing has no hold ring
rep("   ring.style.display='block';const v=player.position.clone();","   ring.style.display=A.swing?'none':'block';const v=player.position.clone();")
# a quick swish of air for empty swings
rep("  clang:p=>{","  whoosh:p=>{const d=at(p),t=ctx.currentTime;const b=burst(d,t,.2,'bandpass',500,1.2,.35,.04);b.frequency.exponentialRampToValueAtTime(1800,t+.18)},\n  clang:p=>{")
open(P,'w').write(s);print('p17 ok')
