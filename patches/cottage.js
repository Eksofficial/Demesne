// ---------- cottage ----------
{const H=HOUSE,y=hgt(H.x,H.z);const g=new THREE.Group();g.position.set(H.x,y,H.z);scene.add(g);
 const stone=tmat('wall.jpg','#d8d0c4'),plank=tmat('planks.jpg','#e6d2b8'),timber=tmat('planks.jpg','#7a5a44'),glow=mat('#FFC76A',{emissive:C('#FFB04A'),emissiveIntensity:1.6});
 const B=(w,h,d,m,x,yy,z,den=.7,sh=true)=>{const o=mesh(tbox(w,h,d,den),m,x,yy,z,sh);g.add(o);return o};
 B(6,1.6,4.2,stone,0,.75,0,.55);B(5.8,1.7,4,plank,0,2.35,0,.8);
 for(const dx of[-2.85,-1,1,2.85])B(.18,1.7,.1,timber,dx,2.35,2.03,2);
 B(5.9,.16,.12,timber,0,1.5,2.05,2);
 // rounded roof
 const sh=new THREE.Shape();const P=[];for(let i=0;i<=14;i++){const a=Math.PI*i/14;P.push([-2.75*Math.cos(a),2.5*Math.pow(Math.sin(a),.8)])}
 sh.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)sh.lineTo(P[i][0],P[i][1]);for(let i=P.length-1;i>=0;i--){const[a,b]=P[i];sh.lineTo(a*.88,b*.88-.22)}
 const rg=new THREE.ExtrudeGeometry(sh,{depth:7,bevelEnabled:false});rg.translate(0,0,-3.5);
 const roof=new THREE.Mesh(rg,tmat('shingles.jpg','#ffffff',{rx:.55,ry:.55,rot:Math.PI/2}));roof.position.y=3.15;roof.castShadow=roof.receiveShadow=true;
 roof.scale.set(1.17,1,.7);g.add(roof);
 {const gs=new THREE.Shape();for(let i=0;i<=14;i++){const[a,b]=P[i];i?gs.lineTo(a*.88,b*.88-.22):gs.moveTo(a*.88,b*.88-.22)}
  const gm0=tmat('planks.jpg','#d8c0a2',{rep:.6,side:THREE.DoubleSide});
  for(const zz of[2.02,-2.02]){const gm=mesh(new THREE.ShapeGeometry(gs),gm0,0,3.15,zz);gm.scale.set(1.17,1,1);g.add(gm)}
  const gw=mesh(G.box,glow,0,4.3,2.05);gw.scale.set(.7,.6,.06);g.add(gw);B(.85,.08,.1,timber,0,4.3,2.1,2,false);B(.08,.7,.1,timber,0,4.3,2.1,2,false)}
 B(.8,2.2,.8,stone,1.6,5,-.8,.8);
 for(const wx of[-1.8,1.7]){let m=mesh(G.box,glow,wx,2.4,2.06,false);m.scale.set(.9,.8,.05);g.add(m);B(1,.08,.06,timber,wx,2.4,2.1,2,false);B(.08,.85,.06,timber,wx,2.4,2.1,2,false);B(1.15,.12,.2,timber,wx,1.95,2.12,2)}
 B(1,1.7,.08,timber,-.1,.85,2.08,1.2);{const m=mesh(G.box,glow,-.1,1.45,2.13,false);m.scale.set(.3,.25,.03);g.add(m)}
 const logM=tmat('bark.jpg','#c0b09c'),lg=tcyl(.16,.16,.9,7,1.5);
 for(let i=0;i<6;i++)for(const dz of[0,.28]){const m=mesh(lg,logM,-3.6,.2+dz,-1.4+i*.35+dz*.5);m.rotation.z=Math.PI/2;g.add(m)}
 solids.push({x:H.x,z:H.z,r:0,box:[H.x-3.3,H.x+4.1,H.z-2.6,H.z+2.3]})}
