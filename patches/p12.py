# bigger valley (landmarks x WK), roomier home (x CK), higher camera, harder bridge and mill
P='/home/user/demo/index.html'
s=open('/home/user/demo/index_v14.html').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
rep("const riverX=z=>6+2.6*Math.sin(-z*.16+.6)+1.2*Math.sin(-z*.37);",
    "const WK=1.6,CK=1.2;\nconst riverX=z=>WK*(6+2.6*Math.sin(-z/WK*.16+.6)+1.2*Math.sin(-z/WK*.37));")
rep("const PB={x0:-21,x1:25.5,z0:-23.5,z1:13};","const PB={x0:-21*WK,x1:25.5*WK,z0:-23.5*WK,z1:13*WK};")
rep("PX0=-10,PZ0=0,","PX0=-12,PZ0=0,")
rep("const HOUSE={x:-3.2,z:-11.5};const DOOR={x:-3.3,z:-8.4};const FIRE={x:-.6,z:-5.4};const BIN={x:.9,z:-7.4};",
    "const HOUSE={x:-3.2*CK,z:-11.5*CK};const DOOR={x:HOUSE.x-.1,z:HOUSE.z+3.1};const FIRE={x:-.6*CK,z:-5.4*CK};const BIN={x:.9*CK,z:-7.4*CK};")
rep("const inClear=(x,z)=>((x+3)/9.5)**2+((z+4)/10)**2<1;","const inClear=(x,z)=>((x+3*CK)/(9.5*CK))**2+((z+4*CK)/(10*CK))**2<1;")
# terrain and water cover the larger world
rep("new THREE.PlaneGeometry(130,150,170,190);g.rotateX(-Math.PI/2);g.translate(0,0,-25);","new THREE.PlaneGeometry(130*WK,150*WK,230,260);g.rotateX(-Math.PI/2);g.translate(0,0,-25*WK);")
rep("water.position.set(0,-.55,-25);","water.position.set(0,-.55,-25*WK);water.scale.set(WK,WK,1);")
rep("let z=-95;while(z<50){","let z=-95*WK;while(z<50*WK){")
rep("for(let i=0;i<320;i++){const z=R(-95,50);","for(let i=0;i<520;i++){const z=R(-95*WK,50*WK);")
rep("const QUARRY={x0:16.8,z1:-14.2};const MILL={x:riverX(-19.5)-RW-2.3,z:-19.5};","const QUARRY={x0:16.8*WK,z1:-14.2*WK};const MILL={x:riverX(-19.5*WK)-RW-2.3,z:-19.5*WK};")
# old tales spread with the valley; extra clearings keep the evening shadow in view
rep("const POI={stone:{x:-13,z:-18.5},dig:{x:-6.5,z:-17.5},shrine:{x:-14.5,z:9.5},door:{x:-9.6,z:-22.6}};",
    "const POI={stone:{x:-13*WK,z:-18.5*WK},dig:{x:-6.5*WK,z:-17.5*WK},shrine:{x:-14.5*WK,z:9.5*WK},door:{x:-9.6*WK,z:-22.6*WK}};")
i=s.find("const POIT=[");j=s.find("];",i)+2
s=s[:i]+"const POIT=[[POI.stone.x,POI.stone.z,4.6],[POI.dig.x,POI.dig.z,2.8],[POI.shrine.x,POI.shrine.z,4.2],[POI.door.x,POI.door.z,4],[POI.door.x,POI.door.z+4,2.2],[POI.shrine.x,POI.shrine.z+3.5,2.6],[POI.stone.x,POI.stone.z+4,2.6]];for(let k=1;k<6;k++){const t=k/6;POIT.push([POI.stone.x+(POI.dig.x-POI.stone.x)*t,POI.stone.z+(POI.dig.z-POI.stone.z)*t,2.6],[POI.stone.x+(POI.dig.x-POI.stone.x)*t,POI.stone.z+(POI.dig.z-POI.stone.z)*t+3.2,2.4],[POI.stone.x+(POI.dig.x-POI.stone.x)*t,POI.stone.z+(POI.dig.z-POI.stone.z)*t+6,1.6])}"+s[j:]
rep("const inQuarry=(x,z)=>x>QUARRY.x0-.8&&z<QUARRY.z1+.8&&x<27&&z>-26;","const inQuarry=(x,z)=>x>QUARRY.x0-.8&&z<QUARRY.z1+.8&&x<27*WK&&z>-26*WK;")
rep("const PEN={x:-15.5,z:-4};","const PEN={x:-15.5*WK,z:-4*WK};")
rep("(x>-1.2&&x<3.4&&z>-18&&z<-8)","(x>-1.2*WK&&x<3.4*WK&&z>-18*WK&&z<HOUSE.z+3)")
rep("(x>-12.5&&x<.5&&z>-2&&z<7.5)","(x>PX0-2.5&&x<PX0+COLS+2.5&&z>PZ0-2&&z<PZ0+ROWS+2.5)")
rep("(Math.abs(z+1)<1.7&&x>0&&x<15)","(Math.abs(z+1)<1.7&&x>0&&x<15*WK)")
# forest, mountain rocks, grass, plants
rep("while(n<760&&t<60000){t++;const x=R(-48,48),z=R(-80,26);","while(n<1500&&t<120000){t++;const x=R(-48*WK,48*WK),z=R(-80*WK,26*WK);")
rep("k<170&&t<9000;t++){const x=R(-46,48),z=R(-70,30);","k<300&&t<16000;t++){const x=R(-46*WK,48*WK),z=R(-70*WK,30*WK);")
rep("for(let k=0;k<1500;){const x=R(-28,28),z=R(-34,16);","for(let k=0;k<3400;){const x=R(-28*WK,28*WK),z=R(-34*WK,16*WK);")
rep("for(let k=0;k<260;){const x=R(-34,34),z=R(-40,18);","for(let k=0;k<560;){const x=R(-34*WK,34*WK),z=R(-40*WK,18*WK);")
# hand-placed trees spread out, then kept off paths, clearings and landmarks
rep(".filter(a=>(a[0]-MILL.x)**2+(a[1]-MILL.z)**2>30&&!nearPOI(a[0],a[1],.6)).forEach(a=>makeTree(...a));",
    ".map(a=>[a[0]*WK,a[1]*WK,a[2]]).filter(a=>!blockedTree(a[0],a[1])).forEach(a=>makeTree(...a));")
