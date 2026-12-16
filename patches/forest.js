// ---------- forest (instanced, background) and choppable trees ----------
const solids=[]; // collision circles {x,z,r,alive}
const trunks=[],firs=[],crowns=[[],[],[]],tufts=[],ferns=[],flowers=[];
const PINE=['#5E8A6A','#6E9466','#557E66','#668C5C'],LEAF=['#8DB04A','#B8BC4E','#E2B046','#E08A3A','#78A044','#C9683A'];
function blockedTree(x,z){return inClear(x,z)||Math.abs(x-riverX(z))<RW+.9||(x>-12.5&&x<.5&&z>-2&&z<7.5)}
const taken=[];const free=(x,z,r)=>taken.every(t=>(x-t[0])**2+(z-t[1])**2>(r+t[2])**2);
function addPine(x,z,s,tl,fl){const y=hgt(x,z),r=R(0,6.28);tl.push([x,y-.1,z,.2*s,5.2*s,.2*s,0,r,0,'#ffffff']);fl.push([x,y,z,s,s*R(.95,1.1),s,0,r,0,jitter(pick(PINE),.1)])}
function addRound(x,z,s,tl,cl){const y=hgt(x,z),r=R(0,6.28),c=jitter(pick(LEAF),.1);tl.push([x,y-.1,z,.17*s,2.6*s,.17*s,0,r,0,'#ffffff']);
 const k=Math.floor(rnd()*3);cl[k].push([x,y+2.75*s,z,1.25*s,1.15*s,1.25*s,0,r,0,c]);
 if(rnd()<.6){const k2=(k+1)%3,a=R(0,6.28);cl[k2].push([x+.55*s*Math.cos(a),y+2.25*s,z+.55*s*Math.sin(a),.85*s,.8*s,.85*s,0,R(0,6),0,jitter(c,.08)])}}
function cardInst(geo,m,list,shadow=true){const im=instanced(geo,list,shadow,m);if(shadow)im.customDepthMaterial=cardDepth(m.map);return im}
{let n=0,t=0;while(n<760&&t<60000){t++;const x=R(-48,48),z=R(-80,26);if(blockedTree(x,z)||!free(x,z,.9))continue;const s=R(.85,1.25),k=rnd();
 if(k<.5)addPine(x,z,s,trunks,firs);else addRound(x,z,s,trunks,crowns);
 taken.push([x,z,.9]);solids.push({x,z,r:.7});n++}}
// grass tufts, ferns, flowers
for(let k=0;k<1500;){const x=R(-28,28),z=R(-34,16);if(Math.abs(x-riverX(z))<RW+.6)continue;if(x>PX0-.2&&x<PX0+COLS+.2&&z>PZ0-.2&&z<PZ0+ROWS+.2)continue;if(((x-FIRE.x)/2.2)**2+((z-FIRE.z)/2)**2<1)continue;
 const y=hgt(x,z),s=R(.45,.95);tufts.push([x,y-.02,z,s,s*R(.7,1.2),s,0,R(0,6.28),0,jitter(pick(['#C9D08A','#B8C47A','#D8C98A','#A9BA6E']),.1)]);
 if(rnd()<.18)flowers.push([x+.15,y+.28,z,.06,.06,.06,0,0,0,pick(['#F2E6D0','#E8C14A','#D985C9','#E36A4A'])]);k++}
for(let k=0;k<260;){const x=R(-34,34),z=R(-40,18);if(Math.abs(x-riverX(z))<RW+.8||inClear(x,z))continue;if(x>PX0-.5&&x<PX0+COLS+.5&&z>PZ0-.5&&z<PZ0+ROWS+.5)continue;
 const y=hgt(x,z),s=R(.7,1.3);ferns.push([x,y,z,s,s*R(.7,1),s,0,R(0,6.28),0,jitter('#8CB060',.12)]);k++}
cardInst(FIR,needleMat(),firs);CROWNS.forEach((g,i)=>cardInst(g,leafMat(),crowns[i]));
instanced(barkGeo,trunks,true,tmat('bark.jpg','#c8bca8'));
instanced(TUFT,tufts,false,new THREE.MeshStandardMaterial({map:tex('tuft.png'),alphaTest:.5,roughness:1}));
cardInst(FERN,needleMat(),ferns,false);
{const f=instanced(G.ico0,flowers,false);f.material.emissive=C('#553322');f.material.emissiveIntensity=.2}

// choppable trees near the farm
const choppable=[];
function makeTree(x,z,kind){const g=new THREE.Group();const s=R(.9,1.1);const tl=[],cl=kind==='pine'?[]:[[],[],[]];
 if(kind==='pine')addPine(0,0,s,tl,cl);else addRound(0,0,s,tl,cl);
 const y=hgt(x,z);
 for(const a of tl){const m=mesh(barkGeo,tmat('bark.jpg','#c8bca8'),a[0],a[1],a[2]);m.scale.set(a[3],a[4],a[5]);g.add(m)}
 const put=(geo,mt,a)=>{mt.color.set(a[9]).convertSRGBToLinear();const m=mesh(geo,mt,a[0],a[1],a[2]);m.scale.set(a[3],a[4],a[5]);m.rotation.set(a[6],a[7],a[8]);m.customDepthMaterial=cardDepth(mt.map);g.add(m)};
 if(kind==='pine')cl.forEach(a=>put(FIR,needleMat(),a));else cl.forEach((L,i)=>L.forEach(a=>put(CROWNS[i],leafMat(),a)));
 g.position.set(x,y,z);scene.add(g);
 const t={x,z,y,g,hp:3,alive:true,fall:0,dir:0,shake:0,kind};choppable.push(t);solids.push(t);t.r=.55;return t}
[[-11.2,-6.5,'round'],[-12.2,-2.5,'pine'],[-9.5,-13.5,'pine'],[-7.8,-15.2,'round'],[2.2,-12.5,'round'],[1.6,-1.4,'pine'],[-12.4,8.6,'round'],[-4.2,9.2,'pine'],[.9,8.2,'round'],[-13,1.8,'round'],[-1.5,-15.8,'pine'],[2.6,3.2,'round']].forEach(a=>makeTree(...a));
