// ---------- cottage ----------
{const H=HOUSE,y=hgt(H.x,H.z);const g=model('mv_House_1',0,{s:2.35,center:true,mats:{RoofTiles:'#7A4A34',Plaster:'#E2D2B0',Windows:{color:C('#FFC76A'),emissive:C('#FFB04A'),emissiveIntensity:1.3}}});
 g.position.set(H.x,y-.06,H.z);scene.add(g);HOUSE.g=g;
 solids.push({x:H.x,z:H.z,r:0,box:[H.x-2.7,H.x+2.7,H.z-3.2,H.z+3.0]});
 // a well, a cart and a few barrels and sacks about the yard
 const put=(n,h,x,z,ry,r)=>{const o=model(n,h,{center:true});o.position.set(x,hgt(x,z),z);o.rotation.y=ry;scene.add(o);if(r)solids.push({x,z,r});return o};
 put('mv_Well',2.2,H.x+5.6,H.z+1.2,-.4,.9);put('mv_Cart',1.5,H.x-5.2,H.z+4.4,.9,1.0);
 put('mv_Barrel',.85,BIN.x+1.25,BIN.z-.35,.3,.4);put('mv_Barrel',.85,BIN.x+1.6,BIN.z+.45,1.2,.4);put('mv_Bags',.5,BIN.x-1.1,BIN.z+.4,.4,.35);
 put('mv_Bench_1',.6,FIRE.x+2.1,FIRE.z+1.4,-.5,.5)}
