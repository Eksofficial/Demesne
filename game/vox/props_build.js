(function(){
'use strict';
const MODELS=(window.VOXP=window.VOXP||{}).M=(window.VOXP.M||{});
const makeObject=(v,o)=>VOXP.build(v,Object.assign({fine:1},o));
const R=(x,y,z,s)=>hash3(x,y,z+(s||0)*917);
const ch=(a,x,y,z,s)=>a[Math.floor(R(x,y,z,s)*a.length)%a.length];
const OAK=[0x4A3626,0x523C2A,0x433022,0x4D3828];
const OAKL=[0x6A5238,0x5F4A33,0x735A3C,0x54402C,0x7A6040];
const WOODW=[0x7A6445,0x6C573C,0x84704F,0x5E4B34,0x74603F];
const STONE=[0x7E7C7C,0x6E6C76,0x8A857D,0x7E7886,0x625F68,0x918C84,0x777379];
const STRAW=[0xD2AC52,0xC49A42,0xB98E3C,0xDDB963,0xA98238];
const IRON=[0x2A2A30,0x34343A,0x222228];
const GRASS=[0x5E7436,0x6F8A3C,0x4F6830,0x7C9444];
const oak=(x,y,z,s)=>{let c=ch(OAK,x,y,z,s);if(R(x,y,z,9)<.07)c=mixc(c,0x8B7A60,.4);return c;};
const clr=(v,x0,y0,z0,x1,y1,z1)=>{for(let y=y0;y<y1;y++)for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)v.clear(x,y,z);};
const meta=(g,v,o)=>{for(const k in o){const p=o[k];g.userData[k]=[p[0]-v.w/2,p[1],p[2]-v.d/2];}};
// stone with running-bond brick pattern. u = running coordinate, rowH/blk sizes
function stoneCol(u,y,rowH,blk,sd,mortar){
  const row=Math.floor(y/rowH),uu=u+row*Math.floor(blk/2)+Math.floor(R(row,0,sd)*4);
  const bi=Math.floor(uu/blk),ub=((uu%blk)+blk)%blk;
  let c=ch(STONE,bi,row,sd);c=shadec(c,.88+R(bi,row,sd,3)*.24);
  if(y%rowH===0||ub===0)c=mixc(c,mortar||0x4F4B52,.55);
  return c;
}
// line with thickness (axis-aligned square brush)
function thick(v,x0,y0,z0,x1,y1,z1,t,c){
  const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)))||1;
  for(let i=0;i<=n;i++){const f=i/n,x=Math.round(x0+(x1-x0)*f),y=Math.round(y0+(y1-y0)*f),z=Math.round(z0+(z1-z0)*f);
    for(let a=0;a<t;a++)for(let b=0;b<t;b++)for(let d=0;d<t;d++)v.set(x+a,y+b,z+d,typeof c==='function'?c(x+a,y+b,z+d):c);}
}

