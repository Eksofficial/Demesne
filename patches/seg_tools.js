// tools in hand (held in the farmer's right hand slot: handle along +y)
const TOOLS=[{id:'axe',name:'Axe'},{id:'hoe',name:'Hoe'},{id:'seeds',name:'Pumpkin seeds'},{id:'can',name:'Watering can'},{id:'hand',name:'Hands'}];
const AXE=(()=>{let a=null;MD.Barbarian.scene.traverse(c=>{if(c.name==='1H_Axe')a=c});return a})();
function toolMesh(id){const g=new THREE.Group();
 if(id==='axe'&&AXE){const a=AXE.clone(true);a.traverse(c=>{if(c.isMesh)c.castShadow=true});g.add(a)}
 if(id==='hoe'){const s=model('sv_Shovel',1.35);s.rotation.x=Math.PI;s.position.y=1.0;g.add(s)}
 if(id==='can'){const cm=mat('#8FB0B8',{roughness:.45});const add=(geo,x,y,z,a,b,c,rz=0)=>{const o=mesh(geo,cm,x,y,z);o.scale.set(a,b,c);o.rotation.z=rz;g.add(o)};
  add(G.cyl,0,-.32,0,.2,.32,.2);add(G.cyl,.27,-.22,0,.035,.42,.035,-1.0);const hd=mesh(new THREE.TorusGeometry(.13,.025,6,12,Math.PI),cm,0,-.16,0);g.add(hd)}
 if(id==='seeds'){const b=model('mv_Bags',.32,{center:true});b.position.set(0,-.3,0);g.add(b)}
 return g}
