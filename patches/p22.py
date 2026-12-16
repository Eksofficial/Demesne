P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# ---- dialogs ----
rep('<div id="settings" class="p dlg"','''<div id="cook" class="p dlg" role="dialog" aria-label="Cooking"><h2>Cooking pot</h2><p>Cook over the fire, then eat meals for energy. Meals stay in your bag when you sell at the crate.</p><div id="ckBody"></div><button class="close" id="ckClose">Close</button></div>
<div id="fish" class="p dlg" role="dialog" aria-label="Fishing"><h2 id="fiTitle">Fishing</h2><p id="fiTxt"></p><div id="fiBar"><div id="fiZone"></div><div id="fiMark"></div></div><div class="row2"><button class="close" id="fiDone">Done</button><button id="fiGo">Reel in</button></div></div>
<div id="settings" class="p dlg"''')
rep('<button id="fsBed">Head to bed</button>','<button id="fsCook">Cook a meal</button><button id="fsBed">Head to bed</button>')
i=s.find("</style>");s=s[:i]+"""#fish.dlg{top:auto;bottom:118px;transform:translateX(-50%)}
#fiBar{position:relative;height:30px;border-radius:15px;background:rgba(0,0,0,.35);margin:10px 0 14px;overflow:hidden;visibility:hidden}
#fiBar.on{visibility:visible}#fiZone{position:absolute;top:0;bottom:0;background:rgba(143,209,138,.55);border-left:2px solid #8FD18A;border-right:2px solid #8FD18A}
#fiMark{position:absolute;top:-2px;bottom:-2px;width:6px;margin-left:-3px;background:#FCEBD0;border-radius:3px;box-shadow:0 0 8px #FCEBD0}
.shh{margin:12px 0 6px;color:var(--amber);font-size:15px}.ckb{display:flex;gap:6px}.ckb button{min-width:58px}
"""+s[i:]
# ---- new crops, fish and dishes ----
rep("const SEEDSHOP=[['turnip',4,20,1],['carrot',4,32,2],['pumpkin',4,40,1]];",
"""const SEEDSHOP=[['turnip',4,20,1],['carrot',4,32,2],['pumpkin',4,40,1]];
Object.assign(ITEMS,{leeks:{n:['leek','leeks'],p:44,c:'#9CC46A'},kale:{n:['bunch of kale','bunches of kale'],p:32,c:'#4E7A5A'},garlic:{n:['garlic bulb','garlic bulbs'],p:58,c:'#EEE6D6'},
 onions:{n:['onion','onions'],p:28,c:'#D9A05A'},peas:{n:['basket of peas','baskets of peas'],p:46,c:'#7FC25A'},
 trout:{n:['brown trout','brown trout'],p:42,c:'#B89A6A'},perch:{n:['perch','perch'],p:30,c:'#9AB86A'},pike:{n:['pike','pike'],p:75,c:'#6E8A5A'},eel:{n:['eel','eels'],p:60,c:'#5A5A4A'},carp:{n:['golden carp','golden carp'],p:240,c:'#F2B84A'},
 stew:{n:['bowl of turnip stew','bowls of turnip stew'],p:72,c:'#C89A6A'},pie:{n:['blackberry pie','blackberry pies'],p:95,c:'#7A3A5A'},pottage:{n:['bowl of leek pottage','bowls of leek pottage'],p:120,c:'#A8C46A'},
 supper:{n:['fish supper','fish suppers'],p:135,c:'#E8C88A'},pasty:{n:['pea and onion pasty','pea and onion pasties'],p:150,c:'#D8A85A'}});
Object.assign(CROPS,{leek:{grow:3,item:'leeks',xp:10,name:'Leek',col:'#9CC46A'},kale:{grow:2,item:'kale',xp:7,name:'Kale',col:'#4E7A5A'},garlic:{grow:4,item:'garlic',xp:14,name:'Garlic',col:'#EEE6D6'},
 onion:{grow:2,item:'onions',xp:6,name:'Onion',col:'#D9A05A'},pea:{grow:3,item:'peas',xp:10,name:'Pea',col:'#7FC25A'}});
const CSEA={turnip:[0,2],carrot:[0,2],pumpkin:[0],golden:[0,1,2],leek:[1],kale:[1],garlic:[0,1],onion:[2],pea:[2]};
SEEDSHOP.push(['garlic',3,48,2],['leek',4,36,1],['kale',4,26,1],['onion',4,24,1],['pea',4,38,1]);
Object.assign(SEEDCOL,{leek:'#9CC46A',kale:'#4E7A5A',garlic:'#EEE6D6',onion:'#D9A05A',pea:'#7FC25A'});
const NEWICON={leeks:`<path d="M8 18 L9 8 L11 8 L12 18z" fill="#F2EEDC"/><path d="M9 9 L5 2 M10 8 L10 1 M11 9 L15 2" stroke="#6E9A3E" stroke-width="2.4" stroke-linecap="round"/>`,
 kale:`<circle cx="7" cy="10" r="5" fill="#3E6A4A"/><circle cx="13" cy="10" r="5" fill="#4E7A5A"/><circle cx="10" cy="6" r="5" fill="#5E8A6A"/><path d="M10 9 v9" stroke="#C8D8A8" stroke-width="2"/>`,
 garlic:`<path d="M10 4 Q17 9 15 15 Q10 19 5 15 Q3 9 10 4z" fill="#F2EEE2"/><path d="M10 4 v12 M10 6 Q7 10 8 16 M10 6 Q13 10 12 16" stroke="#C8BCA8" fill="none"/><path d="M10 4 l-1 -3 h2z" fill="#B8A888"/>`,
 onions:`<circle cx="10" cy="12" r="6.5" fill="#D9A05A"/><path d="M10 6 Q7 12 9 18 M10 6 Q13 12 11 18" stroke="#A8702A" fill="none"/><path d="M10 6 l-1 -4 M10 6 l1 -4" stroke="#7AA64A" stroke-width="1.8"/>`,
 peas:`<path d="M3 13 Q10 3 17 7 Q12 16 3 13z" fill="#7FC25A"/><circle cx="7" cy="11" r="1.8" fill="#B8E08A"/><circle cx="10" cy="9.5" r="1.8" fill="#B8E08A"/><circle cx="13" cy="8.5" r="1.8" fill="#B8E08A"/>`,
 stew:`<path d="M3 9 h14 q0 8 -7 8 q-7 0 -7 -8z" fill="#8A5A3A"/><ellipse cx="10" cy="9" rx="7" ry="2.2" fill="#C89A6A"/><circle cx="8" cy="8.6" r="1.2" fill="#D9C6E6"/><circle cx="12" cy="9" r="1" fill="#E8D8A8"/>`,
 pottage:`<path d="M3 9 h14 q0 8 -7 8 q-7 0 -7 -8z" fill="#8A5A3A"/><ellipse cx="10" cy="9" rx="7" ry="2.2" fill="#A8C46A"/><circle cx="9" cy="8.6" r="1.1" fill="#4E7A5A"/>`,
 pie:`<ellipse cx="10" cy="13" rx="8" ry="4" fill="#B8783A"/><ellipse cx="10" cy="11" rx="7" ry="3.4" fill="#E0B070"/><path d="M6 10 l8 2 M7 12 l7 -2" stroke="#7A3A5A" stroke-width="1.2"/>`,
 pasty:`<path d="M2 14 Q10 2 18 14z" fill="#D8A85A"/><path d="M4 13 Q10 6 16 13" stroke="#B8823A" fill="none" stroke-dasharray="1.5 1.5"/>`,
 supper:`<ellipse cx="10" cy="13" rx="8" ry="3.5" fill="#E8E2D2"/><path d="M4 12 Q9 8 14 12 Q9 15 4 12z M14 12 l3 -2 v4z" fill="#C89A6A"/>`};
const fishSvg=(b,d)=>`<path d="M2 10 Q8 4 14 10 Q8 16 2 10z" fill="${b}"/><path d="M14 10 L18 6 L18 14z" fill="${d}"/><circle cx="5" cy="9.3" r="1" fill="#222"/>`;
Object.assign(NEWICON,{trout:fishSvg('#B89A6A','#8A6A4A'),perch:fishSvg('#9AB86A','#D87A3A'),pike:fishSvg('#6E8A5A','#4E6A3E'),eel:`<path d="M2 12 Q6 6 10 11 T18 9" stroke="#5A5A4A" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="16.5" cy="8.6" r=".8" fill="#ddd"/>`,carp:fishSvg('#F2B84A','#E0902A')});
{const _is=iconSvg;iconSvg=function(k){return _is(k)||NEWICON[k]||''}}""")
rep("seeds:{turnip:6,carrot:0,pumpkin:4,golden:0}","seeds:{turnip:6,carrot:0,pumpkin:4,golden:0,leek:0,kale:0,garlic:0,onion:0,pea:0}")
rep("const GOLDM={Orange:","""Object.assign(CROPM,{leek:'cr_Carrot_',kale:'cr_Pumpkin_',garlic:'cr_Beet_',onion:'cr_Beet_',pea:'cr_Carrot_'});
Object.assign(CROPH,{leek:[.3,.5,.78],kale:[.22,.32,.4],garlic:[.3,.42,.5],onion:[.3,.42,.52],pea:[.3,.48,.7]});
Object.assign(CROPMAT,{leek:{LightOrange:'#F0ECD8',Green:'#6E9A4A'},kale:{Orange:'#3E6A4A',Green:'#4E7A5A'},garlic:{DarkRed:'#ECE4D2',DarkGreen:'#7A9A5A'},onion:{DarkRed:'#C88A3E',DarkGreen:'#6E9A3E'},pea:{LightOrange:'#9AC85A',Green:'#7FC25A'}});
const GOLDM={Orange:""")
rep("{label:'Out of seeds. Buy more at the crate',none:true}","{label:noSeedTxt(),none:true}")
# axe and pickaxe tiers
c=s.count("(S.axe>1?2:3)");assert c>=1,c;s=s.replace("(S.axe>1?2:3)","(S.axe>2?1:S.axe>1?2:3)")
rep("RKD[r.kind].hp-(S.skill.mine.lv>=5?1:0)","RKD[r.kind].hp-(S.skill.mine.lv>=5?1:0)-(S.pickT>1?1:0)")
rep("const JTOTAL=","let JTOTAL=")
rep("const i=b.dataset.i;\n if(i==='can')","const i=b.dataset.i;if(i===undefined)return;\n if(i==='can')")
rep("function bagValue(){let v=0;for(const k in ITEMS)v+=","function bagValue(){let v=0;for(const k in ITEMS)if(!ITEMS[k].keep)v+=")
rep("if(v){for(const k in ITEMS)S[k]=0;","if(v){for(const k in ITEMS)if(!ITEMS[k].keep)S[k]=0;")
rep("if(T.kind==='board'){openBoard();return}","if(T.kind==='board'){openBoard();return}if(T.kind==='cook'){openCook();return}if(T.kind==='fish'){fishStart();return}")
# fishing keys
rep("if(S.dlg==='talk'){if(k==='escape')","if(S.dlg==='fish'){e.preventDefault();if(k==='escape')fishEnd();else if(k===' '||k==='enter'||k===BIND.use)fishPress();return}if(S.dlg==='talk'){if(k==='escape')")
rep("window.__game={CHARTER,","window.__game={RECIPES,cookIt,eatIt,fishStart,fishPress,fishEnd,FISHS,CSEA,openDlg,TOOLSHOP,inSeason,noSeedTxt,bankSpot,tiles,tileAction,renderShop,eatBest,drawTile,FI:()=>FI,"+"\nCHARTER,")
s=s.replace("window.__game={RECIPES,",open('/home/user/patch/p22_act.js').read()+"\nwindow.__game={RECIPES,",1)
open(P,'w').write(s);print('p22 ok')
