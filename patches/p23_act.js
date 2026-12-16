// ===== p23: villagers — hearts, gifts, stories, requests =====
for(const[k,v]of[['req',{}],['giftDay',{}],['gl',{}],['herbs',0],['lure',0]])if(S[k]===undefined)S[k]=v;
SAVEX.push({save(){},load(){for(const[k,v]of[['req',{}],['giftDay',{}],['gl',{}]])if(!S[k])S[k]=v;renderReqs()}});
const VTASTE={
 wren:{love:['pie','goldens','carp'],like:['berries','mushrooms','turnips','stew','garlic','milk'],hate:['stone','copper','eel'],
  say:{love:'Oh, my favourite! You’ve been paying attention, haven’t you.',like:'How kind. That will go in the pot tonight.',ok:'Thank you, dear. I’ll find a use for it.',hate:'Oh. Well. It’s the thought that counts, I suppose.'}},
 ada:{love:['gold','pasty','supper'],like:['stone','copper','pike','onions','nuts','logs'],hate:['berries','peas','kale'],
  say:{love:'Now that’s a proper gift. You can come by any time.',like:'Useful. I like useful.',ok:'Huh. Thanks.',hate:'What am I meant to do with this?'}},
 bram:{love:['pottage','carp','goldens'],like:['carrots','pumpkins','leeks','perch','trout','stew'],hate:['logs','eel','mushrooms'],
  say:{love:'For me? This is the nicest thing anyone’s done since the flood.',like:'Oh, lovely. Thank you kindly.',ok:'That’s good of you, thank you.',hate:'Ah. I’m not much for those, but thank you.'}}};
const STORY={
 wren:[[5,['Sit a moment. Did your gran ever tell you about the golden cabbage?','The year the river froze, she grew one so bright the whole village came to look. She said the trick was patience and good soil.','She left a seed with me. I think it’s meant for you.'],()=>{S.seeds.golden=(S.seeds.golden||0)+1;return 'Old Wren gave you a golden cabbage seed'}],
  [8,['I’m getting old, and I’ve stopped pretending otherwise. My herb pouch is wasted on me now.','Rosemary, thyme and a little sage. Put a pinch in anything you cook and it’ll carry you twice as far.'],()=>{S.herbs=1;return 'Wren’s herb pouch: every meal gives 10 more energy'}],
  [10,['You know, you laugh just like her. Hollins End is lucky to have you back.'],()=>{S.coins+=150;return 'Old Wren pressed 150 pennies into your hand'}]],
 ada:[[5,['My father cut the stone for the church tower. Took him eleven years. He said every block was a promise to someone not born yet.','I kept his last good lumps of copper. You’ll make better use of them than a shelf does.'],()=>{S.copper+=5;return 'Ada gave you 5 copper ore'}],
  [8,['I’ll tell you something I don’t tell people. I wanted to be a smith, not a mason. The guild said no.','So I kept these. Gold from the deep seam. Take them to the crate for that iron axe.'],()=>{S.gold+=2;return 'Ada gave you 2 gold ore'}],
  [10,['You’ve the patience of a mason. If you ever want a wall built, it’s free. For you.'],()=>{S.coins+=150;S.stone+=10;return 'Ada gave you 150 pennies and 10 stone'}]],
 bram:[[5,['The night of the flood I stood on the bridge and watched the wheel go. Thirty years of work, gone by morning.','I thought the mill was finished. Then you turned up with an axe. Here, flour money I’d put aside for a rainy day.'],()=>{S.coins+=120;return 'Bram gave you 120 pennies'}],
  [8,['My father fished the weir every Sunday. He swore by this lure. Carved it from a deer antler.','The fish can’t resist it. You’ll see.'],()=>{S.lure=1;return 'Bram’s lucky lure: the catch zone is wider when fishing'}],
  [10,['When the wheel turns in the morning I think of you. Thank you, friend.'],()=>{S.coins+=150;S.stew=(S.stew||0)+2;return 'Bram gave you 150 pennies and 2 bowls of stew'}]]};
