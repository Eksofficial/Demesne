// ---------- core loop: items, crops, skills, forage, dig spots, journal, dailies, bridge, juice ----------
const ITEMS={pumpkins:{n:['pumpkin','pumpkins'],p:40,c:'#E07B2A'},carrots:{n:['carrot','carrots'],p:28,c:'#EE8A2C'},turnips:{n:['turnip','turnips'],p:18,c:'#D9C6E6'},
 goldens:{n:['golden pumpkin','golden pumpkins'],p:400,c:'#F6D24A'},logs:{n:['log','logs'],p:6,c:'#A8784C'},
 mushrooms:{n:['mushroom','mushrooms'],p:14,c:'#C8443A'},berries:{n:['blackberry punnet','blackberry punnets'],p:10,c:'#6A2E66'},nuts:{n:['hazelnut','hazelnuts'],p:11,c:'#A87442'}};
const PRICE=k=>Math.round(ITEMS[k].p*(S.skill&&S.skill.farm.lv>=5&&['pumpkins','carrots','turnips','goldens'].includes(k)?1.25:1));
const CROPS={turnip:{grow:1,item:'turnips',xp:4,name:'Turnip',col:'#D9C6E6'},carrot:{grow:2,item:'carrots',xp:6,name:'Carrot',col:'#EE8A2C'},
 pumpkin:{grow:3,item:'pumpkins',xp:10,name:'Pumpkin',col:'#E07B2A'},golden:{grow:4,item:'goldens',xp:40,name:'Golden pumpkin',col:'#F6D24A'}};
const SEEDSHOP=[['turnip',4,20,1],['carrot',4,32,2],['pumpkin',4,40,1]];
const FINDS={button:{n:'Brass button',r:0,p:25},pipe:{n:'Clay pipe',r:0,p:30},marble:{n:'Glass marble',r:0,p:30},arrow:{n:'Flint arrowhead',r:1,p:60},
 shoe:{n:'Lucky horseshoe',r:1,p:55},penny:{n:'Old silver penny',r:1,p:80},fossil:{n:'Ammonite fossil',r:2,p:140},brooch:{n:'Garnet brooch',r:2,p:180},
 seed:{n:'Golden seed',r:2,p:0},heart:{n:'Heartwood',r:1,p:90,wood:1}};
const RAR=['Common','Uncommon','Rare'],RARC=['#E2C7A3','#8FD18A','#F3B85A'];
Object.assign(S,{turnips:0,carrots:0,goldens:0,mushrooms:0,berries:0,nuts:0,finds:{},seeds:{turnip:6,carrot:0,pumpkin:4,golden:0},seedSel:'turnip',can:1,
 skill:{farm:{lv:1,xp:0},wood:{lv:1,xp:0},forage:{lv:1,xp:0}},seen:{},jNew:false,miles:0,bridge:false,daily:[],dailyDone:0,dlg:null});
const SK={farm:{n:'Farming',c:'#9CC25A',perk:['','Carrot seeds in the shop','A chance of double harvests','The copper can waters three crops at once','Crops sell for a quarter more']},
 wood:{n:'Woodcutting',c:'#D29A3A',perk:['','One extra log from every tree','Chopping tires you less','A chance of heartwood in fallen trees','Trees fall one chop sooner']},
 forage:{n:'Foraging',c:'#C77BD0',perk:['','Blackberries give more energy','More forage every morning','An extra dig spot every morning','Rare finds turn up twice as often']}};