// ================= COTTAGE =================
MODELS.cottage=()=>{
  const W=72,H=68,D=60,v=new Vox(W,H,D);
  const X0=7,X1=65,Z0=9,Z1=51,ZC=30;
  const plaster=(x,y,z)=>{
    const n=fbm((x+z)*.1,y*.12,3);let c=mixc(0xE4DAC0,0xBFB08E,sm(.35,.75,n));
    c=mixc(c,0xCDBF9C,R(x,y,z,1)*.35);
    const mud=sm(11,3,y)*(.45+.55*fbm(x*.2+z*.2,y*.3,8));c=mixc(c,0x6F5638,Math.min(.85,mud));
    if(y>22)c=mixc(c,0x8E8068,sm(22,28,y)*.3);// grime under eaves
    if(R(x,y,z,2)<.006&&y>7)c=0x8B6B44;
    return c;};
  // plinth
  v.box(6,0,8,66,3,52,(x,y,z)=>{
    const u=(x<8||x>=64)?z:x;let c=stoneCol(u,y,3,6,1);
    const m=fbm(x*.15,z*.15+y*.1,4);if(y<2&&m>.55)c=mixc(c,0x56702F,Math.min(.8,(m-.55)*4));
    return c;});
  // walls
  v.box(8,3,10,64,29,50,plaster);
  // ---- front timber frame (z=50)
  const T=(x0,y0,z0,x1,y1,z1)=>v.box(x0,y0,z0,x1,y1,z1,oak);
  T(7,3,50,65,5,51);T(7,27,50,65,29,51);
  T(7,3,48,10,29,51);T(62,3,48,65,29,51);// corner posts front
  T(7,3,9,10,29,12);T(62,3,9,65,29,12);   // back corner posts
  // door
  clr(v,33,3,47,40,20,50);
  T(31,3,50,33,23,51);T(40,3,50,42,23,51);T(31,20,50,42,23,51);
  v.box(33,3,47,40,20,48,(x,y,z)=>{const p=x-33;let c=ch(OAKL,p,0,0,5);c=shadec(c,.78+R(p,y,0,6)*.25);if(y>4&&y<17&&R(x,y,0,7)<.06)c=shadec(c,.6);return c;});
  // door planks seam lines
  for(let x=33;x<40;x++)for(let y=3;y<20;y++)if((x+y)%9===0&&R(x,y,0,12)<.3)v.set(x,y,47,0x4A3524);
  // iron straps & hinges
  for(const sy of [6,15]){for(let x=33;x<39;x++)v.set(x,sy,48,ch(IRON,x,sy,1));v.set(33,sy+1,48,0x2A2A30);v.set(33,sy-1,48,0x2A2A30);v.set(38,sy+1,48,0x2A2A30);v.set(38,sy-1,48,0x2A2A30);}
  v.set(37,11,48,0x4A4A52);v.set(37,10,48,0x2A2A30);v.set(36,11,48,0x2A2A30);
  // step
  v.box(30,0,52,43,3,55,(x,y,z)=>mixc(ch(STONE,x>>2,y,z>>2,2),0x5E5A5C,y===2?0:0));
  v.box(31,0,55,42,2,58,(x,y,z)=>shadec(ch(STONE,x>>2,y,z>>2,3),.85+R(x,y,z)*.2));
  // studs & braces
  T(21,5,50,22,14,51);T(21,26,50,22,27,51);T(50,5,50,52,14,51);T(50,26,50,52,27,51);
  thick(v,10,23,50,13,27,50,2,oak);thick(v,61,23,50,58,27,50,2,oak);
  thick(v,31,23,50,28,27,50,1,oak);thick(v,42,23,50,45,27,50,1,oak);
  // windows front
  const glass=(i)=>[0xFFC66B,0xFFB85A,0xFFD283,0xF2A94E][i]|EM;
  function win(gx,gy,sill){
    clr(v,gx,gy,48,gx+9,gy+9,50);
    v.box(gx,gy,47,gx+9,gy+9,48,(x,y)=>{const i=((x-gx)>4?1:0)+((y-gy)>4?2:0);let c=glass((i+(R(gx,0,0,1)>.5?1:0))%4);
      const e=Math.min(x-gx,gx+8-x,y-gy,gy+8-y);if(e===0)c=0xE59A3F|EM;return c;});
    v.box(gx+4,gy,48,gx+5,gy+9,49,oak);v.box(gx,gy+4,48,gx+9,gy+5,49,oak);
    T(gx-1,gy-1,49,gx+10,gy,51);T(gx-1,gy+9,49,gx+10,gy+11,51);
    T(gx-1,gy,49,gx,gy+9,51);T(gx+9,gy,49,gx+10,gy+9,51);
    if(sill)v.box(gx-2,gy-2,49,gx+11,gy-1,53,(x,y,z)=>ch(OAKL,x,y,z,4));
  }
  win(16,16,true);win(46,16,false);
  // shutters
  function shutter(sx,gy,dy,hang){
    for(let y=gy-1+dy;y<gy+10+dy;y++)for(let x=sx;x<sx+3;x++){
      if(hang&&((y===gy+9+dy&&x===sx+2)||(y===gy-1+dy&&x===sx)))continue;
      let c=mixc(0x8A3B2A,0xA2503A,R(x,y,0,3)*.5);if(x===sx+1)c=shadec(c,.84);
      if(y===gy+1+dy||y===gy+7+dy)c=shadec(c,.68);
      if(R(x,y,0,4)<.08)c=mixc(c,0xC9B89A,.4);
      v.set(x,y,50,c);}
    v.set(sx+(hang?2:0),gy+1+dy,51,0x2A2A30);v.set(sx+(hang?2:0),gy+7+dy,51,0x2A2A30);
  }
  shutter(13,16,0,false);shutter(25,16,0,false);shutter(43,16,0,false);shutter(55,16,-2,true);
  // flower box under window B
  v.box(45,9,51,57,14,55,(x,y,z)=>{let c=ch(OAKL,x,y,z,6);if(y===13)c=0x3D2C1F;if(x%4===0&&y<13)c=shadec(c,.7);return c;});
  const FL=[0xC23A2E,0xE08A2E,0xE59AA8,0xD9515A,0xF0C14A];
  for(let x=46;x<56;x++)for(let z=52;z<54;z++){
    if(R(x,0,z,7)<.8){const hgt=1+Math.floor(R(x,1,z,7)*3);for(let h=0;h<hgt;h++)v.set(x,14+h,z,ch(GRASS,x,h,z,1));
      v.set(x,14+hgt,z,ch(FL,x,0,z,8));if(R(x,2,z,8)<.4)v.set(x,14+hgt-1,z+(R(x,3,z)<.5?-1:1)*0,ch(FL,x,1,z,8));}}
  for(let x=46;x<56;x++){if(R(x,5,0,7)<.5)v.set(x,13,55,ch(GRASS,x,0,0,2));if(R(x,6,0,7)<.2)v.set(x,12,55,ch(GRASS,x,1,0,2));}
  // lantern by door
  v.box(30,22,50,31,23,53,0x2A2A30);v.set(30,22,52,0x2A2A30);
  v.box(29,18,52,31,22,54,(x,y,z)=>0xFFC66B|EM);v.box(29,22,52,31,23,54,0x2A2A30);v.box(29,17,52,31,18,54,0x2A2A30);
  v.set(29,18,52,0x2A2A30);v.set(30,21,53,0xFFE6A8|EM);
  // ---- end walls (x faces) timber
  const endFrame=(xf)=>{
    v.box(xf,3,9,xf+1,5,51,oak);v.box(xf,27,9,xf+1,29,51,oak);
    for(const z of [20,32,44])v.box(xf,5,z,xf+1,27,z+2,oak);
    thick(v,xf,5,12,xf,26,19,2,oak);thick(v,xf,26,34,xf,6,43,2,oak);
    thick(v,xf,6,23,xf,26,31,1,oak);
  };
  endFrame(7);endFrame(64);
  v.box(7,3,48,8,29,51,oak);v.box(64,3,48,65,29,51,oak);
  // ---- back wall (z=9 timber)
  v.box(7,3,9,65,5,10,oak);v.box(7,27,9,65,29,10,oak);
  for(const x of [17,45,57])v.box(x,5,9,x+2,27,10,oak);
  thick(v,10,6,9,16,26,9,2,oak);thick(v,47,26,9,56,6,9,2,oak);thick(v,19,26,9,28,6,9,1,oak);
  // back window
  clr(v,31,15,10,38,22,12);
  v.box(31,15,12,38,22,13,(x,y)=>[0xFFC66B,0xFFB85A,0xF2A94E][(x+y)%3]|EM);
  v.box(34,15,12,35,22,13,oak);v.box(31,18,12,38,19,13,oak);
  v.box(30,14,10,39,15,12,oak);v.box(30,22,10,39,23,12,oak);v.box(30,15,10,31,22,12,oak);v.box(38,15,10,39,22,12,oak);
  v.box(29,14,9,40,15,9,0);
  // ---- THATCH roof
  const ht=z=>51.5-.81*Math.abs(z+.5-ZC);
  const yb=z=>Math.ceil(ht(z)-5);
  for(let z=6;z<54;z++){
    const dz=Math.abs(z+.5-ZC),h=ht(z),side=z<ZC?1:2;
    for(let x=4;x<68;x++){
      let y0=Math.ceil(h-5);
      if(dz>21.5)y0+=Math.floor(R(x,5,side)*3);
      const ex=Math.min(x-4,67-x);
      for(let y=y0;y<=Math.floor(h);y++){
        if(ex<2&&R(x,y,z,4)<.35-ex*.12)continue;
        const dep=h-y,cs=(24-dz)/2.4,course=Math.floor(cs),fr=cs-course;
        let c=ch(STRAW,x,course,side,2);
        c=shadec(c,.9+R(x,course,side,5)*.2);
        if(fr<.3)c=shadec(c,.8);
        c=mixc(c,0x8F7A4A,sm(4,0,Math.floor(dep))*0+ (dep>1.2?.25:0));
        if(dep>2.2)c=shadec(c,.7);
        if(y===y0)c=shadec(c,.6);
        const mn=fbm(x*.09,z*.09,5)+(z<ZC?.08:0);
        if(mn>.6&&dep<2)c=mixc(c,ch([0x56683A,0x667A3A,0x4A5E30],x,y,z),Math.min(.75,(mn-.6)*5));
        if(dz>21)c=mixc(c,0x6A5430,.25*R(x,y,z,6));
        v.set(x,y,z,c);
      }
    }
  }
  // ridge cap
  for(let x=4;x<68;x++){
    const band=(x%7===0);
    for(const [y,za,zb] of [[51,27,34],[52,28,33],[53,29,32]])for(let z=za;z<zb;z++){
      if(R(x,y,z,3)<.07)continue;
      let c=mixc(ch(STRAW,x,y,z,3),0x7A6030,.3);if(band)c=0x5A4528;
      v.set(x,y,z,c);}
  }
  // crossed spars
  for(const x of [3,68]){thick(v,x,48,26,x,59,34,1,(a,b,c)=>ch(OAKL,a,b,c));thick(v,x,48,34,x,59,26,1,(a,b,c)=>ch(OAKL,a,b,c));}
  // ---- gable fill + timber
  const gable=(xp,xface)=>{
    for(let z=10;z<50;z++){const top=yb(z);
      for(let y=29;y<top;y++){
        for(let x=xp;x<xp+2;x++)v.set(x,y,z,plaster(x,y,z));
      }
      // rafter along underside
      for(const y of [top-1,top-2])if(y>=29)v.set(xface,y,z,oak(xface,y,z));
    }
    const tp=yb(ZC);
    v.box(xface,29,29,xface+1,tp,31,oak);
    thick(v,xface,36,30,xface,30,21,1,oak);thick(v,xface,36,30,xface,30,39,1,oak);
    v.box(xface,36,26,xface+1,37,35,oak);
  };
  gable(8,7);gable(62,64);
  // ---- CHIMNEY (+X)
  const cb=(x0,y0,z0,x1,y1,z1,sd)=>v.box(x0,y0,z0,x1,y1,z1,(x,y,z)=>{
    const edge=(z===z0||z===z1-1||x===x1-1)&&(y%4<2);let c=stoneCol(x+z,y,3,5,sd,0x4A4650);
    if(edge)c=mixc(c,0xB0ADA8,.25);
    if(y<4){const m=fbm(x*.2,z*.2,2);if(m>.5)c=mixc(c,0x56702F,.5);}
    return c;});
  cb(65,0,23,72,22,39,9);cb(65,22,24,71,38,38,10);cb(65,38,25,70,58,37,11);
  cb(65,58,24,71,61,38,12);
  // flue hole + soot
  clr(v,66,60,27,70,61,35);v.box(66,59,27,70,60,35,0x1A1614);
  for(let z=24;z<38;z++)for(let x=65;x<71;x++)if(v.get(x,60,z)&&(x<66||x>=70||z<27||z>=35)&&R(x,60,z,3)<.4)v.set(x,60,z,mixc(0x4A4650,0x1E1A1A,.7));
  for(let z=25;z<37;z++)for(let y=55;y<58;y++)if(R(70,y,z,5)<.3)v.set(69,y,z,0x3A3638);
  // grass tufts
  for(let i=0;i<70;i++){
    const x=Math.floor(R(i,0,0,11)*70),z=Math.floor(R(i,1,0,11)*54)+3;
    const inside=x>=5&&x<67&&z>=7&&z<53;if(inside||(x>=65&&z>=22&&z<40))continue;
    for(let k=0;k<3;k++){const xx=x+k-1,zz=z+((k*7)%3)-1,hgt=1+Math.floor(R(xx,zz,0,11)*2);for(let y=0;y<hgt;y++)v.set(xx,y,zz,ch(GRASS,xx,y,zz,3));}}
  const g=makeObject(v,{jit:.075,ox:36,oz:23});
  return g;
};
// generic small thatched gable roof, ridge along X
function thatchRoof(v,x0,x1,zc,half,ridgeY,slope,thick,seed){
  for(let z=Math.floor(zc-half);z<Math.ceil(zc+half);z++){
    const dz=Math.abs(z+.5-zc),h=ridgeY-slope*dz,side=z<zc?1:2;
    for(let x=x0;x<x1;x++){
      let y0=Math.ceil(h-thick);if(dz>half-2.2)y0+=Math.floor(R(x,5,side,seed)*2.2);
      const ex=Math.min(x-x0,x1-1-x);
      for(let y=y0;y<=Math.floor(h);y++){
        if(ex<1&&R(x,y,z,4+seed)<.3)continue;
        const dep=h-y,cs=(half-dz)/2.2,course=Math.floor(cs),fr=cs-course;
        let c=shadec(ch(STRAW,x,course,side,2+seed),.9+R(x,course,side,5)*.2);
        if(fr<.3)c=shadec(c,.8);if(dep>1.5)c=shadec(c,.72);if(y===y0)c=shadec(c,.62);
        const mn=fbm(x*.12,z*.12,5+seed)+(z<zc?.08:0);
        if(mn>.6&&dep<2)c=mixc(c,ch([0x56683A,0x667A3A,0x4A5E30],x,y,z),Math.min(.75,(mn-.6)*5));
        v.set(x,y,z,c);
      }
    }
  }
  for(let x=x0;x<x1;x++)for(const [dy,za,zb] of [[0,-2,3],[1,-1,2]]){const y=Math.floor(ridgeY)+dy;for(let z=Math.floor(zc)+za;z<Math.floor(zc)+zb;z++){if(R(x,y,z,3)<.06)continue;v.set(x,y,z,x%6===0?0x5A4528:mixc(ch(STRAW,x,y,z,3),0x7A6030,.3));}}
}
function stoneRing(v,cx,cz,r0,r1,y0,y1,sd,cap){
  v.cyl(cx,cz,r1,y0,y1,(x,y,z)=>{
    const dx=x+.5-cx,dz=z+.5-cz,d=Math.hypot(dx,dz);if(d<r0)return 0;
    const ang=Math.atan2(dz,dx)*((r0+r1)/2);let c=stoneCol(Math.floor(ang),y,3,6,sd,0x4A4650);
    if(cap&&y===y1-1)c=mixc(c,0xB0ADA8,.25);
    const m=fbm(x*.17,z*.17+y*.1,sd);if(y<3&&m>.52)c=mixc(c,0x56702F,Math.min(.8,(m-.52)*4));
    return c;});
}
function discOnGround(v,cx,cz,r,f){for(let z=Math.floor(cz-r-1);z<=cz+r+1;z++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){const d=Math.hypot(x+.5-cx,z+.5-cz);if(d<=r+(R(x,0,z,41)-.5)*2){const c=f(x,z,d);if(c)v.set(x,0,z,c);}}}
const mud=(x,z)=>mixc(0x5A4630,0x7A6244,fbm(x*.2,z*.2,3));

