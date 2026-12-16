// ---------- characters ----------
function person(coat,hat){const g=new THREE.Group();const skin=mat('#D9A07A',{roughness:.7}),shirt=tmat('cloth.jpg',coat,{rep:3}),pants=tmat('cloth.jpg','#5A4E3C',{rep:3}),boot=mat('#3A2A1E',{roughness:.6}),hair=mat('#4A3020'),hatM=tmat('straw.jpg',hat,{rep:1.5});
 const P=(geo,m,x,y,z,par=g)=>{const o=mesh(geo,m,x,y,z);par.add(o);return o};
 const legs=[];for(const sx of[-.11,.11]){const L=new THREE.Group();L.position.set(sx,.95,0);g.add(L);
  P(new THREE.CylinderGeometry(.09,.075,.5,7),pants,0,-.25,0,L);P(new THREE.CylinderGeometry(.072,.058,.42,7),pants,0,-.68,0,L);P(tbox(.13,.13,.26),boot,0,-.9,.04,L);legs.push(L)}
 g.userData.legs=legs;
 const tp=[[.04,.86],[.17,.88],[.19,.98],[.175,1.1],[.19,1.24],[.22,1.36],[.23,1.43],[.17,1.5],[.07,1.55],[.0,1.56]].map(p=>new THREE.Vector2(p[0],p[1]));
 const torso=P(new THREE.LatheGeometry(tp,9),shirt,0,0,0);torso.scale.z=.7;
 P(new THREE.CylinderGeometry(.18,.18,.07,9),mat('#3A2A1E'),0,.96,0).scale.z=.72;
 P(new THREE.CylinderGeometry(.05,.055,.12,6),skin,0,1.6,0);
 const head=P(new THREE.SphereGeometry(.125,10,8),skin,0,1.75,.01);head.scale.set(.95,1.15,1.05);
 P(new THREE.BoxGeometry(.035,.06,.04),skin,0,1.74,.13);
 const hr=P(new THREE.SphereGeometry(.133,10,8,0,Math.PI*2,0,Math.PI*.55),hair,0,1.76,-.012);hr.scale.set(.97,1.15,1.07);
 P(new THREE.CylinderGeometry(.29,.29,.025,12),hatM,0,1.86,0);P(new THREE.CylinderGeometry(.14,.15,.14,10),hatM,0,1.93,0);
 const mkArm=(sx)=>{const A=new THREE.Group();A.position.set(sx*.25,1.43,0);g.add(A);P(new THREE.CylinderGeometry(.065,.055,.32,7),shirt,0,-.16,0,A);
  P(new THREE.CylinderGeometry(.05,.04,.3,6),skin,0,-.46,0,A);P(new THREE.SphereGeometry(.05,6,5),skin,0,-.63,.01,A);return A};
 const arm=mkArm(1);const al=mkArm(-1);al.rotation.z=-.12;
 const tool=new THREE.Group();tool.position.set(0,-.63,.05);arm.add(tool);g.userData.arm=arm;g.userData.tool=tool;g.scale.setScalar(1.08);return g}
const player=person('#7A8A54','#ffffff');scene.add(player);player.position.set(-1.6,hgt(-1.6,-2.8),-2.8);player.rotation.y=Math.PI*.9;
const dog=new THREE.Group();{const fur=tmat('wool.jpg','#4A3A2E',{rep:2}),wf=tmat('wool.jpg','#F1E8D6',{rep:2});const add=(gg,m,x,y,z,a,b,d)=>{const o=mesh(gg,m,x,y,z);o.scale.set(a,b,d);dog.add(o)};
 add(G.sph,fur,0,.42,0,.22,.21,.42);add(G.sph,wf,0,.38,.12,.17,.16,.28);add(G.sph,fur,0,.62,.45,.16,.16,.17);add(G.sph,wf,0,.56,.58,.08,.07,.11);add(G.sph,mat('#1A1410'),0,.58,.68,.03,.03,.03);
 for(const s of[-1,1]){const e=mesh(G.cone,fur,s*.1,.78,.43);e.scale.set(.05,.12,.04);e.rotation.z=s*.3;dog.add(e)}
 for(const[a,b]of[[.12,.25],[-.12,.25],[.12,-.25],[-.12,-.25]])add(G.cyl,fur,a,.16,b,.045,.32,.045);const tl=mesh(G.cyl,fur,0,.55,-.46);tl.scale.set(.04,.35,.04);tl.rotation.x=-.8;dog.add(tl)}
dog.position.set(0,0,-4);scene.add(dog);
const sheep=[];for(const[x,z]of[[-15,-8],[-16,-4],[-14.5,-1]]){const g=new THREE.Group();const wm=tmat('wool.jpg','#F2EBDD',{rep:2}),fm=mat('#2E2A24',{roughness:.7});
 for(const[a,b,c,r]of[[0,.65,0,.42],[.08,.7,.3,.34],[-.05,.68,-.3,.36],[.25,.72,.05,.3],[-.25,.7,0,.3],[0,.9,.05,.3]]){const m=mesh(G.sph,wm,a,b,c);m.scale.set(r,r*.9,r);m.rotation.set(R(0,3),R(0,3),0);g.add(m)}
 const h=mesh(G.sph,fm,0,.82,.62);h.scale.set(.15,.17,.24);g.add(h);for(const s of[-1,1]){const e=mesh(G.sph,fm,s*.15,.88,.55);e.scale.set(.09,.04,.05);g.add(e)}
 for(const[a,b]of[[.18,.25],[-.18,.25],[.18,-.25],[-.18,-.25]]){const l=mesh(G.cyl,fm,a,.2,b);l.scale.set(.05,.4,.05);g.add(l)}
 g.position.set(x,hgt(x,z),z);g.userData={tx:x,tz:z,wait:R(0,3)};scene.add(g);sheep.push(g)}