const vById=id=>VILL.find(v=>v.id===id);
const itemTxt=(k,n)=>`${n} ${ITEMS[k].n[n>1?1:0]}`;
// ---- requests: a villager asks for something every few days ----
function reqAvail(k){if(FISHK.includes(k))return S.rod&&FISHS.find(f=>f.k===k).s.includes(seasonIdx(Math.min(S.day,END_DAY)))&&k!=='carp';
 if(DISHK.includes(k))return !!S.pot;const ck=Object.keys(CROPS).find(c=>CROPS[c].item===k);if(ck)return ck!=='golden'&&inSeason(ck)&&CROPS[ck].grow<=3;
 if(k==='copper')return !!S.quarry;if(k==='gold')return false;return true}
const REQN=k=>FISHK.includes(k)?1+Math.floor(Math.random()*2):DISHK.includes(k)?1:k==='stone'?6:k==='logs'?8:k==='copper'?3:k==='milk'?2:2+Math.floor(Math.random()*3);
function newRequests(){if(S.day<3||S.day>=END_DAY)return;for(const v of VILL){const r=S.req[v.id];if(r&&S.day>r.by){delete S.req[v.id];if(r.known)toast(`${vFirst(v)}’s request for ${ITEMS[r.k].n[1]} has passed`,3)}}
 for(const v of VILL){if(S.req[v.id]||!S.met[v.id]||Math.random()>.4)continue;const T=VTASTE[v.id];const pool=[...T.like,...T.love].filter(reqAvail);if(!pool.length)continue;
  const k=pool[Math.floor(Math.random()*pool.length)],n=REQN(k);S.req[v.id]={k,n,by:Math.min(END_DAY,S.day+3),rw:Math.round(n*PRICE(k)*1.6/5)*5+25,known:0}}
 renderReqs()}
{const _nd=newDailies;newDailies=function(){_nd();newRequests()}}
const vFirst=v=>v.id==='wren'?'Wren':v.name.split(' ')[0];
function renderReqs(){const el=$('reqs');if(!el)return;const rs=VILL.map(v=>[v,S.req[v.id]]).filter(([v,r])=>r&&r.known);
 let h='';if(rs.length)h=`<h4>Requests <span>${rs.length}</span></h4>`+rs.map(([v,r])=>{const ok=(S[r.k]||0)>=r.n;return `<div class="dl${ok?' rdy':''}"><i></i><span>${vFirst(v)}: ${itemTxt(r.k,r.n)}<small> · by day ${r.by} · ${r.rw}p</small></span><em>${Math.min(S[r.k]||0,r.n)}/${r.n}</em></div>`}).join('');if(el._h!==h){el._h=h;el.innerHTML=h;el.style.display=h?'':'none'}}
// ---- talking: requests, stories and hearts ----
{const _vl=vLines;vLines=function(v){const o=_vl(v);let L=o.L.slice(),after=o.after;const adds=[];const r=S.req[v.id];
 if(r&&S.met[v.id]){if((S[r.k]||0)>=r.n){L=[`You brought the ${ITEMS[r.k].n[r.n>1?1:0]}! Here’s ${r.rw} pennies, as I promised.`];adds.push(()=>{S[r.k]-=r.n;S.coins+=r.rw;S.fr[v.id]=Math.min(10,(S.fr[v.id]||0)+2);delete S.req[v.id];SND('coin');banner(`Request done for ${vFirst(v)}`,`+${r.rw} pennies and a heart of friendship`,'#F4A0B4');renderReqs();hud()})}
  else if(!r.known){L.push(`Could I ask a favour? I need ${itemTxt(r.k,r.n)} by day ${r.by}. I’ll pay ${r.rw} pennies.`);adds.push(()=>{r.known=1;renderReqs()})}
  else L.push(`Still hoping for ${itemTxt(r.k,r.n)} by day ${r.by}, if you can manage it.`)}
 const st=STORY[v.id];if(st&&S.met[v.id]){for(let i=0;i<st.length;i++){const[need,lines,fn]=st[i];const key=v.id+'S'+i;if((S.fr[v.id]||0)>=need&&!S.met[key]){L.push(...lines);adds.push(()=>{S.met[key]=1;const t=fn();banner(`${'♥'.repeat(Math.ceil(need/2))} ${vFirst(v)}`,t,'#F4A0B4');SND('level');hud()});break}}}
 return{L,after:adds.length||after?()=>{if(after)after();adds.forEach(f=>f())}:null}}}
