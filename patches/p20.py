P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# ---- grown-up proportions for people: smaller head, longer legs, narrower body ----
rep("const MD=MODELS;","""const MD=MODELS;
for(const n in MD){const m=MD[n];if(m&&m.anims)m.anims.forEach(a=>{a.tracks=a.tracks.filter(t=>!/^(root\\.(position|scale)|(hips|spine|chest|head|upperleg[lr]|lowerleg[lr]|upperarm[lr])\\.scale)$/.test(t.name))})}
const PROP={W:.78,H:1.12,L:1.22,HD:.6};
function slim(o){const B={};o.traverse(c=>{if(c.isBone)B[c.name]=c});if(!B.head||!B.upperlegl||!B.spine||!B.root||!B.root.parent)return;
 const sv=[o.position.clone(),o.quaternion.clone(),o.scale.clone()];o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);
 const v=new THREE.Vector3(),fy=()=>{o.updateMatrixWorld(true);let m=1e9;for(const k of['footl','footr','toesl','toesr'])if(B[k]){B[k].getWorldPosition(v);m=Math.min(m,v.y)}return m};
 const y0=fy(),{W,H,L,HD}=PROP;B.hips.scale.set(W,1,W);B.spine.scale.set(1,H,1);B.head.scale.set(HD/W,HD/H,HD/W);
 for(const s of 'lr')if(B['upperleg'+s])B['upperleg'+s].scale.set(1,L,1);
 const y1=fy();const p=B.root.getWorldPosition(new THREE.Vector3());p.y+=y0-y1;B.root.parent.worldToLocal(p);B.root.position.copy(p);
 o.position.copy(sv[0]);o.quaternion.copy(sv[1]);o.scale.copy(sv[2]);o.updateMatrixWorld(true)}""")
rep("function rigged(n){const o=mclone(n);","function rigged(n,chibi){const o=mclone(n);if(!chibi)slim(o);")
rep("const body=rigged('vMage');body.traverse(c=>{if(/^(Spellbo","const body=rigged('vMage',1);body.traverse(c=>{if(/^(Spellbo")
rep("function addCoif(body,col){if(!col)return;","function addCoif(body,col){if(!col||true)return;")
open(P,'w').write(s);print('p20 ok')
