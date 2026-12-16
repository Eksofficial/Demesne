// ---------- forest (instanced, background) and choppable trees ----------
const solids=[]; // collision circles {x,z,r,alive}
function blockedTree(x,z){return inClear(x,z)||Math.abs(x-riverX(z))<RW+.9||(x>-12.5&&x<.5&&z>-2&&z<7.5)}
const taken=[];const free=(x,z,r)=>taken.every(t=>(x-t[0])**2+(z-t[1])**2>(r+t[2])**2);
const FOREST={};const fput=(n,a)=>(FOREST[n]=FOREST[n]||[]).push(a);
{let n=0,t=0;while(n<760&&t<60000){t++;const x=R(-48,48),z=R(-80,26);if(blockedTree(x,z)||!free(x,z,.9))continue;
 const nm=pick(TREES[rnd()<.4?'pine':'round']);fput(nm,[x,hgt(x,z)-.08,z,treeH(nm)/hOf(nm),R(0,6.28)]);
 taken.push([x,z,.9]);solids.push({x,z,r:.7});n++}}
for(const nm in FOREST)instModel(nm,FOREST[nm],{pal:LEAFPAL});
// grass, small plants, flowers and bushes
{const GR={},put=(n,a)=>(GR[n]=GR[n]||[]).push(a);const GRASS=['#A7AE5C','#B3B062','#9CA65A','#BDB067','#8F9C52'];
 for(let k=0;k<1500;){const x=R(-28,28),z=R(-34,16);if(Math.abs(x-riverX(z))<RW+.6)continue;if(x>PX0-.2&&x<PX0+COLS+.2&&z>PZ0-.2&&z<PZ0+ROWS+.2)continue;if(((x-FIRE.x)/2.2)**2+((z-FIRE.z)/2)**2<1)continue;
  const y=hgt(x,z),nm=pick(['Grass','Grass_2','Grass_Short','Grass']);put(nm,[x,y-.03,z,R(.32,.55)*(nm==='Grass_Short'?1.6:1),R(0,6.28)]);
  if(rnd()<.12)put('Flowers',[x+.2,y-.02,z+.1,R(.4,.6),R(0,6.28)]);k++}
 for(let k=0;k<260;){const x=R(-34,34),z=R(-40,18);if(Math.abs(x-riverX(z))<RW+.8||inClear(x,z))continue;if(x>PX0-.5&&x<PX0+COLS+.5&&z>PZ0-.5&&z<PZ0+ROWS+.5)continue;
  const y=hgt(x,z),r=rnd();if(r<.45)put(pick(['Plant_1','Plant_3']),[x,y-.03,z,R(.6,.95),R(0,6.28)]);else put(pick(['Bush_1','Bush_2']),[x,y-.08,z,R(.55,.85),R(0,6.28)]);k++}
 for(const nm in GR)instModel(nm,GR[nm],{pal:{Green:/Grass/.test(nm)?GRASS:['#6E8A3E','#7C9444','#8A9A4A','#5F7E3A']},shadow:!/Grass|Flowers/.test(nm),jit:.12})}