const NEED=[0,25,60,110,180,270];
// journal entries
const JOUR=[['Crops',['turnips','carrots','pumpkins','goldens']],['Forage',['mushrooms','berries','nuts']],['Wood',['logs','heart']],['Finds',['button','pipe','marble','arrow','shoe','penny','fossil','brooch','seed']]];
const JTOTAL=JOUR.reduce((a,j)=>a+j[1].length,0);
const MILES=[[4,'60 coins',()=>{S.coins+=60}],[8,'The copper watering can',()=>{S.can=2}],[12,'200 coins',()=>{S.coins+=200}],[JTOTAL,'The title Keeper of Hollins End and 500 coins',()=>{S.coins+=500}]];
const jName=k=>ITEMS[k]?ITEMS[k].n[0][0].toUpperCase()+ITEMS[k].n[0].slice(1):FINDS[k].n;
// ---- little svg icons for the hud, bag and journal ----
function icon(k,sz=18){const s=`<svg width="${sz}" height="${sz}" viewBox="0 0 20 20" aria-hidden="true">`;let b='';
 const col=ITEMS[k]?ITEMS[k].c:'#ccc';
 if(['pumpkins','goldens'].includes(k))b=`<ellipse cx="10" cy="12" rx="8" ry="6" fill="${col}"/><path d="M10 6v-3" stroke="#6E5236" stroke-width="2"/><path d="M6 8q4 5 0 9M14 8q-4 5 0 9" stroke="#0002" fill="none"/>`;
 else if(k==='carrots')b=`<path d="M6 6 L15 9 L5 18z" fill="${col}"/><path d="M6 6l-3-4M6 6l-1-4M6 6l2-4" stroke="#6EA03E" stroke-width="2"/>`;
 else if(k==='turnips')b=`<circle cx="10" cy="12" r="6" fill="#EDE4F2"/><path d="M4 11a6 6 0 0 1 12 0z" fill="#9A5AA8"/><path d="M10 6l-3-4M10 6l3-4" stroke="#6EA03E" stroke-width="2"/>`;
 else if(k==='logs'||k==='heart')b=`<rect x="2" y="6" width="16" height="9" rx="4" fill="${k==='heart'?'#7A3A26':'#A8784C'}"/><ellipse cx="16" cy="10.5" rx="3" ry="4.5" fill="${k==='heart'?'#D8743E':'#E8C9A0'}"/><circle cx="16" cy="10.5" r="1.4" fill="#0003"/>`;
 else if(k==='mushrooms')b=`<path d="M3 10a7 6 0 0 1 14 0z" fill="#C8443A"/><rect x="8" y="10" width="4" height="7" rx="1.5" fill="#F2E6D2"/><circle cx="7" cy="7" r="1.2" fill="#fff"/><circle cx="12" cy="6" r="1" fill="#fff"/>`;
 else if(k==='berries')b=[[7,9],[11,8],[9,12],[13,12],[6,13],[10,15]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#5A2456"/>`).join('')+'<path d="M9 7l2-4" stroke="#6EA03E" stroke-width="2"/>';
 else if(k==='nuts')b=`<path d="M10 4q6 4 4 10q-4 4-8 0q-2-6 4-10z" fill="#A87442"/><path d="M6 8q4-3 8 0" stroke="#6EA03E" stroke-width="2.5" fill="none"/>`;
 else if(k==='button')b=`<circle cx="10" cy="10" r="7" fill="#C9A24A"/><circle cx="8" cy="9" r="1.2" fill="#6A4A1A"/><circle cx="12" cy="9" r="1.2" fill="#6A4A1A"/><circle cx="8" cy="12" r="1.2" fill="#6A4A1A"/><circle cx="12" cy="12" r="1.2" fill="#6A4A1A"/>`;
 else if(k==='pipe')b=`<path d="M3 8h9" stroke="#E8DCC8" stroke-width="2.5"/><path d="M11 6h6v5q-3 4-6 0z" fill="#E8DCC8"/>`;
 else if(k==='marble')b=`<circle cx="10" cy="10" r="6.5" fill="#6FB7C9"/><path d="M6 8q4 4 8-1" stroke="#E86A4A" stroke-width="2" fill="none"/><circle cx="8" cy="7" r="1.5" fill="#fff8"/>`;
 else if(k==='arrow')b=`<path d="M10 2 L16 12 L10 18 L4 12z" fill="#6E6A66"/><path d="M10 5 L13 12 L10 15" stroke="#9A948C" fill="none"/>`;
 else if(k==='shoe')b=`<path d="M5 4v7a5 5 0 0 0 10 0v-7" stroke="#8E949A" stroke-width="3.2" fill="none"/>`;
 else if(k==='penny')b=`<circle cx="10" cy="10" r="7" fill="#C8CCD2"/><circle cx="10" cy="10" r="5" fill="none" stroke="#8E949A"/><path d="M8 8h4M10 8v5" stroke="#8E949A" stroke-width="1.5"/>`;
 else if(k==='fossil')b=`<circle cx="10" cy="10" r="7" fill="#D8C8A8"/><path d="M10 10m-1 0a1 1 0 1 1 2 0a3 3 0 1 1-5 0a5 5 0 1 1 9 1" stroke="#8A6A4A" stroke-width="1.4" fill="none"/>`;
 else if(k==='brooch')b=`<circle cx="10" cy="10" r="7" fill="#C9A24A"/><circle cx="10" cy="10" r="4" fill="#A2283A"/><circle cx="9" cy="9" r="1.2" fill="#fff8"/>`;
 else if(k==='seed')b=`<ellipse cx="10" cy="11" rx="4.5" ry="6.5" fill="#F6D24A"/><path d="M10 5v12" stroke="#C89A2A"/><circle cx="8" cy="8" r="1.2" fill="#fff9"/>`;
 return s+b+'</svg>'}
// ---- juice: particles, floating text, items flying into the bag, banners ----
const PN=320,partM=new THREE.MeshBasicMaterial({color:0xffffff}),parts=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),partM,PN);
parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);parts.frustumCulled=false;scene.add(parts);
const glowM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),glows=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),glowM,120);
glows.instanceMatrix.setUsage(THREE.DynamicDrawUsage);glows.frustumCulled=false;scene.add(glows);
const PA=[],GA=[],_d=new THREE.Object3D(),_c=new THREE.Color();
for(let i=0;i<PN;i++){PA.push({life:0});parts.setColorAt(i,_c.set('#fff'))}for(let i=0;i<120;i++){GA.push({life:0});glows.setColorAt(i,_c.set('#fff'))}
let pI=0,gI=0;
function emit(pos,n,cols,o={}){for(let k=0;k<n;k++){const i=pI=(pI+1)%PN,p=PA[i];const a=Math.random()*6.28,sp=(o.sp||2.4)*(.5+Math.random());
 p.x=pos.x+(Math.random()-.5)*(o.spread||.3);p.y=pos.y+(o.dy||0)+Math.random()*(o.h||.2);p.z=pos.z+(Math.random()-.5)*(o.spread||.3);
 p.vx=Math.cos(a)*sp*.6;p.vz=Math.sin(a)*sp*.6;p.vy=(o.up||3)*(.6+Math.random()*.6);p.g=o.g===undefined?9:o.g;p.life=p.max=(o.life||.8)*(.7+Math.random()*.6);
 p.s=(o.size||.07)*(.6+Math.random()*.8);p.r=Math.random()*6;p.vr=(Math.random()-.5)*14;parts.setColorAt(i,_c.set(cols[k%cols.length]).convertSRGBToLinear())}parts.instanceColor.needsUpdate=true}