// ================= WELL =================
MODELS.well=()=>{
  const v=new Vox(38,50,32),cx=19,cz=16;
  discOnGround(v,cx,cz,14.5,(x,z,d)=>d>10?(R(x,0,z,2)<.15?0x8A8478:mud(x,z)):0);
  stoneRing(v,cx,cz,6.5,10.5,0,9,3,true);
  // inner floor and water
  v.cyl(cx,cz,6.6,0,5,(x,y,z)=>shadec(ch(STONE,x,y,z,4),.55));
  v.cyl(cx,cz,6.5,5,6,(x,y,z)=>{const n=vnoise(x*.5,z*.5,3);return mixc(0x2F4F5E,0x4E7C8A,n*.8+(R(x,0,z)<.05?.4:0));});
  // posts, beam
  const post=(x)=>v.box(x,9,15,x+2,43,17,(a,y,z)=>{let c=ch(OAKL,a,y>>1,z,7);if(R(a,y,z,8)<.1)c=shadec(c,.7);return mixc(c,0x56683A,y<14?.3*R(a,y,z,9):0);});
  post(9);post(27);
  v.box(7,38,15,31,40,17,(x,y,z)=>ch(OAKL,x>>1,y,z,10));
  thick(v,11,38,15,11,33,15,1,0x6B4F33);
  // windlass
  for(let x=12;x<26;x++)for(let y=27;y<32;y++)for(let z=14;z<19;z++){const d=Math.hypot(y+.5-29.5,z+.5-16.5);if(d<=2.6)v.set(x,y,z,(x>=14&&x<=22)?(x%2?0xA88F5C:0x8F7648):ch(WOODW,x,y,z,3));}
  // crank
  v.box(28,29,16,32,31,17,0x6B4F33);v.box(31,25,16,33,29,17,0x6B4F33);v.box(31,25,17,33,26,20,0x7A5C3C);
  // rope + bucket
  for(let y=14;y<28;y++)v.set(19,y,16,y%2?0xA88F5C:0x8F7648);
  v.cyl(19.5,16.5,2.7,9,14,(x,y,z)=>{const hoop=(y===10||y===13);return hoop?0x34343A:(Math.abs(x-19)<2&&(y%2)?ch(WOODW,x,y,z,5):ch(OAKL,x,y>>0,z,5));});
  v.cyl(19.5,16.5,1.8,13,14,0x1F2A30);
  thick(v,17,14,16,19,17,16,1,0x34343A);thick(v,22,14,16,20,17,16,1,0x34343A);
  // roof
  thatchRoof(v,4,35,cz,11,48,.9,3,2);
  // rafters under roof visible at gable ends
  for(const x of [8,28]){for(let z=7;z<26;z++){const dz=Math.abs(z+.5-cz);const y=Math.ceil(48-.9*dz-3)-1;if(y>=38)v.set(x,y,z,oak(x,y,z));}}
  v.box(9,41,16,11,44,17,oak);v.box(27,41,16,29,44,17,oak);
  const g=makeObject(v,{jit:.08});
  meta(g,v,{bucket:[19.5,9,16.5],top:[19,50,16]});
  return g;
};

