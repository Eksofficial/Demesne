// ---------- campfire, crate, plot fence, scarecrow ----------
const flames=[];
{const y=hgt(FIRE.x,FIRE.z);{const bf=model('mv_Bonfire',.5,{center:true});bf.position.set(FIRE.x,y-.02,FIRE.z);bf.scale.set(1.45,1,1.45);scene.add(bf)}
 const fm=new THREE.MeshStandardMaterial({color:C('#FFB24A'),emissive:C('#FF8A1E'),emissiveIntensity:2.2,flatShading:true}),cm=new THREE.MeshStandardMaterial({color:C('#FFE7A0'),emissive:C('#FFD27A'),emissiveIntensity:2.6});
 [[0,0,.8,.32,fm],[.13,.05,.55,.2,fm],[-.12,-.06,.6,.2,fm],[0,0,.45,.16,cm]].forEach(([dx,dz,h,r,m2])=>{const f=mesh(G.cone,m2,FIRE.x+dx,y+.2+h/2,FIRE.z+dz,false);f.scale.set(r,h,r);f.userData.h=h;f.userData.y=y+.2;scene.add(f);flames.push(f)});
 for(const[dx,dz,r]of[[-1.7,.2,1.4],[1.5,-.4,-1]]){const m=model('WoodLog',0,{s:.62,center:true});m.position.set(FIRE.x+dx,hgt(FIRE.x+dx,FIRE.z+dz),FIRE.z+dz);m.rotation.y=r+Math.PI/2;scene.add(m)}
 solids.push({x:FIRE.x,z:FIRE.z,r:.8});
 // shipping crate
 {const m=model('mv_Crate',1.05,{center:true});m.position.set(BIN.x,hgt(BIN.x,BIN.z),BIN.z);m.rotation.y=.15;scene.add(m);solids.push({x:BIN.x,z:BIN.z,r:.65})}
 // hay bales
 for(const[x,z,r]of[[HOUSE.x+4.6,HOUSE.z+3.6,.3],[HOUSE.x+5.6,HOUSE.z+4.6,1.2]]){const m=model('mv_Hay',1.05,{center:true});m.position.set(x,hgt(x,z),z);m.rotation.y=r;scene.add(m);solids.push({x,z,r:.6})}
 // plot fence: rails along the long sides, a gap in the top for the gate
 {const fb=mbox('mv_Fence'),fl=fb.max.x-fb.min.x,fs=.95/(fb.max.y-fb.min.y),seg=fl*fs,fy=hgt(PX0,PZ0);
  const run=(x0,x1,z)=>{const n=Math.max(1,Math.round((x1-x0)/seg)),k=(x1-x0)/n/seg;for(let i=0;i<n;i++){const o=model('mv_Fence',0,{s:fs,center:true});o.userData.inner.scale.x*=k;o.position.set(x0+(i+.5)*(x1-x0)/n,fy-.03,z);scene.add(o)}};
  run(PX0-.1,PX0+COLS+.1,PZ0+ROWS+.4);run(PX0-.1,PX0+3,PZ0-.4);run(PX0+4,PX0+COLS+.1,PZ0-.4)}
 // scarecrow
 const sx=PX0+COLS+.9,sz=PZ0+2.5,sy=hgt(sx,sz);[[G.cyl,tmat('bark.jpg','#a09080'),0,.9,0,.06,1.8,.06],[G.box,tmat('cloth.jpg','#8A7A4A',{rep:2}),0,1.35,0,.5,.6,.3],[G.sph,tmat('straw.jpg'),0,1.9,0,.2,.2,.2],[G.cone,tmat('straw.jpg','#a08050'),0,2.2,0,.36,.4,.36]].forEach(([gg,c,x,y,z,a,b,d])=>{const m3=mesh(gg,c,sx+x,sy+y,sz+z);m3.scale.set(a,b,d);scene.add(m3)});
 const arm=mesh(G.cyl,tmat('bark.jpg','#a09080'),sx,sy+1.45,sz);arm.scale.set(.05,1.4,.05);arm.rotation.z=Math.PI/2;scene.add(arm)}