function sparkle(pos,n=6,col='#FFE39A',o={}){for(let k=0;k<n;k++){const i=gI=(gI+1)%120,p=GA[i];const a=Math.random()*6.28,r=(o.r||.5)*Math.random();
 p.x=pos.x+Math.cos(a)*r;p.y=pos.y+(o.dy||.3)+Math.random()*(o.h||.6);p.z=pos.z+Math.sin(a)*r;p.vy=o.up||.7;p.vx=Math.cos(a)*(o.out||0);p.vz=Math.sin(a)*(o.out||0);
 p.life=p.max=(o.life||.9)*(.6+Math.random()*.7);p.s=(o.size||.07)*(.7+Math.random()*.6);glows.setColorAt(i,_c.set(col))}glows.instanceColor.needsUpdate=true}
function tickParts(dt){for(let i=0;i<PN;i++){const p=PA[i];if(p.life>0){p.life-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.vr*dt;
  const gy=hgt(p.x,p.z)+.02;if(p.y<gy){p.y=gy;p.vy*=-.3;p.vx*=.6;p.vz*=.6;p.vr*=.5}
  _d.position.set(p.x,p.y,p.z);_d.rotation.set(p.r,p.r*.7,0);_d.scale.setScalar(p.s*Math.min(1,p.life/p.max*3))}else _d.scale.setScalar(0);_d.updateMatrix();parts.setMatrixAt(i,_d.matrix)}
 parts.instanceMatrix.needsUpdate=true;
 for(let i=0;i<120;i++){const p=GA[i];if(p.life>0){p.life-=dt;p.y+=p.vy*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;const k=p.life/p.max;_d.position.set(p.x,p.y,p.z);_d.rotation.set(0,p.life*4,0);_d.scale.set(p.s*.5,p.s*Math.sin(k*Math.PI)*1.6,p.s*.5)}else _d.scale.setScalar(0);_d.updateMatrix();glows.setMatrixAt(i,_d.matrix)}
 glows.instanceMatrix.needsUpdate=true}