// ================= FIREPIT =================
MODELS.firepit=()=>{
  const v=new Vox(34,28,34),cx=17,cz=17;
  discOnGround(v,cx,cz,12.5,(x,z,d)=>{
    const n=fbm(x*.25,z*.25,6);
    if(d<8.5)return mixc(0x1E1A18,0x77726A,sm(1,8.5,d)*.7+n*.3);
    return mixc(0x2E2620,mud(x,z),sm(8.5,12.5,d)*.8);});
  // stones
  const N=11;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2+(R(i,0,0,5)-.5)*.3,r=9.3+(R(i,1,0,5)-.5)*1.2;
    const sx=cx+Math.cos(a)*r,sz=cz+Math.sin(a)*r,base=ch(STONE,i,0,0,6);
    v.blob(sx,1.6,sz,2.7,2.1,2.4,(x,y,z,d)=>{let c=shadec(base,.85+R(x,y,z,2)*.25);if(y>=2&&d>.4)c=mixc(c,0xB0ADA8,.05);c=shadec(c,.85);
      const inward=Math.hypot(x+.5-cx,z+.5-cz)<r;if(inward)c=mixc(c,0x2A2624,.5*sm(0,3,3-y)+.15);return c;},.35,i*7);}
  // logs
  const charc=(x,y,z)=>{const n=R(x,y,z,1);if(n<.1)return 0xFF7A2A|EM;if(n<.2)return 0x5A2A18;return n<.6?0x1C1816:0x2E2620;};
  thick(v,cx-8,1,cz-1,cx+8,2,cz+2,3,charc);
  thick(v,cx-2,3,cz-8,cx+3,3,cz+8,3,charc);
  thick(v,cx-6,3,cz+6,cx+6,3,cz-6,2,charc);
  for(const [x,y,z] of [[cx-8,2,cz],[cx+9,2,cz+2],[cx,4,cz-8],[cx+1,4,cz+8]])v.set(x,y,z,0xFF7A2A|EM);
  for(let i=0;i<14;i++){const a=R(i,0,0,9)*6.28,r=R(i,1,0,9)*6;const x=Math.floor(cx+Math.cos(a)*r),z=Math.floor(cz+Math.sin(a)*r);if(!v.get(x,1,z))v.set(x,0,z,i%3?0xFF7A2A|EM:0xE0501A|EM);}
  // tripod
  const feet=[.5,.5+2.094,.5+4.19].map(a=>[cx+Math.cos(a)*12.5,cz+Math.sin(a)*12.5]);
  for(const [fx,fz] of feet)thick(v,fx,0,fz,cx-.5,22,cz-.5,1,(x,y,z)=>R(x,y,z,3)<.25?0x8A6A44:0x6B4C30);
  v.box(cx-1,22,cz-1,cx+1,24,cz+1,0x2A2A30);v.box(cx-1,20,cz-1,cx+1,21,cz+1,0x4A4A52);
  for(let y=15;y<21;y++)v.set(cx-1,y,cz-1,y%2?0x4A4A52:0x2A2A30);
  // pot
  v.blob(cx,9.8,cz,4.9,4,4.9,(x,y,z,d)=>{if(y>=13)return 0;let c=0x1E1E22;if(y>=10&&x<cx)c=mixc(c,0x55555F,.3*R(x,y,z)+.1);if(y===12)c=0x2A2A30;return c;},.1);
  v.cyl(cx,cz,4.2,12,13,(x,y,z)=>mixc(0x6B4A2A,0x8A6A3A,vnoise(x*.6,z*.6,2)));
  v.cyl(cx,cz,3,12,13,(x,y,z)=>R(x,0,z)<.15?0x9A7A48:mixc(0x5A3A22,0x7A4A2A,vnoise(x*.7,z*.7,4)));
  thick(v,cx-5,12,cz,cx-1,16,cz,1,0x2A2A30);thick(v,cx+4,12,cz,cx,16,cz,1,0x2A2A30);
  const g=makeObject(v,{jit:.08});
  meta(g,v,{fire:[cx,6,cz],pot:[cx,14,cz]});
  return g;
};

