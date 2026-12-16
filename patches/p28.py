P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# start over: a button in settings and a confirm dialog
rep('<button id="tutSkip2">Skip the tutorial</button><button class="close" id="setClose">Close</button></div>',
 '<button id="tutSkip2">Skip the tutorial</button><button id="resetBtn" class="danger">Start over from day 1</button><button class="close" id="setClose">Close</button></div>')
rep('<div id="sleepq" class="p dlg"','''<div id="resetq" class="p dlg" role="dialog" aria-label="Start over?"><h2>Start over?</h2><p>This wipes your farm, money, friendships and story, and starts a new game on day 1. Your settings and controls stay as they are. It can’t be undone.</p><div class="row2"><button class="close" id="rqNo">Keep playing</button><button id="rqYes" class="danger">Start over</button></div></div>
<div id="sleepq" class="p dlg"''')
i=s.find("</style>");s=s[:i]+"button.danger{background:#9A3A2A!important;color:#FFF1E6!important}\n"+s[i:]
# controller: talk gift (Square), fishing (Cross / Circle), bag (L2), map (touchpad or Create), eat (R3)
rep("else if(S.dlg){if(S.dlg==='talk'){if(press(0)||press(7))talkNext();else if(press(1))closeDlg()}",
 "else if(S.dlg){if(S.dlg==='talk'){if(press(0)||press(7))talkNext();else if(press(2)&&window.__padGift)window.__padGift();else if(press(1))closeDlg()}else if(S.dlg==='fish'){if(press(0)||press(7))fishPress();else if(press(1))fishEnd()}else if((S.dlg==='bag'&&press(6))||(S.dlg==='map'&&(press(17)||press(8))))closeDlg();")
rep("if(press(3))openDlg('journal');if(press(9))openDlg('settings')}",
 "if(press(3))openDlg('journal');if(press(9))openDlg('settings');if(press(6)&&window.__padBag)window.__padBag();if((press(17)||press(8))&&window.__padMap)window.__padMap();if(press(11)&&window.__padEat)window.__padEat()}")
rep("Controller on: left stick to move, Cross to use, L1 and R1 to switch tools, Triangle for the journal, Options for settings',5)",
 "Controller on: left stick to move, Cross to use, L1 and R1 to switch tools, L2 for the bag, touchpad for the map, R3 to eat, Triangle for the journal, Options for settings',6)")
act=r"""
// ===== p28: start over, and controller hooks for the newer screens =====
$('resetBtn').onclick=()=>openDlg('resetq');$('rqNo').onclick=closeDlg;
{const _sg=saveGame;saveGame=function(...a){if(window.__noSave)return false;return _sg.apply(this,a)}}
$('rqYes').onclick=()=>{window.__noSave=true;try{localStorage.removeItem(SAVEK)}catch(e){}running=false;try{sessionStorage.setItem('demesne_fresh','1')}catch(e){}location.reload()};
// after a reset, skip the title screen's Continue and go straight into a new game
try{if(!window.process&&sessionStorage.getItem('demesne_fresh')){sessionStorage.removeItem('demesne_fresh');const tryGo=()=>{const go=$('go');if(go&&!go.disabled&&go.offsetParent!==null&&!running)go.click();else if(!running)setTimeout(tryGo,300)};setTimeout(tryGo,600)}}catch(e){}
window.__padGift=()=>{const b=$('tkGift');if(b&&!b.disabled&&b.offsetParent!==null)(b.click?b.click():b.onclick&&b.onclick())};
window.__padBag=()=>openBag();window.__padMap=()=>openMap();window.__padEat=()=>eatBest();
"""
rep("window.__game={openMap,","window.__game={resetQ:()=>openDlg('resetq'),\nopenMap,")
s=s.replace("window.__game={resetQ:",act+"\nwindow.__game={resetQ:",1)
open(P,'w').write(s);print('p28 ok')
