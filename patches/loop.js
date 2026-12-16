// ---------- the loop: woodpile, cold nights, order board, market day, winter ----------
const WOOD={x:HOUSE.x-3.7,z:HOUSE.z-.4},BOARD={x:2.9,z:-9.4};const AUTUMN_DAYS=14,WINTER_GOAL=25;
const coldNeed=d=>d>AUTUMN_DAYS?4:d<=4?1:d<=9?2:3;
const marketDay=d=>Math.ceil(d/7)*7;
Object.assign(S,{wood:4,standing:0,orders:[],filled:0,axe:1,winterShown:false,burned:0});
solids.push({x:WOOD.x,z:WOOD.z,r:.75},{x:BOARD.x,z:BOARD.z,r:.5});
const woodG=new THREE.Group();scene.add(woodG);woodG.position.set(WOOD.x,hgt(WOOD.x,WOOD.z),WOOD.z);
function drawWood(){while(woodG.children.length)woodG.remove(woodG.children[0]);const lg=tcyl(.15,.15,.95,7,1.5),m=tmat('bark.jpg','#c0b09c');
 for(let i=0;i<Math.min(S.wood,42);i++){const L=Math.floor(i/7),k=i%7;const o=mesh(lg,m,0,.16+L*.27,-1.05+k*.33+(L%2)*.16);o.rotation.z=Math.PI/2;o.rotation.y=R(-.06,.06);woodG.add(o)}
 if(!S.wood){const o=mesh(tbox(1.1,.08,2.4,1),tmat('planks.jpg','#8a6a50'),0,.04,0);woodG.add(o)}}
// the board: two posts, a roofed plank board and pinned notes
{const g=new THREE.Group();g.position.set(BOARD.x,hgt(BOARD.x,BOARD.z),BOARD.z);g.rotation.y=-.5;scene.add(g);const wd=tmat('planks.jpg','#b89878');
 for(const s of[-.75,.75]){const p=mesh(tbox(.12,2,.12,1.5),wd,s,1,0);g.add(p)}g.add(mesh(tbox(1.8,1.05,.08,1),tmat('planks.jpg','#e0c8a8'),0,1.35,0));
 const rf=mesh(tbox(2.1,.08,.5,1),tmat('shingles.jpg','#ffffff'),0,1.98,0);rf.rotation.x=.25;g.add(rf);
 const paper=mat('#F4ECD8',{roughness:1});[[-.5,1.45,.2],[.1,1.5,-.1],[.55,1.3,.15],[-.2,1.1,.05]].forEach(([x,y,r])=>{const n=mesh(new THREE.PlaneGeometry(.38,.46),paper,x,y,.05,false);n.rotation.z=r;g.add(n)});}
const CLIENTS=['Mrs. Penhallow at the inn','The miller by the weir','Tobias the cooper','The schoolhouse stove','Old Wren on the hill','The chapel bake sale'];
function newOrders(){const due=marketDay(S.day);const pick=k=>CLIENTS[(S.day*3+k*5)%CLIENTS.length];const p=3+Math.floor(rnd()*4),l=8+Math.floor(rnd()*7),mp=2+Math.floor(rnd()*3),ml=5+Math.floor(rnd()*4);
 S.orders=[{who:pick(0),need:{pumpkins:p,logs:0},reward:p*60,st:1,due},{who:pick(1),need:{pumpkins:0,logs:l},reward:l*11,st:1,due},{who:pick(2),need:{pumpkins:mp,logs:ml},reward:mp*60+ml*11+40,st:2,due}]}