const juice=document.createElement('div');juice.id='juice';document.body.appendChild(juice);
const pops=[],_v=new THREE.Vector3();
function scr(p){_v.set(p.x,p.y,p.z).project(camera);return{x:(_v.x+1)/2*innerWidth,y:(1-_v.y)/2*innerHeight}}
function popText(pos,txt,col='#FCEBD0',big){const d=document.createElement('div');d.className='pop'+(big?' big':'');d.textContent=txt;d.style.color=col;juice.appendChild(d);pops.push({d,x:pos.x,y:pos.y+1.8,z:pos.z,t:0})}
function tickPops(dt){for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt;const s=scr({x:p.x,y:p.y+p.t*.9,z:p.z});p.d.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-50%) scale(${Math.min(1,p.t*6)})`;p.d.style.opacity=p.t<.9?1:Math.max(0,1-(p.t-.9)*3);
  if(p.t>1.25){p.d.remove();pops.splice(i,1)}}}
function bump(id){const e=$(id);if(!e)return;e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
function fly(k,pos,n=1){hud();const tg=$('it-'+k)||$('inv');if(!tg)return;const from=scr({x:pos.x,y:pos.y+1,z:pos.z});
 for(let j=0;j<Math.min(n,6);j++)setTimeout(()=>{const d=document.createElement('div');d.className='fly';d.innerHTML=icon(k,26);d.style.left=from.x+(Math.random()-.5)*30+'px';d.style.top=from.y+(Math.random()-.5)*20+'px';juice.appendChild(d);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=(($('it-'+k)||$('inv')).getBoundingClientRect());d.style.left=r.left+10+'px';d.style.top=r.top+r.height/2+'px';d.style.transform='translate(-50%,-50%) scale(.6)'}));
  setTimeout(()=>{d.remove();bump('it-'+k);SND('pop')},560)},j*80)}
function flyCoins(pos,n){const from=scr({x:pos.x,y:pos.y+1,z:pos.z});for(let j=0;j<Math.min(8,Math.max(2,Math.round(n/25)));j++)setTimeout(()=>{const d=document.createElement('div');d.className='fly coinf';d.style.left=from.x+(Math.random()-.5)*40+'px';d.style.top=from.y+(Math.random()-.5)*30+'px';juice.appendChild(d);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=document.querySelector('#coins .coin').getBoundingClientRect();d.style.left=r.left+10+'px';d.style.top=r.top+10+'px'}));setTimeout(()=>{d.remove();bump('cv')},560)},j*60)}
const bq=[];let bOn=false;
function banner(title,sub,col='#F3B85A',ic=''){bq.push([title,sub,col,ic]);if(!bOn)nextBanner()}
function nextBanner(){const b=bq.shift();if(!b){bOn=false;return}bOn=true;const e=$('banner');e.innerHTML=`${b[3]?`<div class="bic">${b[3]}</div>`:''}<div><b style="color:${b[2]}">${b[0]}</b><span>${b[1]}</span></div>`;
 e.classList.remove('show');void e.offsetWidth;e.classList.add('show');setTimeout(()=>{e.classList.remove('show');setTimeout(nextBanner,350)},2900)}
let camShake=0;
// ---- skills ----
function gainXP(k,n,pos){const s=S.skill[k];if(s.lv>=5)return;s.xp+=n;if(pos)popText(pos,`+${n} ${SK[k].n}`,SK[k].c);
 while(s.lv<5&&s.xp>=NEED[s.lv]){s.xp-=NEED[s.lv];s.lv++;SND('level');sparkle(player.position,26,SK[k].c,{r:.9,h:1.8,up:1.2,life:1.4,size:.1});
  banner(`${SK[k].n} level ${s.lv}`,SK[k].perk[s.lv-1],SK[k].c);if(k==='farm'&&s.lv===4)S.can=Math.max(S.can,2)}
 renderSkills();bump('sk-'+k)}
function renderSkills(){$('skills').innerHTML=Object.keys(SK).map(k=>{const s=S.skill[k];const f=s.lv>=5?100:s.xp/NEED[s.lv]*100;
 return `<div id="sk-${k}" class="sk" title="${SK[k].n}"><span style="color:${SK[k].c}">${SK[k].n}</span><b>${s.lv}</b><i><u style="width:${f}%;background:${SK[k].c}"></u></i></div>`}).join('')}
// ---- journal ----
function discover(k){if(S.seen[k])return false;S.seen[k]=1;S.jNew=true;$('bJour').classList.add('new');const n=Object.keys(S.seen).length;
 for(let i=0;i<MILES.length;i++)if(i>=S.miles&&n>=MILES[i][0]){S.miles=i+1;MILES[i][2]();setTimeout(()=>{banner('Journal reward',MILES[i][1],'#8FD18A');SND('level');hud()},900)}return true}
function renderJournal(){const n=Object.keys(S.seen).length,nx=MILES[S.miles];
 $('jrBody').innerHTML=`<p>${n} of ${JTOTAL} entries${nx?` · next reward at ${nx[0]}: ${nx[1]}`:' · complete'}</p><div class="jbar"><i style="width:${n/JTOTAL*100}%"></i></div>`+
 JOUR.map(([t,ks])=>`<h3>${t}</h3><div class="jgrid">${ks.map(k=>S.seen[k]?`<div class="jt"${FINDS[k]?` style="border-color:${RARC[FINDS[k].r]}"`:''}>${icon(k,30)}<small>${jName(k)}</small></div>`:`<div class="jt q"><b>?</b><small>Not found yet</small></div>`).join('')}</div>`).join('')}
// ---- dialogs (shop, journal) ----
function openDlg(id){if(S.dlg)closeDlg();S.dlg=id;if(id==='journal'){renderJournal();S.jNew=false;$('bJour').classList.remove('new')}if(id==='shop')renderShop();$(id).style.display='block'}
function closeDlg(){if(!S.dlg)return;$(S.dlg).style.display='none';S.dlg=null;canvas.focus()}
function renderShop(){const fl=S.skill.farm.lv;
 $('shBody').innerHTML=SEEDSHOP.map(([k,n,c,lv],i)=>`<div class="ord"><div><b>${CROPS[k].name} seeds × ${n}</b><span>${c} coins</span><small>${lv>fl?`Needs Farming level ${lv}`:`Ripe after ${CROPS[k].grow} watered night${CROPS[k].grow>1?'s':''} · sells for ${PRICE(CROPS[k].item)}`} · you have ${S.seeds[k]}</small></div><button data-i="${i}" ${lv>fl||S.coins<c?'disabled':''}>Buy</button></div>`).join('')+
 (S.can<2?`<div class="ord"><div><b>Copper watering can</b><span>220 coins</span><small>Waters three crops in a row at once</small></div><button data-i="can" ${S.coins<220?'disabled':''}>Buy</button></div>`:'')}
// ---- dailies ----
const DPOOL=[['chop','Chop down {n} trees',2,3],['harvest','Harvest {n} crops',3,5],['forage','Gather {n} forage',3,5],['find','Dig up {n} find',1,1],['water','Water {n} crops',4,7],['stack','Stack {n} logs on the woodpile',5,9],['sell','Earn {n} coins at the crate',80,160]];
function newDailies(){const pool=DPOOL.slice();const out=[];while(out.length<3){const i=Math.floor(rnd()*pool.length);const[k,txt,a,b]=pool.splice(i,1)[0];let n=a+Math.floor(rnd()*(b-a+1));if(k==='sell')n=Math.round(n/10)*10;
 out.push({k,txt:txt.replace('{n}',n),n,got:0,done:false,rw:k==='sell'?30:20+n*4})}S.daily=out;S.dailyDone=0;renderDaily()}
function ev(k,n=1){let ch=false;S.daily.forEach((d,i)=>{if(d.done||d.k!==k)return;d.got=Math.min(d.n,d.got+n);ch=true;if(d.got>=d.n){d.done=true;S.dailyDone++;S.coins+=d.rw;SND('tick');
  setTimeout(()=>{const r=$('dl'+i)&&$('dl'+i).getBoundingClientRect();if(r){const e=document.createElement('div');e.className='pop dpop';e.textContent=`+${d.rw} coins`;e.style.transform=`translate(${r.right-30}px,${r.top+6}px)`;juice.appendChild(e);setTimeout(()=>e.remove(),1300)}bump('cv')},60);
  if(S.dailyDone===3){S.coins+=50;setTimeout(()=>{banner('All done for today','A bonus 50 coins','#8FD18A');SND('level')},700)}}});if(ch){renderDaily();hud()}}
function renderDaily(){$('daily').innerHTML=`<h4>Today <span>${S.dailyDone}/3</span></h4>`+S.daily.map((d,i)=>`<div id="dl${i}" class="dl${d.done?' done':''}"><i></i><span>${d.txt}</span><em>${d.done?'':`${d.k==='sell'?d.got:d.got}/${d.n}`}</em></div>`).join('')}
$('daily').addEventListener('click',()=>$('daily').classList.toggle('min'));
// ---- crops on tiles ----
const turnipM=mat('#EDE4F2',{roughness:.6}),turnipTop=mat('#9A5AA8',{roughness:.6}),carrotM=mat('#EE8A2C',{roughness:.6}),fernM=leafMat('#7AAE44'),goldM=mat('#F6D24A',{roughness:.35,metalness:.3,emissive:C('#6a4a00'),emissiveIntensity:.5});
function cropModel(t,add){const ty=CROPS[t.type],f=t.crop/ty.grow;
 if(t.crop>=ty.grow){if(t.type==='turnip'){add(CROPLEAF,leafM,0,.08,0,.9,1.1,.9,.3);add(G.sph,turnipM,0,.14,0,.2,.17,.2);add(G.sph,turnipTop,0,.22,0,.19,.09,.19)}
  else if(t.type==='carrot'){for(let k=0;k<5;k++){const a=k*1.25;add(G.cone,fernM,Math.cos(a)*.06,.36,Math.sin(a)*.06,.05,.42,.05,0)}add(G.cone,carrotM,0,.13,0,.11,-.18,.11)}
  else{add(CROPLEAF,leafM,0,0,0,1.4,.8,1.4,.5);add(PUMP,t.type==='golden'?goldM:pumpM,0,.3,0,t.type==='golden'?.42:.34,t.type==='golden'?.33:.27,t.type==='golden'?.42:.34);add(G.cyl,stemM,0,.6,0,.035,.14,.035)}}
 else if(t.crop===0)for(const[a,b]of[[-.15,.1],[.12,-.08],[.05,.18]])add(G.sph,seedM,a,.12,b,.045,.045,.045);
 else if(f<.6)for(const a of[-.1,.1])add(G.cone,sprM,a,.25,0,.07,.28,.07);
 else{add(CROPLEAF,leafM,0,.05,0,1,1,1);add(G.sph,sprM,0,.2,0,.1,.08,.1)}}
const ripe=t=>t.crop>=0&&t.crop>=CROPS[t.type].grow;
function setSeed(k){S.seedSel=k;const b=hot.children[2];b.querySelector('svg').innerHTML=`<path d="M12 14 h20 l2 22 h-24 z" fill="#D9B660"/><circle cx="22" cy="26" r="5" fill="${CROPS[k].col}"/>`;b.setAttribute('aria-label',CROPS[k].name+' seeds');hud()}
function cycleSeed(){const ks=Object.keys(CROPS).filter(k=>S.seeds[k]>0);if(!ks.length)return;const i=ks.indexOf(S.seedSel);setSeed(ks[(i+1)%ks.length]);toast(`${CROPS[S.seedSel].name} seeds selected (${S.seeds[S.seedSel]})`)}
// ---- forage and dig spots ----
const FORAGE={mushrooms:'mushroom',berries:'blackberries',nuts:'hazelnuts'};
const protos={};{const capM=mat('#C8443A',{roughness:.5}),stemW=mat('#F2E6D2'),bushM=leafMat('#4E7438'),berM=mat('#3A1638',{roughness:.3}),nutM=tmat('bark.jpg','#E0A870',{rep:.5});
 const g1=new THREE.Group();for(const[x,z,s]of[[0,0,1],[.18,.1,.7],[-.12,.15,.6]]){const st=mesh(G.cyl,stemW,x,.1*s,z);st.scale.set(.05*s,.2*s,.05*s);g1.add(st);const c=mesh(new THREE.SphereGeometry(1,12,6,0,6.3,0,1.6),capM,x,.2*s,z);c.scale.set(.16*s,.12*s,.16*s);g1.add(c)}protos.mushrooms=g1;
 const g2=new THREE.Group();for(const[x,y,z,s]of[[0,.3,0,.42],[.25,.22,.1,.3],[-.22,.24,.08,.32]]){const b=mesh(G.ico,bushM,x,y,z);b.scale.setScalar(s);g2.add(b)}for(let i=0;i<14;i++){const a=i*2.4,h=.15+(i%5)*.08;const b=mesh(G.sph,berM,Math.cos(a)*.38,h,Math.sin(a)*.34,false);b.scale.setScalar(.05);g2.add(b)}protos.berries=g2;
 const g3=new THREE.Group();for(const[x,z]of[[0,0],[.12,.06],[-.1,.08],[.03,-.12],[.08,.15]]){const n=mesh(G.sph,nutM,x,.06,z);n.scale.set(.07,.08,.07);g3.add(n)}const lf=mesh(CROPLEAF,leafMat('#C8742E'),0,0,0,false);lf.scale.set(.9,.4,.9);g3.add(lf);protos.nuts=g3;
 const g4=new THREE.Group();const md=mesh(G.sph,tmat('dirt.jpg','#9a7a5e',{rep:.4}),0,0,0);md.scale.set(.42,.13,.42);g4.add(md);for(const[x,z]of[[.25,.2],[-.3,-.1],[.1,-.3]]){const p=mesh(G.ico0,mat('#B0A08A'),x,.06,z);p.scale.setScalar(.06);g4.add(p)}
 for(const a of[.6,2.4]){const w=mesh(G.cyl,mat('#D88A7A',{roughness:.5}),Math.cos(a)*.12,.14,Math.sin(a)*.12);w.scale.set(.025,.14,.025);w.rotation.z=.5;g4.add(w)}protos.dig=g4}
const spots=[];
function westOk(x,z){return x<riverX(z)-RW-1.2}
function spotPlace(eastOk){for(let tr=0;tr<300;tr++){const x=R(-19,eastOk?23:15),z=R(-21,11);if(!eastOk&&!westOk(x,z))continue;if(Math.abs(x-riverX(z))<RW+1.2)continue;
  if(x>PX0-1&&x<PX0+COLS+1&&z>PZ0-1&&z<PZ0+ROWS+1)continue;if(collide(x,z)||collide(x+.5,z)||collide(x,z+.5))continue;
  if([HOUSE,FIRE,BIN,BOARD,WOOD,DOOR].some(P=>(x-P.x)**2+(z-P.z)**2<6))continue;if(spots.some(s=>s.alive&&(x-s.x)**2+(z-s.z)**2<4))continue;return{x,z}}return null}
function addSpot(kind,east){const p=spotPlace(east);if(!p)return;const g=protos[kind].clone();g.position.set(p.x,hgt(p.x,p.z),p.z);g.rotation.y=R(0,6.28);scene.add(g);
 spots.push({kind,x:p.x,z:p.z,g,alive:true,east:p.x>riverX(p.z),sp:R(0,1.5)})}
function morningSpots(){for(const s of spots)if(s.alive){scene.remove(s.g);s.alive=false}spots.length=0;
 const nf=6+(S.skill.forage.lv>=3?2:0),nd=2+(S.skill.forage.lv>=4?1:0);
 for(let i=0;i<nf;i++)addSpot(['mushrooms','berries','nuts'][i%3],false);for(let i=0;i<nd;i++)addSpot('dig',false);
 if(S.bridge){for(let i=0;i<4;i++)addSpot(['mushrooms','berries','nuts'][i%3],true);for(let i=0;i<2;i++)addSpot('dig',true)}}
function rollFind(east){const rw=(S.skill.forage.lv>=5?2:1)*(east?2:1);const w=[60,30,10*rw];let r=rnd()*(w[0]+w[1]+w[2]),tier=0;while(r>w[tier]){r-=w[tier];tier++}
 const ks=Object.keys(FINDS).filter(k=>FINDS[k].r===tier&&!FINDS[k].wood);return ks[Math.floor(rnd()*ks.length)]}
function gotFind(k,pos){const F=FINDS[k];const isNew=discover(k);ev('find');
 if(k==='seed'){S.seeds.golden++;banner(isNew?'New find! Golden seed':'Another golden seed','Plant it and water it for four nights','#F6D24A',icon('seed',34));sparkle(pos,30,'#FFE07A',{r:.6,h:1.5,up:1.4,life:1.3,size:.1});SND('find');hud();return}
 if(isNew){banner(`New find! ${F.n}`,`${RAR[F.r]} · added to your journal`,RARC[F.r],icon(k,34));SND('find');sparkle(pos,F.r?30:16,RARC[F.r],{r:.6,h:1.5,up:1.4,life:1.3,size:.1})}
 else{S.finds[k]=(S.finds[k]||0)+1;popText(pos,`${F.n} · sells for ${F.p}`,RARC[F.r]);SND('pop');sparkle(pos,8,RARC[F.r]);hud()}}
// ---- the old bridge to the far bank ----
const BZ=-1,BX0=riverX(BZ)-RW-1.1,BX1=riverX(BZ)+RW+1.1,DECK=.32,BRIDGE={x:BX0-.4,z:BZ};const BCOST={logs:15,coins:100};
const bridgeG=new THREE.Group();scene.add(bridgeG);
function drawBridge(){while(bridgeG.children.length)bridgeG.remove(bridgeG.children[0]);const pl=tmat('planks.jpg','#b08a68'),pm=tmat('bark.jpg','#a88a70');const L=BX1-BX0;
 for(const x of[BX0+.3,BX1-.3,(BX0+BX1)/2-1.2,(BX0+BX1)/2+1.2])for(const s of[-.7,.7]){const p=mesh(tcyl(.1,.12,2.2,7,1.5),pm,x,-.4,BZ+s);bridgeG.add(p)}
 const n=Math.round(L/.34);for(let i=0;i<n;i++){const x=BX0+(i+.5)*L/n;const mid=Math.abs(x-(BX0+BX1)/2)<1.6;if(!S.bridge&&mid&&i%3)continue;
  const p=mesh(tbox(.3,.08,1.6,1),pl,x,DECK+R(-.01,.01),BZ+R(-.04,.04));p.rotation.y=R(-.04,.04);if(!S.bridge&&mid){p.rotation.z=R(-.3,.3);p.position.y-=.12}bridgeG.add(p)}
 for(const s of[-.78,.78]){if(S.bridge){const r=mesh(tbox(L,.07,.07,1),pm,(BX0+BX1)/2,DECK+.75,BZ+s);bridgeG.add(r)}for(let i=0;i<=6;i++){const x=BX0+i*L/6;if(!S.bridge&&i>1&&i<5)continue;bridgeG.add(mesh(tbox(.08,.8,.08,1),pm,x,DECK+.38,BZ+s))}}
 if(!S.bridge){const sg=new THREE.Group();sg.position.set(BX0-.3,hgt(BX0-.3,BZ+1.1),BZ+1.1);sg.rotation.y=-.9;sg.add(mesh(tbox(.08,1.1,.08,1),pm,0,.55,0));const b=mesh(tbox(.7,.4,.05,1),tmat('planks.jpg','#e0c8a8'),0,1,.03);b.rotation.z=.08;sg.add(b);bridgeG.add(sg)}}
drawBridge();
const onBridge=(x,z)=>S.bridge&&Math.abs(z-BZ)<.62&&x>BX0-.2&&x<BX1+.2;
const groundY=(x,z)=>onBridge(x,z)?Math.max(hgt(x,z),DECK+.04):hgt(x,z);
// a few ruined walls on the far bank
{const wm=tmat('wall.jpg','#d8c8b0');let n=0;for(let tr=0;tr<200&&n<6;tr++){const x=R(14,22),z=R(-14,4);if(!free(x,z,1.1)||Math.abs(x-riverX(z))<RW+2)continue;const h=R(.6,1.8);const w=mesh(tbox(R(1,2),h,.4,1.2),wm,x,hgt(x,z)+h/2-.1,z);w.rotation.y=R(0,3);scene.add(w);solids.push({x,z,r:.8});taken.push([x,z,1]);n++}}