// ================= CART =================
MODELS.cart=()=>{
  const v=new Vox(60,34,34),AX=40,AY=10;
  const wood=(x,y,z,s)=>{let c=ch(WOODW,x,y>>1,z,s||1);if(R(x,y,z,s||2)<.08)c=shadec(c,.72);return c;};
  const wheel=(z0,z1)=>{
    for(let z=z0;z<z1;z++)for(let y=0;y<21;y++)for(let x=AX-11;x<AX+11;x++){
      const dx=x+.5-AX,dy=y+.5-AY,d=Math.hypot(dx,dy);let c=0;
      if(d>9&&d<=10.2)c=ch(IRON,x,y,z,2);
      else if(d>7.4&&d<=9)c=ch(OAKL,x,y,z,3);
      else if(d<=2.8)c=(d<1.2)?0x2A2A30:ch(OAKL,x,y,z,4);
      else if(d<=7.4){const a=Math.atan2(dy,dx),k=(a/(Math.PI/4)+16+.001)%1;const dd=Math.abs(k-.5<0?k+.5:k-.5);const sp=Math.min(k,1-k)*d;if(sp<.9)c=ch(WOODW,x,y,z,5);}
      if(c)v.set(x,y,z,c);}
  };
  wheel(4,6);wheel(27,29);
  v.box(AX-1,AY-1,4,AX+1,AY+1,30,0x4F3A28); // axle
  v.box(AX-1,AY-1,3,AX+1,AY+1,4,0x2A2A30);v.box(AX-1,AY-1,29,AX+1,AY+1,30,0x2A2A30);
  // bed
  v.box(22,11,7,57,13,27,(x,y,z)=>(z%3===0)?shadec(wood(x,y,z),.7):wood(x,y,z));
  v.box(22,11,7,57,12,9,0);v.box(23,11,8,56,12,9,wood);
  for(const z of [8,25])v.box(22,13,z,57,19,z+2,(x,y,z2)=>{let c=wood(x,y,z2,6);if(y===16)c=shadec(c,.55);return c;});
  v.box(55,13,9,57,19,25,(x,y,z)=>y===16?0x4A3A28:wood(x,y,z,7));
  v.box(22,13,9,24,21,25,(x,y,z)=>y===16?0x4A3A28:wood(x,y,z,8));
  for(const [x,z] of [[22,7],[22,25],[55,7],[55,25]])v.box(x,13,z,x+2,22,z+2,(a,y,b)=>ch(OAKL,a,y,b,9));
  // nails
  for(const x of [26,34,46,52])for(const z of [8,26])v.set(x,18,z-1<8?7:28,0x2A2A30);
  // shafts
  for(const z of [10,23]){thick(v,22,12,z,3,2,z,2,(x,y,zz)=>ch(OAKL,x,y,zz,2));v.box(18,13,z,22,15,z+2,0x2A2A30);}
  v.box(4,3,10,6,5,25,(x,y,z)=>ch(OAKL,x,y,z,3));
  // hay
  for(let z=9;z<25;z++)for(let x=24;x<56;x++){
    const e=Math.min(x-24,55-x,z-9,24-z),h=3+Math.floor(4.5*sm(0,5,e)+fbm(x*.2,z*.2,3)*3);
    for(let y=13;y<13+h;y++){let c=ch(STRAW,x,y,z,4);if(R(x,y,z,5)<.2)c=shadec(c,.8);v.set(x,y,z,c);}}
  for(let i=0;i<60;i++){const x=24+Math.floor(R(i,0,0,8)*32),z=9+Math.floor(R(i,1,0,8)*16);let y=19;while(v.get(x,y,z)&&y<30)y++;const L=1+Math.floor(R(i,2,0,8)*3);for(let k=0;k<L;k++)v.set(x+(R(i,3,0,8)<.5?k:0),y+k,z+(R(i,4,0,8)<.5?0:k),ch(STRAW,x,y,z,9));}
  // hay spill over back
  for(let z=11;z<22;z++)for(let y=14;y<17;y++)if(R(57,y,z,3)<.5)v.set(57,y,z,ch(STRAW,57,y,z,1));
  // sack
  v.blob(34,17.5,17,5.5,5.5,4.5,(x,y,z,d)=>{let c=mixc(0xB59A6B,0x8F7A4F,R(x,y,z,2)*.5);if((x+y)%3===0)c=shadec(c,.9);if(y>20)c=mixc(c,0x7A6A48,.3);return c;},.2);
  v.box(33,22,16,36,24,19,0xA58A5B);v.box(33,22,16,36,23,19,0x6B5232);v.set(34,24,17,0xA58A5B);
  // patch
  for(let x=31;x<34;x++)for(let y=15;y<18;y++)v.set(x,y,21,0x6B7A8A);
  const g=makeObject(v,{jit:.08});
  return g;
};


