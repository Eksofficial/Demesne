window.MODELS=window.MODELS||{};
(function(){
'use strict';
const TAU=Math.PI*2;
const lightTop=(c,t)=>t>0?mixc(c,0xFFE9A8,t*.22):shadec(c,1+t*.45);

// leaf colour from palette, continuous noise picks the family, speckle mixes in others
function leaf(pal,x,y,z,b,d,seed){
  const n=fbm(x*.11+y*.06,z*.11+y*.05,seed);
  let i=Math.min(pal.length-1,Math.floor(n*pal.length*1.25));
  if(hash3(x,y,z+seed)<.2) i=Math.floor(hash3(z,x+seed,y)*pal.length);
  let c=pal[i];
  const t=clamp((y+.5-b.cy)/b.ry,-1,1);
  c=lightTop(c,t*1.1+ (x-b.cx)/b.rx*.15);
  if(d>.8&&t>-.2) c=mixc(c,0xFFE9A8,.07);
  return shadec(c,.94+hash3(x+3,y,z)*.12);
}
function bark(x,y,z,base){
  base=base||0x5B4333;
  const s=hash3(x*2,0,z*2);
  let c=mixc(base,0x3A2A20,s*.6);
  if(hash3(x,y>>1,z)<.12) c=shadec(c,.7);
  return c;
}

function oak(seed,pal){
  const R=mulberry(seed*977+13), v=new Vox(44,52,44), cx=22,cz=22;
  const th=15+(R()*4|0), wob=R()*TAU;
  const tp=y=>[cx+Math.sin(y*.17+wob)*1.3,cz+Math.cos(y*.15+wob)*1.3];
  for(let y=0;y<=th;y++){
    const t=y/th, [tx,tz]=tp(y);
    const r=4.3-1.7*t+(y<5?(5-y)*.5:0);
    v.cyl(tx,tz,r,y,y+1,(x,yy,z)=>bark(x,yy,z));
  }
  // roots
  for(let k=0;k<4;k++){
    const a=R()*TAU+k*1.6, L=6+R()*3;
    v.line(cx,3,cz,cx+Math.cos(a)*L,0,cz+Math.sin(a)*L,(i,n)=>bark(i,0,n));
    v.line(cx,4,cz,cx+Math.cos(a)*L*.7,1,cz+Math.sin(a)*L*.7,(i,n)=>bark(i,1,n));
  }
  const nb=6+(R()*5|0), blobs=[];
  blobs.push({cx:cx,cy:th+9,cz:cz,rx:11,ry:9,rz:11});
  for(let i=1;i<nb;i++){
    const a=R()*TAU, dist=4+R()*10, r=6.5+R()*5;
    const cy=clamp(th+2+R()*13+(1-dist/14)*4,17,34);
    blobs.push({cx:cx+Math.cos(a)*dist,cy,cz:cz+Math.sin(a)*dist,rx:r,ry:r*(.72+R()*.2),rz:r});
  }
  // branches
  const [ttx,ttz]=tp(th);
  for(const b of blobs){
    const f=(x,y,z)=>bark(x,y,z,0x4E3A2C);
    const my=th-1+R()*2;
    v.line(ttx,th-3,ttz,(ttx+b.cx)/2,(my+b.cy)/2,(ttz+b.cz)/2,(i,n)=>bark(i,3,n));
    v.line((ttx+b.cx)/2,(my+b.cy)/2,(ttz+b.cz)/2,b.cx,b.cy-b.ry*.4,b.cz,(i,n)=>bark(i,5,n));
    v.line((ttx+b.cx)/2+1,(my+b.cy)/2,(ttz+b.cz)/2,b.cx+1,b.cy-b.ry*.4,b.cz,(i,n)=>bark(i,7,n));
  }
  blobs.forEach((b,i)=>{
    v.blob(b.cx,b.cy,b.cz,b.rx,b.ry,b.rz,(x,y,z,d)=>{
      if(d>.7&&hash3(x*3+1,y*3,z*3+seed)<.1) return 0;
      return leaf(pal,x,y,z,b,d,seed);
    },.6,seed*7+i);
  });
  // strays
  for(let k=0;k<70;k++){
    const b=blobs[(R()*blobs.length)|0], a=R()*TAU, e=(R()-.35)*1.6;
    const px=b.cx+Math.cos(a)*Math.cos(e)*b.rx*1.12, py=b.cy+Math.sin(e)*b.ry*1.1, pz=b.cz+Math.sin(a)*Math.cos(e)*b.rz*1.12;
    if(v.get(Math.floor(px),Math.floor(py),Math.floor(pz))===0) v.set(px,py,pz,leaf(pal,Math.floor(px),Math.floor(py),Math.floor(pz),b,1,seed));
  }
  return makeObject(v,{jit:.07,sway:true});
}
const OAKP=[
  [0xC8501E,0xE07A22,0xA33A1C,0xE8A02C],
  [0xE0B030,0xF0C84A,0xC98A22,0xD8A83A],
  [0x6E9A3A,0xB8A52E,0xD98A28,0x4F7F32],
  [0x4F8A38,0x6BA343,0x3E7432,0x8DB84A],
  [0xA83A22,0xC4561F,0x7E2E1C,0xD9801F],
  [0xCDB43A,0x9DB43A,0xE0A22E,0x7FA03A],
  [0xE08A25,0xEBB23A,0xB8551E,0xC9A030],
  [0x5C9438,0x79AC40,0xD8B030,0x3F7A3A]];
OAKP.forEach((p,i)=>{MODELS['oak'+i]=()=>oak(i+1,p)});

function pine(seed){
  const R=mulberry(seed*131+7), v=new Vox(34,64,34), cx=17,cz=17;
  const dark=[0x1F3D3C,0x274A42,0x2D5246,0x1B3638], tip=[0x4F7F5E,0x5E8F66,0x6E9A6A];
  const top=60+(R()*3|0);
  
  v.cyl(cx,cz,2.6,0,3,(x,y,z)=>bark(x,y,z,0x4A362A));
  const n=5+(R()*3|0), ph=R()*TAU;
  for(let i=0;i<n;i++){
    const u=i/(n-1), y0=5+Math.floor(u*(top-24)), h=9+((1-u)*3|0), r=13*Math.pow(1-u,.85)+3.2+R()*1.2;
    for(let y=y0;y<y0+h;y++){
      const f=(y-y0)/h, rr=r*(1-f*.85)+(f<.2?1:0);
      for(let z=0;z<34;z++)for(let x=0;x<34;x++){
        const dx=x+.5-cx, dz=z+.5-cz, d=Math.hypot(dx,dz), a=Math.atan2(dz,dx);
        const jag=1+.28*Math.sin(a*7+ph+i*2)*(1-f*.6)+(hash3(x,y,z+seed)-.5)*.35;
        if(d>rr*jag) continue;
        if(f<.3&&d<rr*.35) continue; // hollow underside, trunk visible
        const edge=d/(rr*jag);
        let c=dark[Math.floor(vnoise(x*.35+y*.1,z*.35,seed)*3.99)];
        c=shadec(c,(f<.25?.62:.8)+.35*f+(1-edge)*-.08);
        if(edge>.78&&hash3(x+9,y,z)<.55) c=mixc(c,pick(R,tip),.65);
        if(f>.7&&hash3(x,y,z+5)<.25) c=mixc(c,pick(R,tip),.5);
        v.set(x,y,z,c);
      }
    }
  }
  const ty=5+(top-22)+4;
  v.cyl(cx,cz,1.7,0,ty+6,(x,y,z)=>bark(x,y,z,0x4A362A));
  for(let y=ty;y<ty+14;y++){const r=Math.max(.8,3.4-(y-ty)*.24);v.cyl(cx,cz,r,y,y+1,(x,yy,z)=>mixc(pick(R,dark),pick(R,tip),(yy-ty)/18));}

  return makeObject(v,{jit:.07,sway:true});
}
for(let i=0;i<6;i++)MODELS['pine'+i]=()=>pine(i+1);

function bush(seed,kind){
  const R=mulberry(seed*53+5), v=new Vox(16,12,16);
  const pals=[[0x4F8238,0x6BA343,0x3E6E30],[0x5C8A34,0x8DA83A,0x46702E],[0xC8501E,0xE07A22,0xA33A1C],[0x7A9A34,0xD8A030,0x5A8A30]];
  const pal=pals[kind];
  const n=3+(R()*2|0);
  for(let i=0;i<n;i++){
    const b={cx:8+(R()-.5)*7,cy:4+R()*1.5,cz:8+(R()-.5)*7,rx:4+R()*2.5,ry:3.4+R()*1.5,rz:4+R()*2.5};
    v.blob(b.cx,b.cy,b.cz,b.rx,b.ry,b.rz,(x,y,z,d)=>{
      if(d>.8&&hash3(x*3,y*3,z*3+seed)<.08) return 0;
      let c=leaf(pal,x,y,z,b,d,seed); if(y<2)c=shadec(c,.7); return c;},.55,seed);
  }
  if(kind===1||kind===3){
    for(let k=0;k<22;k++){
      const a=R()*TAU, e=R()*1.2, r=4.8;
      const x=Math.floor(8+Math.cos(a)*Math.cos(e)*r), z=Math.floor(8+Math.sin(a)*Math.cos(e)*r), y=Math.floor(4+Math.sin(e)*3.8);
      // snap to nearest surface voxel
      for(let t=0;t<4;t++){ const px=Math.floor(8+Math.cos(a)*Math.cos(e)*(r+2-t)), pz=Math.floor(8+Math.sin(a)*Math.cos(e)*(r+2-t));
        if(v.get(px,y,pz)&&!v.get(Math.floor(8+Math.cos(a)*Math.cos(e)*(r+3-t)),y,Math.floor(8+Math.sin(a)*Math.cos(e)*(r+3-t)))){v.set(px,y,pz,kind===1?0xC2352A:0xE0A02A);break;} }
    }
  }
  return makeObject(v,{jit:.07,sway:true});
}
for(let i=0;i<4;i++)MODELS['bush'+i]=()=>bush(i+1,i);

function birch(seed){
  const R=mulberry(seed*211+3), v=new Vox(30,46,30), cx=15,cz=15;
  const th=24+(R()*4|0), wob=R()*TAU, pal=[0xE2B93A,0xF0CF55,0xC99A2E,0xB5B03A,0xD8782A];
  for(let y=0;y<th;y++){
    const x=cx+Math.sin(y*.2+wob)*1.2, z=cz+Math.cos(y*.17+wob)*1.2, r=y<3?2.6-y*.2:1.9-y/th*.5;
    v.cyl(x,z,r,y,y+1,(X,Y,Z)=>{
      const m=hash3(X,Y,Z)<.16||(Y%5===0&&hash3(X,Y,Z+3)<.5);
      return m?pick(R,[0x2B2824,0x3A332B]):mixc(0xE9E5D8,0xC9C4B4,hash3(X,0,Z)*.7);});
  }
  const blobs=[];
  for(let i=0;i<5+(R()*2|0);i++){
    const a=R()*TAU, d=i?2+R()*5:0, r=4.5+R()*2.5;
    blobs.push({cx:cx+Math.cos(a)*d,cy:th+2+R()*9-(i?0:-1),cz:cz+Math.sin(a)*d,rx:r,ry:r*1.05,rz:r});
  }
  for(const b of blobs){
    v.line(cx+Math.sin((th-2)*.2+wob)*1.2,th-5,cz+Math.cos((th-2)*.17+wob)*1.2,b.cx,b.cy-3,b.cz,(i,n)=>hash3(i,n,1)<.3?0x2B2824:0xD8D3C3);
    v.blob(b.cx,b.cy,b.cz,b.rx,b.ry,b.rz,(x,y,z,d)=>{
      if(d>.7&&hash3(x*3,y*3,z*3+seed)<.14) return 0;
      return leaf(pal,x,y,z,b,d,seed);},.65,seed);
  }
  return makeObject(v,{jit:.07,sway:true});
}
for(let i=0;i<3;i++)MODELS['birch'+i]=()=>birch(i+1);

function rock(seed,w){
  const R=mulberry(seed*77+1), W=w+4, H=Math.round(w*.7)+3, v=new Vox(W,H,W);
  const c=W/2, g=[0x8A8C88,0x7A7C78,0x9A9B94,0x6E706D];
  const nl=2+(R()*3|0);
  for(let i=0;i<nl;i++){
    const r=w*(i?.22+R()*.12:.38), ox=i?(R()-.5)*w*.5:0, oz=i?(R()-.5)*w*.5:0;
    v.blob(c+ox,r*.55+(i?R()*2:0)+.5,c+oz,r,r*.72,r*(.8+R()*.3),(x,y,z,d)=>{
      let k=pick(R,g); k=shadec(k,.85+hash3(x>>1,y>>1,z>>1)*.3); if(y<2)k=shadec(k,.8); return k;},.35,seed+i);
  }
  for(let y=H-2;y>=0;y--)for(let z=0;z<W;z++)for(let x=0;x<W;x++){
    if(!v.get(x,y,z)||v.get(x,y+1,z))continue;
    const n=fbm(x*.25,z*.25,seed);
    if(n>.52){ v.set(x,y,z,pick(R,[0x5E8A3A,0x6E9A40,0x4C7A34,0x5A7E3A])); if(hash3(x,y,z)<.5&&!v.get(x,y+1,z)&&n>.55)v.set(x,y+1,z,0x6E9A40);}
    else if(hash3(x,y,z+9)<.12) v.set(x,y,z,pick(R,[0xC9C27A,0xB5B070,0xD8D090]));
  }
  return makeObject(v,{jit:.08});
}
[14,18,21,24].forEach((w,i)=>MODELS['rock'+i]=()=>rock(i+3,w));

function logAlong(v,x0,x1,cy,cz,r,seed,mossy){
  for(let x=x0;x<x1;x++){
    const rr=r+(hash3(x,0,seed)<.2?.4:0);
    for(let y=Math.floor(cy-rr-1);y<=cy+rr+1;y++)for(let z=Math.floor(cz-rr-1);z<=cz+rr+1;z++){
      const d=Math.hypot(y+.5-cy,z+.5-cz); if(d>rr)continue;
      let c=bark(x,y,z,0x5A4636);
      if(x<x0+1||x>=x1-1){const ring=Math.floor(d*1.6)%2; c=ring?0xC9A672:0xB08B55;}
      else if(mossy&&y+.5>cy+rr*.25&&fbm(x*.2,z*.4,seed)>.38) c=pick(MR,[0x5E8A3A,0x6E9A40,0x4C7A34]);
      v.set(x,y,z,c);
    }
  }
}
const MR=mulberry(5);
function fallenLog(){
  const v=new Vox(34,12,12);
  logAlong(v,2,32,4.6,6,4.4,3,true);
  v.set(10,9,6,0x5A4636);v.set(10,10,6,0x4A382A);v.set(11,10,6,0x4A382A);
  for(let i=0;i<5;i++){v.set(14+i*2,9,4+(i%3),0xD08A4A);v.set(14+i*2,8,3,0xC9743A);} // bracket fungus
  for(let i=0;i<6;i++)v.set(8+i*3,9,5+i%2,0x6E9A40);
  return makeObject(v,{jit:.07});
}
MODELS.fallen_log=fallenLog;
MODELS.logpile_small=()=>{
  const v=new Vox(26,14,22);
  logAlong(v,2,24,3.2,5,3,11,false);logAlong(v,3,25,3.2,11.5,3,12,false);logAlong(v,2,23,3.2,17.5,3,13,false);
  logAlong(v,3,24,8.8,8,3,14,true);logAlong(v,3,24,8.8,14.5,3,15,false);
  return makeObject(v,{jit:.07});
};

// ---------------- stamps ----------------
const S=(v,x,y,z,c)=>v.set(x,y,z,c);
window.stampCabbage=function(v,cx,y,cz,stage,seed){
  seed=seed|0;
  if(stage<=0){S(v,cx,y,cz,0x7FB050);S(v,cx,y+1,cz,0x6FAA48);if(hash3(cx,cz,seed)<.6)S(v,cx+1,y,cz,0x5E9640);return;}
  if(stage===1){
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const m=!dx&&!dz;
      S(v,cx+dx,y,cz+dz,m?0xA9C877:pick(mulberry(cx*7+dx*3+dz+seed),[0x5E9640,0x6FAA48,0x4F8238]));}
    S(v,cx,y+1,cz,0xB9D084);S(v,cx+1,y+1,cz,0x6FAA48);S(v,cx-1,y+1,cz-1,0x5E9640);return;
  }
  const R=mulberry(cx*131+cz*17+seed);
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
    const d=Math.hypot(dx,dz); if(d>3.6)continue;
    if(d>3&&R()<.4)continue;
    const h=d<1.2?5:d<2.1?4:d<2.8?3:2, rim=d>2.6&&R()<.5?1:0;
    for(let k=0;k<h+rim;k++){
      const top=k===h+rim-1;
      let c;
      if(d<1.1&&top)c=0xD3E39A; else if(d<1.9&&top)c=0xB5CF80;
      else if(d<2.5)c=top?0x6FAA48:0x5E9640; else c=top?pick(R,[0x5E9640,0x6FAA48]):0x4F8238;
      if(k===0)c=shadec(c,.78);
      S(v,cx+dx,y+k,cz+dz,c);
    }
  }
}
window.stampPumpkin=function(v,cx,y,cz,stage,seed){
  seed=seed|0;
  if(stage<=1){
    const r=stage?2.1:1.4;
    for(let dy=0;dy<=r*1.4;dy++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
      if(((dx+.0)/r)**2+((dz+0)/r)**2+((dy-.2)/(r*.85))**2<=1.05)S(v,cx+dx,y+dy,cz+dz,dy>1?0x8DB04A:0x7A9E3C);}
    S(v,cx,y+(stage?3:2),cz,0x4F6B2C);S(v,cx+2+stage,y,cz,0x5E8A34);S(v,cx+3+stage,y,cz+1,0x5E8A34);return;
  }
  for(let dy=0;dy<4;dy++)for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){
    const e=(dx/4)**2+(dz/4)**2+((dy-1.5)/2.6)**2; if(e>1.02)continue;
    const a=Math.atan2(dz,dx), groove=Math.sin(a*6+seed)>.82&&Math.hypot(dx,dz)>1.2;
    let c=groove?0xB85A18:(hash3(dx,dy,dz+seed)<.5?0xE8802A:0xD06A1E);
    if(dy===0)c=shadec(c,.75); else if(dy===3)c=shadec(c,1.1);
    if(dy===3&&Math.hypot(dx,dz)<1.2)c=0xC95E1A;
    S(v,cx+dx,y+dy,cz+dz,c);
  }
  S(v,cx,y+3,cz,0x5E7A32);S(v,cx,y+4,cz,0x4F6B2C);S(v,cx+((seed&1)?1:0),y+5,cz,0x5E7A32);
  const vs=(seed&1)?-1:1;
  for(let i=0;i<5;i++)S(v,cx+4*vs+i*vs,y,cz+Math.round(Math.sin(i*1.1)*1.5),0x4F7A2C);
  S(v,cx+6*vs,y+1,cz+1,0x6FAA48);S(v,cx+7*vs,y+1,cz+1,0x6FAA48);S(v,cx+6*vs,y+1,cz+2,0x5E9640);
};
window.stampTurnip=function(v,cx,y,cz,stage,seed){
  seed=seed|0; const R=mulberry(cx*91+cz*13+seed), G=[0x5E9640,0x6FAA48,0x4F8238];
  const leaves=stage<=0?2:stage===1?4:6, hh=stage<=0?1:stage===1?2:3;
  if(stage>=1){S(v,cx,y,cz,0xE8DEE6);if(stage>=2){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])S(v,cx+a,y,cz+b,0xD8C8E0);S(v,cx,y,cz,0xA06CB0);}}
  for(let i=0;i<leaves;i++){
    const a=i/leaves*TAU+R(), L=stage<=0?1:2;
    let x=cx,z=cz; for(let k=0;k<=hh;k++){
      x=cx+Math.round(Math.cos(a)*(k>0?Math.min(k,L)*.8:0)); z=cz+Math.round(Math.sin(a)*(k>0?Math.min(k,L)*.8:0));
      S(v,x,y+(stage>=1?1:0)+(k>1?1:0),z,pick(R,G)); }
  }
  S(v,cx,y+(stage>=1?1:0),cz,stage>=2?0x8FBF5A:0x6FAA48);
};
window.stampFlower=function(v,cx,y,cz,seed){
  const R=mulberry(cx*29+cz*7+(seed|0)), C=[0xE86C9A,0xF2E3A5,0xB59ADB,0xF0A646], c=pick(R,C), h=2+(R()*2|0);
  for(let i=0;i<h;i++)S(v,cx,y+i,cz,i&&R()<.3?0x6FAA48:0x4F8238);
  S(v,cx+1,y+1,cz,0x6FAA48);
  S(v,cx,y+h,cz,0xF0C84A);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])S(v,cx+a,y+h,cz+b,c);
};
window.stampMushroom=function(v,cx,y,cz,seed){
  const R=mulberry(cx*41+cz*3+(seed|0));
  if(R()<.6){
    const h=2+(R()*2|0); for(let i=0;i<h;i++)S(v,cx,y+i,cz,0xE8E0C8);
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){ if(dx&&dz&&R()<.3)continue; S(v,cx+dx,y+h,cz+dz,0xC2352A);}
    S(v,cx,y+h+1,cz,0xD8402E);
    if(R()<.7)S(v,cx+1,y+h,cz,0xF4EEE0);S(v,cx-1,y+h,cz-1,0xF4EEE0);
    S(v,cx,y+h+1,cz,0xF4EEE0);
  }else{
    for(let i=0;i<3;i++){const dx=(R()*4|0)-2,dz=(R()*4|0)-2,h=1+(R()*2|0);
      for(let k=0;k<h;k++)S(v,cx+dx,y+k,cz+dz,0xCDBFA0);
      S(v,cx+dx,y+h,cz+dz,pick(R,[0x8A5A38,0x7A4A2E,0x9A6A42]));S(v,cx+dx+1,y+h-1,cz+dz,0x7A4A2E);}
  }
};
window.stampRock=function(v,cx,y,cz,r,seed){
  r=r||2; const R=mulberry(cx*17+cz*5+(seed|0)); const h=Math.max(1,Math.round(r*.7));
  for(let dy=-1;dy<h;dy++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
    const e=(dx/r)**2+(dz/r)**2+((dy+.3)/(h*.9))**2; if(e>1+(hash3(cx+dx,dy,cz+dz)-.5)*.5)continue;
    let c=pick(R,[0x8A8C88,0x7A7C78,0x9A9B94]);
    if(dy>=h-1&&R()<.7)c=pick(R,[0x5E8A3A,0x6E9A40,0x4C7A34]);
    S(v,cx+dx,y+dy,cz+dz,c);
  }
};
window.stampTuft=function(v,cx,y,cz,seed){
  const R=mulberry(cx*61+cz*11+(seed|0)), n=3+(R()*4|0), C=[0x6E9A3A,0x8DA83A,0xB8B04A,0xC9A84A,0x5E8A34];
  const used=new Set();
  for(let i=0;i<n;i++){const dx=(R()*3|0)-1,dz=(R()*3|0)-1,k=dx+','+dz;if(used.has(k))continue;used.add(k);
    const h=1+(R()*3|0), c=pick(R,C);
    for(let j=0;j<h;j++)S(v,cx+dx,y+j,cz+dz,j===h-1?mixc(c,0xE6D58A,.35):c);}
};
window.stampBramble=function(v,cx,y,cz,seed){
  const R=mulberry(cx*73+cz*19+(seed|0)), C=[0x4A3A2A,0x5A4A30,0x5E7A32,0x3E5A2A];
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
    const d=Math.hypot(dx,dz); if(d>3.3||R()<.25+d*.08)continue;
    const h=1+(R()*(d<2?3:2)|0);
    for(let k=0;k<h;k++)if(R()<.8||k===0)S(v,cx+dx,y+k,cz+dz,pick(R,C));
    if(R()<.12)S(v,cx+dx,y+h,cz+dz,0x6A6A5A);
  }
  for(let i=0;i<4;i++)S(v,cx+(R()*5|0)-2,y+1+(R()*2|0),cz+(R()*5|0)-2,pick(R,[0x2A1A3A,0x3A1E44,0x5A1E2A]));
  S(v,cx,y+3,cz,0x4A3A2A);
};
window.stampLeafPile=function(v,cx,y,cz,seed){
  const R=mulberry(cx*83+cz*23+(seed|0)), C=[0xD9701E,0xC2431C,0xE8B02C,0xB5521E,0xE08A25,0xA8351C];
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
    const d=Math.hypot(dx+(R()-.5),dz+(R()-.5)); if(d>3.1||R()<.15)continue;
    S(v,cx+dx,y,cz+dz,pick(R,C));
    if(d<2&&R()<.8)S(v,cx+dx,y+1,cz+dz,pick(R,C));
  }
};

