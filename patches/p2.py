p='/home/user/demo/index.html';s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)
# ---- animals: no dog; cows, alpaca, donkey and horse you can pet ----
rep("""for(const[k,c]of[['idle','Idle'],['walk','Walk'],['run','Gallop'],['eat','Eating'],['idle2','Idle_2']])""","""for(const[k,c]of[['idle','Idle'],['walk','Walk'],['run','Gallop'],['eat','Eating'],['idle2','Idle_2'],['headlow','Idle_Headlow'],['jump','Jump_toIdle']])""")
rep("""const dog=beast('ShibaInu',.78);dog.position.set(0,0,-4);scene.add(dog);
const sheep=[];for(const[x,z,n,h]of[[-15,-8,'Cow',1.5],[-16,-4,'Alpaca',1.7],[-14.5,-1,'Cow',1.45]]){const g=beast(n,h);Object.assign(g.userData,{tx:x,tz:z,wait:R(0,3)});g.position.set(x,hgt(x,z),z);scene.add(g);sheep.push(g)}""",
"""const sheep=[];for(const[x,z,n,h,name]of[[-15,-7.5,'Cow',1.5,'Moss'],[-16.6,-3.4,'Alpaca',1.7,'Pippin'],[-14.2,-1,'Cow',1.45,'Clover'],[-17.4,-6,'Donkey',1.45,'Biscuit'],[-13.4,-4.4,'Horse',1.95,'Juniper']]){
 const g=beast(n,h);Object.assign(g.userData,{tx:x,tz:z,wait:R(0,3),name,type:n,love:0,petToday:false,gift:false,hold:0});g.position.set(x,hgt(x,z),z);g.rotation.y=R(0,6.28);scene.add(g);sheep.push(g)}
// a low post-and-rail fence around the paddock, with a gap toward the farm
{const pm=tmat('bark.jpg','#a88a70');for(let i=0;i<28;i++){const a=i/28*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a-.15),Math.cos(a-.15)))<.38)continue;const x=PEN.x+Math.cos(a)*4.6,z=PEN.z+Math.sin(a)*6;
 scene.add(mesh(tbox(.12,.8,.12,1),pm,x,hgt(x,z)+.4,z));const a2=(i+1)/28*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a2-.15),Math.cos(a2-.15)))<.38)continue;const x2=PEN.x+Math.cos(a2)*4.6,z2=PEN.z+Math.sin(a2)*6;
 for(const hh of[.35,.65]){const r=mesh(tbox(1,.07,.07,1),pm,(x+x2)/2,(hgt(x,z)+hgt(x2,z2))/2+hh,(z+z2)/2);r.scale.x=Math.hypot(x2-x,z2-z);r.rotation.y=-Math.atan2(z2-z,x2-x);scene.add(r)}}}""")
# ---- tools: pickaxe, and the sword you get for the bridge ----
rep("""const TOOLS=[{id:'axe',name:'Axe'},{id:'hoe',name:'Hoe'},{id:'seeds',name:'Pumpkin seeds'},{id:'can',name:'Watering can'},{id:'hand',name:'Hands'}];
const AXE=(()=>{let a=null;MD.Axe.scene.traverse(c=>{if(c.name==='1H_Axe')a=c});return a})();""",
"""const TOOLS=[{id:'axe',name:'Axe'},{id:'hoe',name:'Hoe'},{id:'seeds',name:'Pumpkin seeds'},{id:'can',name:'Watering can'},{id:'hand',name:'Hands'},{id:'pick',name:'Pickaxe'},{id:'sword',name:'Old sword'}];
const AXE=(()=>{let a=null;MD.Axe.scene.traverse(c=>{if(c.name==='1H_Axe')a=c});return a})();
const SWORD=(()=>{let a=null;MD.Sword.scene.traverse(c=>{if(c.name==='1H_Sword')a=c});return a})();""")
rep("""if(id==='seeds'){const b=model('mv_Bags',.32,{center:true});b.position.set(0,-.3,0);g.add(b)}""","""if(id==='seeds'){const b=model('mv_Bags',.32,{center:true});b.position.set(0,-.3,0);g.add(b)}
 if(id==='sword'&&SWORD){const a=SWORD.clone(true);a.traverse(c=>{if(c.isMesh)c.castShadow=true});g.add(a)}
 if(id==='pick'){const wd=tmat('bark.jpg','#b08a68'),st=mat('#A9B4B8',{roughness:.5});const h=mesh(G.cyl,wd,0,.32,0);h.scale.set(.035,.78,.035);g.add(h);
  const hd=mesh(G.box,st,0,.7,0);hd.scale.set(.1,.09,.12);g.add(hd);for(const s of[-1,1]){const c=mesh(G.cone,st,s*.2,.66,0);c.scale.set(.05,.32,.06);c.rotation.z=s*(Math.PI/2+.3);g.add(c)}}""")
open(p,'w').write(s);print('ok')