const canFill=o=>!o.done&&S.pumpkins>=o.need.pumpkins&&S.logs>=o.need.logs;
const needTxt=o=>[o.need.pumpkins?`${o.need.pumpkins} pumpkins`:'',o.need.logs?`${o.need.logs} logs`:''].filter(Boolean).join(' and ');
const stars=n=>'★'.repeat(Math.min(5,n))+'☆'.repeat(Math.max(0,5-n));
function renderBoard(){const near=(player.position.x-BOARD.x)**2+(player.position.z-BOARD.z)**2<5;const md=marketDay(S.day),left=md-S.day;
 $('bdSub').textContent=`Market day is day ${md}${left?` (in ${left} day${left>1?'s':''})`:' (today)'}. Deliver before you sleep that night.`;
 $('bdList').innerHTML=S.orders.map((o,i)=>`<div class="ord${o.done?' done':''}"><div><b>${o.who}</b><span>${needTxt(o)}</span><small>You have ${S.pumpkins} pumpkins, ${S.logs} logs · ${o.reward} coins${o.st>1?' · big order':''}</small></div>
  <button data-i="${i}" ${o.done||!canFill(o)||!near?'disabled':''}>${o.done?'Delivered':'Deliver'}</button></div>`).join('');
 const axeOk=S.standing>=3&&S.axe<2;$('bdFoot').innerHTML=`<span>Standing ${stars(S.standing)}</span>`+(S.axe>1?'<span>Sharper axe bought</span>':`<button id="bdAxe" ${axeOk&&S.coins>=150&&near?'':'disabled'}>Sharper axe · 150</button>`)+
  (S.axe>1?'':`<small>At 3 stars the cooper sells a sharper axe: trees fall in 2 chops.</small>`)}
function openBoard(){renderBoard();$('board').style.display='block';S.boardOpen=true}
function closeBoard(){$('board').style.display='none';S.boardOpen=false;canvas.focus()}
$('bdClose').onclick=closeBoard;
$('bdList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const o=S.orders[+b.dataset.i];if(!canFill(o))return;
 S.pumpkins-=o.need.pumpkins;S.logs-=o.need.logs;S.coins+=o.reward;S.standing+=o.st;S.filled++;o.done=true;SND('coin');toast(`${o.who.split(' ')[0]==='The'?o.who:o.who} paid ${o.reward} coins`);hud();renderBoard()});
$('bdFoot').addEventListener('click',e=>{if(e.target.id!=='bdAxe'||e.target.disabled)return;S.coins-=150;S.axe=2;choppable.forEach(t=>{if(t.alive)t.hp=Math.min(t.hp,2)});SND('buy');toast('Sharper axe! Trees fall in 2 chops');hud();renderBoard()});
// called by sleep(): burn firewood, regrow trees, run the calendar
function overnight(forced){const need=coldNeed(S.day),burn=Math.min(S.wood,need),short=need-burn;S.wood-=burn;S.burned+=burn;drawWood();
 let msg=short?`A cold night: the woodpile ran short by ${short}. You woke up stiff.`:`A warm night. The stove burned ${burn} log${burn>1?'s':''}.`;
 const md=marketDay(S.day);if(S.day===md){const missed=S.orders.filter(o=>!o.done).length;msg+=missed?` Market day passed with ${missed} order${missed>1?'s':''} unfilled.`:' Every order filled. Lovely week.';}
 S.day++;if(S.day>md||!S.orders.length)newOrders();
 choppable.forEach(t=>{if(t.alive||t.regrow===undefined||S.day<t.regrow)return;const k=S.day-t.regrow;const sc=Math.min(1,.4+.3*k);
  if(t.stump){scene.remove(t.stump);t.stump=null}t.g.visible=true;t.g.rotation.set(0,0,0);t.fall=0;t.g.scale.setScalar(sc);t.growing=sc<1;t.r=.4;
  if(sc>=1){t.alive=true;t.hp=S.axe>1?2:3;t.regrow=undefined;t.r=.55}});
 return{energyPenalty:short*20,msg}}
function winterCheck(){if(S.day<=AUTUMN_DAYS||S.winterShown)return;S.winterShown=true;const ok=S.wood>=WINTER_GOAL;
 $('wtTitle').textContent=ok?'Winter arrives, and you are ready':'Winter arrives';
 $('wtBody').innerHTML=`<p>${ok?'The woodpile is stacked high and the cottage will stay warm.':`The woodpile has ${S.wood} of the ${WINTER_GOAL} logs it needs. Winter nights burn 4 logs each.`}</p>
 <div class="wtStats"><span><b>${S.wood}</b>logs stacked</span><span><b>${S.filled}</b>orders filled</span><span><b>${stars(S.standing)}</b>standing</span><span><b>${S.coins}</b>coins</span></div>`;
 $('winter').style.display='flex'}
$('wtGo').onclick=()=>{$('winter').style.display='none';canvas.focus()};$('wtNew').onclick=()=>location.reload();
newOrders();drawWood();