# animals keep their spots inside the bigger paddock
rep("for(const[x,z,n,h,name]of[[-15,-7.5,'Cow',1.5,'Moss'],","for(const[x0,z0,n,h,name]of[[-15,-7.5,'Cow',1.5,'Moss'],")
rep(" const g=beast(n,h);Object.assign(g.userData,{tx:x,tz:z,"," const x=x0+15.5+PEN.x,z=z0+4+PEN.z;const g=beast(n,h);Object.assign(g.userData,{tx:x,tz:z,")
rep("player.position.set(-1.6,hgt(-1.6,-2.8),-2.8);","player.position.set(-1.6*CK,hgt(-1.6*CK,-2.8*CK),-2.8*CK);")
rep("BOARD={x:3.5,z:-6.0};","BOARD={x:3.5*CK,z:-6.0*CK};")
# rocks, quarry, brambles, ruins
rep("for(let i=0,tr=0;i<14&&tr<500;tr++){const p=placeFree(-20,4,-22.5,12,.95,80);","for(let i=0,tr=0;i<26&&tr<900;tr++){const p=placeFree(-20*WK,4*WK,-22.5*WK,12*WK,.95,80);")
rep("const p=placeFree(QUARRY.x0+1,25,-23.2,QUARRY.z1-.8,1.1);if(p)makeRock(p.x,p.z","const p=placeFree(QUARRY.x0+1,25*WK,-23.2*WK,QUARRY.z1-.8,1.1);if(p)makeRock(p.x,p.z")
rep("for(let z=-27;z<=QUARRY.z1;z+=1.05)","for(let z=-27*WK;z<=QUARRY.z1;z+=1.05)")
rep("for(let x=QUARRY.x0+1.05;x<=29.5;x+=1.05)","for(let x=QUARRY.x0+1.05;x<=29.5*WK;x+=1.05)")
rep("for(let tr=0;tr<200&&n<6;tr++){const x=R(14,22),z=R(-14,4);","for(let tr=0;tr<300&&n<9;tr++){const x=R(14*WK,22*WK),z=R(-14*WK,4*WK);")
# forage spots, tall grass, wildlife
rep("const x=R(-19,eastOk?23:15),z=R(-21,11);","const x=R(-19*WK,eastOk?23*WK:15*WK),z=R(-21*WK,11*WK);")
rep("const nf=6+(S.skill.forage.lv>=3?2:0),nd=2+(S.skill.forage.lv>=4?1:0);","const nf=10+(S.skill.forage.lv>=3?3:0),nd=3+(S.skill.forage.lv>=4?1:0);")
rep("for(let k=0,tr=0;k<52&&tr<3000;tr++){const p=placeFree(-19,24,-22,11,1.4,1);","for(let k=0,tr=0;k<90&&tr<6000;tr++){const p=placeFree(-19*WK,24*WK,-22*WK,11*WK,1.4,1);")
rep("for(let i=0;i<10;i++){const p=placeFree(-19,24,-22,11,.9);","for(let i=0;i<18;i++){const p=placeFree(-19*WK,24*WK,-22*WK,11*WK,.9);")
rep("for(let i=0;i<11;i++){const p=placeFree(-19,24,-22,11,.6);","for(let i=0;i<18;i++){const p=placeFree(-19*WK,24*WK,-22*WK,11*WK,.6);")
rep("for(let i=0;i<16;i++){const p=placeFree(-18,23,-21,10,.3);","for(let i=0;i<26;i++){const p=placeFree(-18*WK,23*WK,-21*WK,10*WK,.3);")
rep("const p=placeFree(-19,24,-22,11,.6,30);","const p=placeFree(-19*WK,24*WK,-22*WK,11*WK,.6,30);")
rep("for(let i=0;i<44;i++){let p=null;for(let t=0;t<40&&!p;t++){const x=R(-18,23),z=R(-21,11);","for(let i=0;i<80;i++){let p=null;for(let t=0;t<40&&!p;t++){const x=R(-18*WK,23*WK),z=R(-21*WK,11*WK);")
rep("LIFE.ducks.push({g,z:R(-16,6),","LIFE.ducks.push({g,z:R(-16*WK,6*WK),")
rep("const z=Math.max(-20,Math.min(10,pl.z+R(-7,7)))","const z=Math.max(-20*WK,Math.min(10*WK,pl.z+R(-7,7)))")
# villagers near the cottage keep to the roomier yard
rep("home:{x:2.8,z:-3.0}","home:{x:2.8*CK,z:-3.0*CK}")
rep("home:{x:1.3,z:1.4}","home:{x:1.3*CK,z:1.4*CK}")
# camera: a little lower and further back, so it looks more toward the horizon
rep("const camOff=new THREE.Vector3(0,14.5*.85*.85,19.5*.85*.85)","const camOff=new THREE.Vector3(0,9.3,15.4)")
rep("const camera=new THREE.PerspectiveCamera(40,1,.5,200);","const camera=new THREE.PerspectiveCamera(40,1,.5,260);")
# harder bridge and mill
rep("const BCOST={logs:15,coins:100};","const BCOST={logs:30,stone:12,coins:250};")
rep("if(!S.bridge&&d2(BRIDGE)<3.2)R_(S.logs>=BCOST.logs&&S.coins>=BCOST.coins?{kind:'bridge',label:`Repair the bridge (${BCOST.logs} logs, ${BCOST.coins} pennies)`,tool:4,cost:10}:{label:`Broken bridge. Fix it with ${BCOST.logs} logs and ${BCOST.coins} pennies (you carry ${S.logs} logs)`,none:true});",
    "if(!S.bridge&&d2(BRIDGE)<3.2)R_(S.logs>=BCOST.logs&&S.stone>=BCOST.stone&&S.coins>=BCOST.coins?{kind:'bridge',label:`Repair the bridge (${BCOST.logs} logs, ${BCOST.stone} stone, ${BCOST.coins} pennies)`,tool:4,cost:10}:{label:`Broken bridge. Fix it with ${BCOST.logs} logs, ${BCOST.stone} stone and ${BCOST.coins} pennies (you carry ${S.logs} logs and ${S.stone} stone)`,none:true});")