// ================= SMALL PROPS =================
MODELS.haybale=()=>{
  const v=new Vox(16,11,12);
  v.box(1,0,1,15,9,11,(x,y,z)=>{
    let c=ch(STRAW,x>>1,y,z>>1,1);const stripe=(y%3===0)?.82:1;c=shadec(c,stripe*(.92+R(x,y,z,2)*.16));
    if(R(x,y,z,3)<.07)c=mixc(c,0x6A5430,.5);
    if(x===1||x===14){c=mixc(0xB08838,0x8A6A2A,((Math.hypot(y-4,z-5.5)*.8)%2)<1?0:1);}
    if((x===4||x===11)&&(y>=0))c=0x4A3A24;
    if(y===0)c=shadec(c,.75);return c;});
  for(let i=0;i<22;i++){const x=1+Math.floor(R(i,0,0,5)*14),z=1+Math.floor(R(i,1,0,5)*10);if(R(i,2,0,5)<.5)v.set(x,9,z,ch(STRAW,x,9,z,2));else v.set(R(i,3,0,5)<.5?0:15,Math.floor(R(i,4,0,5)*8),z,ch(STRAW,x,0,z,2));}
  v.clear(1,9,5);v.clear(14,9,6);
  return makeObject(v,{jit:.09});
};
MODELS.barrel=()=>{
  const v=new Vox(14,16,14),c0=7,H=13;
  const rad=y=>4.1+1.1*Math.sin(Math.PI*(y+.5)/H);
  for(let y=0;y<H;y++){const r=rad(y);
    v.cyl(c0,c0,r,y,y+1,(x,yy,z)=>{
      const dx=x+.5-c0,dz=z+.5-c0,d=Math.hypot(dx,dz);
      if(yy===H-1)return d>r-1.2?ch(OAKL,x,yy,z,2):(d<1.2?0x3A2A1C:mixc(0x5A4630,0x6E5538,R(x,0,z)));
      if(yy===0)return 0x3A2A1C;
      if(yy===2||yy===5||yy===8||yy===11)return d>r-1.1?ch(IRON,x,yy,z,4):ch(OAKL,x,yy,z,5);
      const st=Math.floor((Math.atan2(dz,dx)+3.14159)*5.2);
      let c=ch(OAKL,st,0,0,6);c=shadec(c,.82+R(st,yy>>2,0,7)*.3);if(R(x,yy,z,8)<.06)c=shadec(c,.7);return c;});}
  // inner lid recess
  v.cyl(c0,c0,3.3,H-1,H,(x,y,z)=>mixc(0x5A4630,0x6E5538,R(x,0,z,2)));
  v.set(5,H-1,7,0x2A2A30);
  return makeObject(v,{jit:.08});
};
MODELS.crate=()=>{
  const v=new Vox(14,14,14),s=1;
  const pl=(x,y,z,k)=>{let c=ch(WOODW,x,y>>1,z,k);if(R(x,y,z,k+5)<.07)c=shadec(c,.7);return c;};
  v.box(1,0,1,13,12,13,0x3A2A1C);
  for(let y=0;y<12;y++)for(let a=1;a<13;a++){
    const board=(y%4===3)?0:1;
    for(const [x,z] of [[a,1],[a,12],[1,a],[12,a]]){if(!board){v.set(x,y,z,0x24180F);continue;}v.set(x,y,z,pl(x,y,z,1));}
  }
  v.box(1,11,1,13,12,13,(x,y,z)=>pl(x,y,z,2)); // lid
  for(const [x,z] of [[1,1],[11,1],[1,11],[11,11]])v.box(x,0,z,x+2,12,z+2,(a,y,b)=>shadec(ch(OAKL,a,y,b,3),.9));
  // cross braces front/back
  for(const z of [0,13])thick(v,2,1,z,11,10,z,1,(x,y)=>shadec(ch(OAKL,x,y,z,4),.85));
  for(const [x,y,z] of [[3,3,0],[10,8,0],[3,8,13],[10,3,13]])v.set(x,y,z,0x2A2A30);
  // lid planks shading
  for(let x=1;x<13;x++)if(x%4===0)for(let z=2;z<12;z++)v.set(x,11,z,0x5E4B34);
  return makeObject(v,{jit:.08});
};
MODELS.woodpile=()=>{
  const v=new Vox(28,15,14);
  const rows=[[2.6,6,5],[7.4,8.5,4],[12,11,3]];
  rows.forEach(([cy,x0,n],ri)=>{
    for(let i=0;i<n;i++){
      const cx=x0+i*5.2,r=2.5+R(i,ri,0,2)*.2,zs=1+Math.floor(R(i,ri,0,3)*3),ze=12-Math.floor(R(i,ri,0,4)*2);
      for(let z=zs;z<ze;z++)for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){
        const d=Math.hypot(x+.5-cx,y+.5-cy);if(d>r)continue;
        let c;
        if(z===ze-1||z===zs){const rr=d/r;
          c=rr>.85?0x4F3A28:(Math.floor(d*1.4)%2?0xB28E58:0xC9A56A);
          if(rr<.3)c=0x8A6A3F;if(R(x,y,z,5)<.05)c=0x6A4F30;if(z===zs)c=shadec(c,.8);
        }else{c=mixc(0x4F3A28,0x5E4632,R(x,y,z,6));if(R(x,y,z,7)<.12)c=0x6E6458;if(y>cy+1&&R(x,0,z,8)<.1)c=0x56702F;}
        v.set(x,y,z,c);}
    }});
  return makeObject(v,{jit:.09});
};
MODELS.stump_axe=()=>{
  const v=new Vox(24,24,22),cx=10,cz=11;
  discOnGround(v,cx,cz,9,(x,z,d)=>d>6.5?(R(x,0,z,3)<.4?mud(x,z):0):0);
  for(let y=0;y<7;y++){const r=6.2+(y<2?(2-y)*.9:0)-(y>5?.3:0);
    v.cyl(cx,cz,r,y,y+1,(x,yy,z)=>{
      if(yy===6){const d=Math.hypot(x+.5-cx,z+.5-cz);let c=(Math.floor(d*.9)%2)?0xB8955E:0xC9A56A;if(d>5)c=0x7A5C38;if(d<1)c=0x8A6A3F;
        if(Math.abs(x-cx)<1.6&&z>cz-4&&z<cz+3&&x>=cx-1)c=0x6A4F30;return c;}
      const a=Math.atan2(z+.5-cz,x+.5-cx);let c=mixc(0x4F3A2A,0x6A5340,R(Math.floor(a*6),yy>>1,0,2));
      if(R(x,yy,z,3)<.1)c=0x3A2A1E;if(yy<2&&R(x,0,z,4)<.35)c=0x56702F;return c;});}
  // axe: head in top, handle slanting up to +x
  const hx=cx-1,hy=6;
  v.box(hx-1,hy,cz-3,hx+1,hy+5,cz+3,(x,y,z)=>y<hy+1?0xA8A8B0:(z===cz-3||z===cz+2?0xC4C4CC:0x6A6A72));
  v.box(hx-1,hy+2,cz-4,hx+1,hy+5,cz+4,(x,y,z)=>mixc(0x5A5A62,0x8A8A92,R(x,y,z)));
  v.box(hx+1,hy+3,cz-1,hx+3,hy+5,cz+1,0x2A2A30);
  thick(v,hx+2,hy+4,cz,hx+8,hy+13,cz,2,(x,y,z)=>ch(OAKL,x,y,z,6));
  v.box(hx+8,hy+13,cz-1,hx+10,hy+15,cz+2,0x5F4A33);
  // chips
  for(const [x,z,y] of [[17,16,0],[18,6,0],[3,17,0],[16,18,1],[5,3,0],[19,12,0]]){v.set(x,y,z,0xC9A56A);v.set(x+1,y,z,0xB28E58);if(R(x,z,0,1)<.6)v.set(x,y,z+1,0x7A5C38);}
  return makeObject(v,{jit:.08});
};
MODELS.bench=()=>{
  const v=new Vox(30,12,10);
  const pl=(k)=>(x,y,z)=>{let c=ch(WOODW,x>>2,y,z,k);if(R(x,y,z,k+3)<.08)c=shadec(c,.7);return c;};
  v.box(1,6,1,29,8,5,pl(1));v.box(1,6,5,29,8,9,pl(2));v.box(1,6,5,29,7,6,0x3A2A1C);
  for(const x of [4,24]){v.box(x,0,1,x+2,6,9,(a,y,b)=>mixc(ch(OAKL,a,y,b,3),0x56683A,y<2?.3:0));}
  v.box(4,4,3,26,5,5,0x4A3A28);
  for(const x of [5,6,23,24])for(const z of [2,7])v.set(x,8,z,0x2A2A30);
  for(let x=10;x<20;x++)if(R(x,0,0,4)<.4)v.set(x,8,4,mixc(0x56702F,0x7A6A44,R(x,1,0)));
  v.clear(14,7,1);v.clear(14,7,2);
  return makeObject(v,{jit:.08});
};
MODELS.signpost=()=>{
  const v=new Vox(44,42,28),cx=22,cz=14;
  v.box(cx-2,0,cz-2,cx+1,38,cz+1,(x,y,z)=>{let c=ch(OAKL,x,y>>1,z,3);if(y<4)c=mixc(c,0x56683A,.3);return c;});
  v.box(cx-3,38,cz-3,cx+2,40,cz+2,(x,y,z)=>ch(OAKL,x,y,z,4));
  discOnGround(v,cx,cz,6,(x,z,d)=>R(x,0,z,2)<.6?mud(x,z):0x56702F);
  const board=(L,y0,h,ang,flip,k)=>{
    const ca=Math.cos(ang),sa=Math.sin(ang);
    for(let u=0;u<L;u++)for(let y=0;y<h;y++)for(let t=0;t<2;t++){
      const uu=flip?-u:u,pt=h-1,tip=(L-u)<=h/2?Math.abs(y-(h-1)/2)<=(L-u):true;if(!tip)continue;
      const x=cx-.5+uu*ca-t*sa*(flip?-1:1)*0,z=cz+.5+uu*sa*(flip?-1:1);
      let c=ch(WOODW,u>>2,y,t,k);if(y===0||y===h-1)c=shadec(c,.78);
      if(t===0&&y>1&&y<h-2&&u>3&&u<L-4&&R(u,y,k,2)<.28&&(u%3!==0||y%2))c=0x3A2A1C;
      v.set(Math.round(x),y0+y,Math.round(z)+t,c);}
  };
  board(19,29,6,.3,false,1);board(17,20,6,-.22,true,2);
  v.set(cx+7,31,cz+4,0x2A2A30);v.set(cx-7,22,cz+4,0x2A2A30);
  return makeObject(v,{jit:.08});
};
MODELS.lamppost=()=>{
  const v=new Vox(16,46,14),cx=8,cz=7;
  v.box(cx-2,0,cz-2,cx+2,3,cz+2,(x,y,z)=>shadec(ch(STONE,x,y,z,2),.9));
  v.box(cx-1,3,cz-1,cx+1,38,cz+1,(x,y,z)=>{let c=ch(OAKL,x,y>>1,z,3);if(y<6)c=mixc(c,0x56683A,.25);return c;});
  v.box(cx+1,34,cz-1,cx+5,36,cz,0x2A2A30);thick(v,cx,30,cz-1,cx+4,34,cz-1,1,0x4A3A28);
  const lx=cx+3;
  v.box(lx,27,cz-2,lx+3,28,cz+1,0x2A2A30);
  v.box(lx,28,cz-2,lx+3,33,cz+1,(x,y,z)=>{const e=(x===lx||x===lx+2)&&(z===cz-2||z===cz);return e?0x2A2A30:0xFFC66B|EM;});
  v.box(lx-1,33,cz-3,lx+4,34,cz+2,0x2A2A30);v.box(lx,34,cz-2,lx+3,35,cz+1,0x2A2A30);v.set(lx+1,35,cz-1,0x2A2A30);
  const g=makeObject(v,{jit:.07});meta(g,v,{light:[lx+1.5,30.5,cz-.5]});return g;
};