function heartsHtml(fr){const n=Math.floor(fr/2),h=fr%2;return '♥'.repeat(n)+(h?'<span style="opacity:.55">♥</span>':'')+'<span style="opacity:.3">'+'♡'.repeat(5-n-h)+'</span>'}
{const _tt=talkTo;talkTo=function(v){_tt(v);const hs=$('tkName').querySelector?$('tkName').querySelector('.hearts'):null;if(hs&&hs.innerHTML!==undefined)hs.innerHTML=heartsHtml(S.fr[v.id]||0);
 const gb=$('tkGift');if(gb){const gave=S.giftDay[v.id]===S.day;gb.disabled=gave;gb.textContent=gave?'Gift given today':'Give a gift'}}}
// ---- gifts ----
let GV=null;
function openGift(v){GV=v;if(S.dlg==='talk')closeDlg();openDlg('gift');renderGift()}
function renderGift(){if(!GV)return;$('gfTitle').textContent=`A gift for ${vFirst(GV)}`;const ks=Object.keys(ITEMS).filter(k=>S[k]>0);const kn=S.gl[GV.id]||{};
 $('gfBody').innerHTML=ks.length?ks.map(k=>`<button class="gfi" data-k="${k}" title="${ITEMS[k].n[0]}">${icon(k,32)}<b>${S[k]}</b>${kn[k]?`<i class="gk ${kn[k]}">${kn[k]==='love'?'♥':kn[k]==='like'?'+':kn[k]==='hate'?'✕':''}</i>`:''}</button>`).join(''):'<p>Your bag is empty. Gifts come from your bag.</p>'}
function giveGift(id,k){const v=vById(id);if(!v||!(S[k]>0)||S.giftDay[id]===S.day)return null;const T=VTASTE[id];const kind=T.love.includes(k)?'love':T.like.includes(k)?'like':T.hate.includes(k)?'hate':'ok';
 const d={love:3,like:2,ok:1,hate:-1}[kind];S[k]--;S.giftDay[id]=S.day;S.fr[id]=Math.max(0,Math.min(10,(S.fr[id]||0)+d));(S.gl[id]=S.gl[id]||{})[k]=kind;
 popText({x:v.x,y:hgt(v.x,v.z)+.6,z:v.z},d>0?`♥ +${d}`:'♥ −1',d>0?'#F4A0B4':'#B89A9A',d>2);SND(d>0?'pop':'deny');hud();renderReqs();return {v,kind,line:T.say[kind]}}
function sayTo(v,L){TALK={v,L,after:null,i:0,ch:0,bl:0};v.talking=true;vAnim(v,kindAnim(),{once:true,force:1});setTimeout(()=>{if(v.cur!=='Idle')vAnim(v,'Idle',{force:1})},1600);
 $('tkName').innerHTML=`${v.name}<span class="hearts" title="Friendship">${heartsHtml(S.fr[v.id]||0)}</span>`;const u=portrait(v);$('tkPic').src=u||'';$('tkPic').style.display=u?'block':'none';$('tkPic').style.background=v.bg;
 const gb=$('tkGift');if(gb){gb.disabled=true;gb.textContent='Gift given today'}$('tkTxt').textContent='';openDlg('talk');renderTalk()}
let _lastKind='ok';const kindAnim=()=>_lastKind==='love'?'Cheer':'Interact';
$('gfBody').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b||!GV)return;const r=giveGift(GV.id,b.dataset.k);if(!r)return;_lastKind=r.kind;closeDlg();sayTo(r.v,[r.line])});
$('gfClose').onclick=closeDlg;$('tkGift').onclick=()=>{if(TALK&&S.giftDay[TALK.v.id]!==S.day){const v=TALK.v;openGift(v)}};
if(!window.process)addEventListener('keydown',e=>{if(S.dlg==='talk'&&e.key==='g'&&TALK&&S.giftDay[TALK.v.id]!==S.day){e.preventDefault();e.stopImmediatePropagation();openGift(TALK.v)}},true);
// keep the request list fresh as the bag changes
{let rT=0;const _fh=window.__fh;window.__fh=(dt,time)=>{if(_fh)_fh(dt,time);rT+=dt;if(rT>.7){rT=0;renderReqs()}}}
renderReqs();