rep("c:{logs:12,stone:8}},2:{verb:'Fit the mill gears',what:'The gears',c:{copper:5,stone:4}},3:{verb:'Thatch the mill roof',what:'The roof',c:{logs:10,coins:150}}};",
    "c:{logs:30,stone:20}},2:{verb:'Fit the mill gears',what:'The gears',c:{copper:12,stone:10,coins:150}},3:{verb:'Thatch the mill roof',what:'The roof',c:{logs:25,coins:400}}};")
rep("coins:['coin','coins']};","coins:['penny','pennies']};")
open(P,'w').write(s);print('p12 ok')
s=open(P).read()
rep("const GLINT={x:riverX(9.5)-1.0,z:9.5};","const GLINT={x:riverX(9.5*WK)-1.0,z:9.5*WK};")
open(P,'w').write(s);print('p12b ok')
s=open(P).read()
rep("Math.hypot(p.x-HOUSE.x,p.z-HOUSE.z)<9||Math.hypot(p.x-PX0","inClear(p.x,p.z)||Math.hypot(p.x-HOUSE.x,p.z-HOUSE.z)<9||Math.hypot(p.x-PX0")
rep("function blockedTree(x,z){return nearPOI(x,z,.6)||","function blockedTree(x,z){return nearPOI(x,z,.6)||(Math.abs(x-MILL.x+.5)<4.5&&z>MILL.z&&z<MILL.z+9)||")
open(P,'w').write(s);print('p12c ok')
s=open(P).read()
rep("if(x<-26||x>30||z<-28||z>16||mtnH(x,z)>.7)return true;","if(x<PB.x0-5*WK||x>PB.x1+4.5*WK||z<PB.z0-4.5*WK||z>PB.z1+3*WK||mtnH(x,z)>.7)return true;")
rep("if(d.z>8||d.z<-18)d.dir*=-1;","if(d.z>8*WK||d.z<-18*WK)d.dir*=-1;")
open(P,'w').write(s);print('p12d ok')
s=open(P).read()
rep("if(T.kind==='bridge'){S.logs-=BCOST.logs;S.coins-=BCOST.coins;","if(T.kind==='bridge'){S.logs-=BCOST.logs;S.stone-=BCOST.stone;S.coins-=BCOST.coins;")
open(P,'w').write(s);print('p12e ok')
s=open(P).read()
rep("12 logs and 8 stone","30 logs and 20 stone",3)
rep("They need 5 copper ore and 4 stone.","They need 12 copper ore, 10 stone and 150 pennies for the smith.")
rep("10 logs and 150 pennies for the thatcher","25 logs and 400 pennies for the thatcher")
open(P,'w').write(s);print('p12f ok')