// ================= SCARECROW =================
MODELS.scarecrow=()=>{
  const v=new Vox(34,50,20),cx=17,cz=10;
  discOnGround(v,cx,cz,6.5,(x,z,d)=>R(x,0,z,2)<.5?mud(x,z):0x56702F);
  v.box(cx-1,0,cz-1,cx+1,40,cz+1,(x,y,z)=>ch(OAKL,x,y>>1,z,2));
  v.box(3,26,cz-1,31,28,cz+1,(x,y,z)=>ch(OAKL,x>>1,y,z,3));
  const MAD=(x,y,z)=>{let c=mixc(0x7A3326,0x93442F,R(x,y,z,2)*.6);if(R(x,y,z,3)<.1)c=shadec(c,.75);return c;};
  // torso
  v.box(cx-6,13,cz-4,cx+6,27,cz+4,(x,y,z)=>{const hem=y<15;let c=MAD(x,y,z);
    if(y===18&&R(x,0,z,4)<2)c=0x7A5C3C; // rope belt
    if(x>=cx+1&&x<cx+5&&y>=21&&y<25&&z>=cz+3)c=(x===cx+1||x===cx+4||y===21||y===24)?0x3A2A1C:0xC49A42;
    if(x>=cx-5&&x<cx-2&&y>=14&&y<17&&z>=cz+3)c=(x===cx-5||x===cx-3||y===14||y===16)?0x3A2A1C:0x4F5E7A;
    return c;});
  for(let x=cx-6;x<cx+6;x++)for(const z of [cz-4,cz+3])if(R(x,13,z,5)<.45)v.clear(x,13,z);
  v.set(cx,18,cz+4,0x5A4430);v.set(cx+1,17,cz+4,0x5A4430);v.set(cx-1,17,cz+4,0x5A4430);
  // sleeves
  for(const sd of [-1,1])for(let i=0;i<13;i++){const x=cx+sd*(5+i),droop=Math.floor(i*.28);
    v.box(x,23-droop,cz-3,x+1,29-droop+(i<3?0:0)-(i>8?1:0),cz+3,(a,y,z)=>{let c=MAD(a,y,z);if(i>10&&y===23-droop)c=0x6B2E22;if(sd>0&&i>5&&i<9&&y>25-droop&&y<28-droop&&z>cz)c=0x4F5E7A;return c;});}
  // straw
  const tuft=(x,y,z,n,dx,dy,dz)=>{for(let i=0;i<n;i++){const L=3+Math.floor(R(x,y,i,6)*4);v.line(x,y,z,x+dx*L+Math.round((R(i,x,0,7)-.5)*3),y+dy*L,z+dz*L+Math.round((R(i,y,0,7)-.5)*3),(k)=>ch(STRAW,x,k,i,8));}};
  tuft(2,22,cz,5,-1,-.3,0);tuft(2,22,cz+2,3,-1,-.5,0);tuft(31,20,cz,5,1,-.3,0);tuft(31,20,cz-2,3,1,-.5,0);
  for(let x=cx-5;x<cx+5;x+=2)tuft(x,13,cz+(x%4?-2:2),1,0,-1,0);
  tuft(cx,28,cz,4,0,1,0);
  // head
  v.blob(cx,34,cz,5.3,5.5,5.2,(x,y,z,d)=>{let c=mixc(0xB59A6B,0x8F7A4F,R(x,y,z,2)*.5);if((x+y)%2)c=shadec(c,.92);if(R(x,y,z,3)<.04)c=0x6A5A3A;return c;},.15);
  const surf=(x,y)=>{for(let z=cz+8;z>cz;z--)if(v.get(x,y,z))return z;return cz+5;};
  const S=0x2A2018;
  for(const ex of [cx-3,cx+2]){for(const [dx,dy] of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])v.set(ex+dx,35+dy,surf(ex+dx,35+dy),S);}
  for(let i=0;i<7;i++){const x=cx-3+i,y=30+((i%2)?0:1);v.set(x,y,surf(x,y),S);}
  for(let y=30;y<33;y++)v.set(cx-4,y,surf(cx-4,y),S);
  v.box(cx-1,32,surf(cx,33),cx+1,34,surf(cx,33)+1,0xC9AE7C);
  for(let y=29;y<39;y+=2)v.set(cx+5,y,cz,0x2A2018);
  // hat (tilted)
  for(let z=cz-9;z<=cz+9;z++)for(let x=cx-9;x<=cx+9;x++){
    const dx=x+.5-cx,dz=z+.5-cz,d=Math.hypot(dx,dz*1.0);const y0=38+Math.round(dx*.12-dz*.05);
    if(d<=8.3){if(d>7.3&&R(x,0,z,2)<.3)continue;if(R(x,1,z,4)<.02)continue;let c=mixc(0x5A4630,0x7A6040,R(x,0,z,2)*.7);if(d>7)c=shadec(c,.85);v.set(x,y0,z,c);v.set(x,y0+1,z,shadec(c,.9));}
    if(d<=4.3){const top=44-Math.round((4.3-d)*0)+Math.round(dx*.12-dz*.05)-(d<2.2&&dx<0?1:0);for(let y=y0+2;y<=top;y++){let c=mixc(0x5A4630,0x7A6040,R(x,y,z,3));if(y===y0+2)c=0x8A3B2A;if(d>4&&y<top)c=shadec(c,.85);if(y===top)c=shadec(c,1.05);if(d<3.4&&y===top&&dx<-.5)continue;v.set(x,y,z,c);}}
  }
  tuft(cx-5,38,cz+1,3,-1,.2,0);
  for(let x=cx-2;x<cx+3;x++)v.set(x,40,cz+4,0x4F5E7A);
  return makeObject(v,{jit:.08});
};