MODELS.stamptest=()=>{
  const v=new Vox(66,16,66);
  v.box(0,0,0,66,3,66,(x,y,z)=>y===2?mixc(0x6B5236,0x5A4430,hash3(x,y,z)):0x4A3828);
  const rows=[
    [(x,z)=>stampCabbage(v,x,3,z,0,1),(x,z)=>stampCabbage(v,x,3,z,1,2),(x,z)=>stampCabbage(v,x,3,z,2,3),(x,z)=>stampCabbage(v,x,3,z,2,8),(x,z)=>stampPumpkin(v,x,3,z,0,1),(x,z)=>stampPumpkin(v,x,3,z,1,2)],
    [(x,z)=>stampPumpkin(v,x,3,z,2,3),(x,z)=>stampPumpkin(v,x,3,z,2,4),(x,z)=>stampTurnip(v,x,3,z,0,1),(x,z)=>stampTurnip(v,x,3,z,1,2),(x,z)=>stampTurnip(v,x,3,z,2,3),(x,z)=>stampFlower(v,x,3,z,1)],
    [(x,z)=>stampFlower(v,x,3,z,2),(x,z)=>stampFlower(v,x,3,z,3),(x,z)=>stampMushroom(v,x,3,z,1),(x,z)=>stampMushroom(v,x,3,z,2),(x,z)=>stampMushroom(v,x,3,z,7),(x,z)=>stampRock(v,x,3,z,2,1)],
    [(x,z)=>stampRock(v,x,3,z,3,2),(x,z)=>stampTuft(v,x,3,z,1),(x,z)=>stampTuft(v,x,3,z,2),(x,z)=>stampBramble(v,x,3,z,1),(x,z)=>stampBramble(v,x,3,z,5),(x,z)=>stampLeafPile(v,x,3,z,1)],
    [(x,z)=>stampLeafPile(v,x,3,z,4),(x,z)=>stampTuft(v,x,3,z,9)]];
  rows.forEach((r,j)=>r.forEach((f,i)=>f(8+i*10,8+j*12)));
  return makeObject(v,{jit:.07});
};
})();