// ================= BROKEN BRIDGE =================
MODELS.bridge_broken=()=>{
  const G=8,v=new Vox(46,22,20),Z0=3,Z1=17;
  const wood=(x,y,z,s)=>{let c=ch([0x7C6A50,0x6E5E46,0x86745A,0x5E4F3A],x>>1,y,z>>1,s);const w=fbm(x*.2,z*.2,s);if(w>.62)c=mixc(c,0x56683A,.55);if(R(x,y,z,s+3)<.07)c=shadec(c,.7);return c;};
  // stringers
  const strs=[[3,4],[9,10],[15,16]];
  const brk=[[19,24,2],[21,25,4],[17,28,3]]; // left end x, right start x, droop strength
  strs.forEach((zz,i)=>{
    const [lx,rx,dr]=brk[i];
    for(let x=2;x<44;x++){let skip=false,off=0;
      if(x>lx&&x<rx)skip=true;
      if(x>lx-7&&x<=lx)off=-Math.floor(Math.pow(x-(lx-7),2)*dr*.05);
      if(x>=rx&&x<rx+7)off=-Math.floor(Math.pow(rx+7-x,2)*dr*.05);
      if(skip)continue;
      for(let z=zz[0];z<zz[0]+2;z++)for(let y=0;y<2;y++){
        if(x===lx&&R(i,y,z,2)<.5)continue;if(x===rx&&R(i,y,z,3)<.5)continue;
        v.set(x,G-1+y+off,z,shadec(wood(x,y,z,i),.7));}
    }
  });
  // hanging stringer end fragment dangling from left side
  thick(v,16,G,16,17,G-8,16,2,(x,y,z)=>shadec(wood(x,y,z,9),.7));
  // planks: x blocks of 3, gap 1
  for(let p=0;p<10;p++){const x0=2+p*4,gapSide=(p>=4&&p<=6);
    for(let x=x0;x<x0+3;x++)for(let z=Z0;z<Z1;z++){
      let ok=true,dy=0;
      const mid=x0>=18&&x0<=26;
      if(p===5)ok=false;
      if(p===4&&z>8+Math.floor(R(x,0,0,1)*3))ok=false;
      if(p===6&&z<9-Math.floor(R(x,1,0,1)*3))ok=false;
      if(p===3){ if(z>5){dy=-Math.floor((z-5)*.7);} }
      if(p===7&&x0>=26&&R(x,0,z,7)<.01)ok=false;
      if(!ok)continue;
      let c=wood(x,0,z,5);if(z===Z0||z===Z1-1)c=shadec(c,.8);
      if(p===4&&z>6)c=mixc(c,0xA89878,.3*R(x,z,0,2));
      v.set(x,G+1+dy,z,shadec(c,.85));v.set(x,G+2+dy,z,c);
    }
    if(!gapSide||p===3){for(const z of [Z0+1,Z1-2])if(R(p,z,0,4)<.9)v.set(x0+1,G+3,z,0x2A2A30);}
  }
  for(let p=0;p<10;p++)for(let x=2+p*4;x<2+p*4+3;x++)if(p!==5)for(let z=Z0;z<Z1;z++)if(v.get(x,G+2,z)&&!v.get(x,G+3,z)&&R(x,z,0,5)<.015)v.set(x,G+3,z,0x56683A);
  // posts & rails
  const post=(x,zs,h,tilt)=>{for(let y=3;y<h;y++){const xo=Math.round(tilt*(y-3)/6);v.box(x+xo,G+y,zs,x+xo+2,G+y+1,zs+2,(a,yy,z)=>ch(OAKL,a,yy>>1,z,2));}};
  const xs=[3,13,31,41];
  for(const zs of [Z0-1,Z1-1]){for(const x of xs)post(x,zs,11,0);post(21,zs,10,zs<8?-2:3);post(25,zs,6,0);}
  for(const zs of [Z0,Z1-1]){
    const rail=(x0,x1,y)=>{for(let x=x0;x<x1;x++)v.set(x,G+y,zs,wood(x,y,zs,6)),v.set(x,G+y+1,zs,wood(x,y+1,zs,6));};
    rail(3,22,8);rail(3,14,5);rail(31,43,8);rail(31,43,5);rail(26,31,8);
    if(zs===Z0){rail(13,20,5);} 
    // hanging broken rail
    thick(v,21,G+8,zs,20,G+2,zs+(zs<8?1:-1),1,(a,b,c)=>wood(a,b,c,7));
  }
  // end bank stones
  for(const x0 of [0,43]){v.box(x0,G-2,Z0-1,x0+3,G+2,Z1+1,(x,y,z)=>shadec(ch(STONE,x,y,z,3),.85));}
  return makeObject(v,{jit:.08,oy:G});
};

// ================= SKEP (beehive) =================
MODELS.skep=()=>{
  const v=new Vox(16,18,16),cx=8,cz=8;
  v.cyl(cx,cz,6,0,2,(x,y,z)=>ch(OAKL,x,y,z,2));v.cyl(cx,cz,3,0,2,0);v.cyl(cx,cz,6,0,2,(x,y,z)=>Math.hypot(x+.5-cx,z+.5-cz)<5?ch(OAKL,x,y,z,2):0);
  v.cyl(cx,cz,6,0,2,(x,y,z)=>ch(OAKL,x,y,z,2));
  for(let y=2;y<15;y++){const r=Math.max(1,5.6*Math.sqrt(Math.max(0,1-Math.pow((y-2)/13.5,1.6))));
    v.cyl(cx,cz,r,y,y+1,(x,yy,z)=>{const band=(yy%3===0);let c=ch(STRAW,x,yy,z,3);return band?shadec(c,.78):c;});}
  v.set(cx,15,cz,0xB98E3C);v.box(cx-1,3,cz+3,cx+1,5,cz+7,0x1E1610);
  return makeObject(v,{jit:.08});
};

VOXP.h={R,ch,OAK,OAKL,WOODW,STONE,STRAW,IRON,GRASS,oak,clr,stoneCol,thick,thatchRoof,stoneRing,discOnGround,mud};
})();
