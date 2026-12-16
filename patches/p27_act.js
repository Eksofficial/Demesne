// ===== p27: a parchment map of the demesne (M) with the places you have walked =====
const FOGC=2.5,FW=Math.ceil((PB.x1-PB.x0)/FOGC),FH=Math.ceil((PB.z1-PB.z0)/FOGC);
if(typeof S.fog!=='string'||S.fog.length!==FW*FH)S.fog='0'.repeat(FW*FH);
SAVEX.push({save(){},load(){if(typeof S.fog!=='string'||S.fog.length!==FW*FH)S.fog='0'.repeat(FW*FH)}});
let fogA=S.fog.split('');
function fogReveal(x,z,r=10){let ch=false;const c0=Math.floor((x-PB.x0)/FOGC),r0=Math.floor((z-PB.z0)/FOGC),n=Math.ceil(r/FOGC);
 for(let j=r0-n;j<=r0+n;j++)for(let i=c0-n;i<=c0+n;i++){if(i<0||j<0||i>=FW||j>=FH)continue;const cx=PB.x0+(i+.5)*FOGC,cz=PB.z0+(j+.5)*FOGC;if((cx-x)**2+(cz-z)**2>r*r)continue;const q=j*FW+i;if(fogA[q]!=='1'){fogA[q]='1';ch=true}}
 if(ch)S.fog=fogA.join('')}
// the home ground is known from the start
fogReveal(HOUSE.x,HOUSE.z,22);fogReveal(0,0,14);
{let ft=0;const _fh=window.__fh;window.__fh=(dt,t)=>{if(_fh)_fh(dt,t);ft-=dt;if(ft>0||!running)return;ft=.5;if(fogA.length!==S.fog.length)fogA=S.fog.split('');if(!(MFL&&MFL.f>1))fogReveal(player.position.x,player.position.z)}}
function drawMap(){const cv=$('mapCv');if(!cv)return;const W=cv.width,H=cv.height,c=cv.getContext('2d');if(!c||!c.fillRect||window.process)return;
 const pad=18,sx=(W-2*pad)/(PB.x1-PB.x0),sz=(H-2*pad)/(PB.z1-PB.z0),sc=Math.min(sx,sz),ox=(W-(PB.x1-PB.x0)*sc)/2,oz=(H-(PB.z1-PB.z0)*sc)/2;
 const X=x=>ox+(x-PB.x0)*sc,Z=z=>oz+(z-PB.z0)*sc;
 // parchment
 c.fillStyle='#E9D9B4';c.fillRect(0,0,W,H);const gr=c.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.75);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(110,70,30,.35)');c.fillStyle=gr;c.fillRect(0,0,W,H);
 // woods
 c.fillStyle='#B9C48E';c.fillRect(X(PB.x0),Z(PB.z0),(PB.x1-PB.x0)*sc,(PB.z1-PB.z0)*sc);
 const ell=(x,z,rx,rz,f)=>{c.beginPath();c.ellipse(X(x),Z(z),rx*sc,rz*sc,0,0,Math.PI*2);c.fillStyle=f;c.fill()};
 // clearings: farm, yard, village green, pen, quarry
 c.fillStyle='#D9CB98';c.fillRect(X(PX0-2),Z(PZ0-2),(COLS+4)*sc,(ROWS+4)*sc);ell(HOUSE.x+2,HOUSE.z+3,10,8,'#D9CB98');ell(VILL[0]?VILL[0].home.x:3,VILL[0]?VILL[0].home.z:-3,9,7,'#D9CB98');
 ell(PEN.x,PEN.z,4.6,6,'#CFC58E');c.fillStyle='#C9BBA0';c.fillRect(X(QUARRY.x0),Z(-26*WK),(27*WK-QUARRY.x0)*sc,(QUARRY.z1+26*WK)*sc);ell(MINE.x,MINE.z,9.4,7.4,'#A89C8C');
 // trees as little marks
 c.fillStyle='rgba(70,100,50,.55)';for(let i=0;i<choppable.length;i+=1){const t=choppable[i];if(!t.alive)continue;c.beginPath();c.arc(X(t.x),Z(t.z),Math.max(1.6,sc*.6),0,Math.PI*2);c.fill()}
 // the river
 c.strokeStyle='#6FA3B8';c.lineWidth=RW*2*sc;c.lineCap='round';c.beginPath();for(let z=PB.z0-4;z<=PB.z1+4;z+=1){const x=riverX(z);z===PB.z0-4?c.moveTo(X(x),Z(z)):c.lineTo(X(x),Z(z))}c.stroke();
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.stroke();
 // the bridge
 c.strokeStyle=S.bridge?'#7A5230':'rgba(122,82,48,.6)';c.lineWidth=Math.max(3,1.6*sc);c.setLineDash(S.bridge?[]:[4,4]);c.beginPath();c.moveTo(X(BX0),Z(BZ));c.lineTo(X(BX1),Z(BZ));c.stroke();c.setLineDash([]);
 // the plot rows
 c.strokeStyle='rgba(120,80,40,.55)';c.lineWidth=1;for(let j=0;j<=ROWS;j++){c.beginPath();c.moveTo(X(PX0),Z(PZ0+j));c.lineTo(X(PX0+COLS),Z(PZ0+j));c.stroke()}
 // buildings and places
 const icon=(x,z,kind)=>{const px=X(x),pz=Z(z);c.save();c.translate(px,pz);c.fillStyle='#7A3E2A';c.strokeStyle='#3E2414';c.lineWidth=1.4;
  if(kind==='house'){c.fillRect(-7,-3,14,9);c.strokeRect(-7,-3,14,9);c.beginPath();c.moveTo(-9,-3);c.lineTo(0,-10);c.lineTo(9,-3);c.closePath();c.fillStyle='#B8935A';c.fill();c.stroke()}
  else if(kind==='mill'){c.fillStyle='#8A6A4A';c.fillRect(-5,-6,10,12);c.strokeRect(-5,-6,10,12);c.strokeStyle='#3E2414';c.lineWidth=2;const a=S.mill>=4?performance.now()/900:0;for(let k=0;k<4;k++){c.beginPath();c.moveTo(0,-6);c.lineTo(Math.cos(a+k*Math.PI/2)*10,-6+Math.sin(a+k*Math.PI/2)*10);c.stroke()}}
  else if(kind==='mine'){c.fillStyle='#3E3430';c.beginPath();c.arc(0,2,7,Math.PI,0);c.fill();c.stroke()}
  else if(kind==='board'){c.fillStyle='#A8784C';c.fillRect(-5,-5,10,7);c.strokeRect(-5,-5,10,7);c.fillRect(-1,2,2,5)}
  else if(kind==='fire'){c.fillStyle='#E88A3A';c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(6,0,0,4);c.quadraticCurveTo(-6,0,0,-6);c.fill()}
  else if(kind==='pen'){c.strokeStyle='#6E5236';c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,4.2*sc,5.6*sc,0,0,Math.PI*2);c.stroke()}
  c.restore()};
 const label=(x,z,t,dy=14)=>{c.font='600 12px Fraunces, Georgia, serif';c.textAlign='center';c.fillStyle='rgba(233,217,180,.85)';const w=c.measureText(t).width;c.fillRect(X(x)-w/2-3,Z(z)+dy-10,w+6,13);c.fillStyle='#4A2E1A';c.fillText(t,X(x),Z(z)+dy)};
 icon(HOUSE.x,HOUSE.z,'house');label(HOUSE.x,HOUSE.z,'Your cottage');icon(FIRE.x,FIRE.z,'fire');icon(BOARD.x,BOARD.z,'board');label(BOARD.x,BOARD.z,'Market board');
 icon(PEN.x,PEN.z,'pen');label(PEN.x,PEN.z,'The pen',4);label(PX0+COLS/2,PZ0+ROWS/2,'Your field',4);
 icon(MILL.x,MILL.z,'mill');label(MILL.x,MILL.z,S.mill>=4?'The mill':'The old mill',18);icon(MINE.x,MINE.z,'mine');label(MINE.x,MINE.z,S.mineCleared?'The old mine':'The old mine (goblins!)',16);
 label((QUARRY.x0+27*WK)/2,(QUARRY.z1-26*WK)/2,'The quarry',4);label(riverX(BZ)+6,BZ,S.bridge?'':'Broken bridge',-8);
 // the stories you have noticed
 for(const t of TALES){if(!MYST.seen[t.k]&&!(MYST[t.k]>0))continue;const a=t.at();c.font='700 16px Georgia, serif';c.textAlign='center';c.fillStyle=MYST.open||MYST[t.k]>=3?'#3E6A3A':'#8A2A1A';c.fillText(MYST[t.k]>=3?'✓':'?',X(a.x),Z(a.z)+5)}
 // people
 for(const v of VILL){c.fillStyle='#E8B860';c.strokeStyle='#4A2E1A';c.lineWidth=1.2;c.beginPath();c.arc(X(v.g.position.x),Z(v.g.position.z),4,0,Math.PI*2);c.fill();c.stroke()}
 // fog over what you haven't walked
 c.fillStyle='#E2D2AA';for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){if(fogA[j*FW+i]==='1')continue;c.fillRect(Math.floor(X(PB.x0+i*FOGC))-.5,Math.floor(Z(PB.z0+j*FOGC))-.5,Math.ceil(FOGC*sc)+1,Math.ceil(FOGC*sc)+1)}
 // mountains round the edge
 c.fillStyle='#8C7F70';c.strokeStyle='#4E443A';c.lineWidth=1;const mt=(x,y,s)=>{c.beginPath();c.moveTo(x-s,y+s*.6);c.lineTo(x,y-s*.8);c.lineTo(x+s,y+s*.6);c.closePath();c.fill();c.stroke()};
 for(let x=X(PB.x0);x<=X(PB.x1);x+=22){mt(x,Z(PB.z0)-2,11);mt(x+11,Z(PB.z1)+4,9)}for(let z=Z(PB.z0);z<=Z(PB.z1);z+=22){mt(X(PB.x0)-3,z,10);mt(X(PB.x1)+3,z+11,10)}
 // you
 if(!(MFL&&MFL.f>1)){const px=X(player.position.x),pz=Z(player.position.z),a=player.rotation.y;c.save();c.translate(px,pz);c.rotate(-a);c.fillStyle='#C8442A';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,9);c.lineTo(6,-5);c.lineTo(0,-2);c.lineTo(-6,-5);c.closePath();c.stroke();c.fill();c.restore()}
 const seen=fogA.filter(q=>q==='1').length;$('mapSub').textContent=MFL&&MFL.f>1?`You are deep in the mine, on floor ${MFL.f}.`:`You have walked ${Math.round(seen/fogA.length*100)}% of the demesne. Places you haven’t been stay blank.`}
function openMap(){openDlg('map');drawMap()}
$('mapClose').onclick=closeDlg;$('bMap').onclick=()=>S.dlg==='map'?closeDlg():openMap();
if(!window.process)addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='m'&&!e.repeat&&running&&!S.boardOpen&&(!S.dlg||S.dlg==='map')){e.preventDefault();e.stopImmediatePropagation();S.dlg==='map'?closeDlg():openMap()}},true);
{const _fh=window.__fh;let mt=0;window.__fh=(dt,t)=>{if(_fh)_fh(dt,t);if(S.dlg!=='map')return;mt-=dt;if(mt>0)return;mt=.25;drawMap()}}
// test button: jump to the mine entrance, with the sword if you don't have it yet
{const b=$('bTest');if(b){b.title='Test: go to the mine entrance';b.setAttribute('aria-label','Test: go to the mine entrance and get the sword');
 b.innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 15 a7 7 0 0 1 14 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 2 v6 M6.5 5.5 L9 8 L11.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 b.onclick=()=>{if(!running||CINE.on)return;if(S.dlg)closeDlg();if(MFL&&MFL.f>1)leaveDeepNow();
  const x=MINE.x-11,z=MINE.z;player.position.set(x,hgt(x,z),z);player.rotation.y=Math.PI/2;S.act=null;
  let got=false;if(!S.sword){S.sword=true;got=true;renderHot()}
  S.energy=Math.max(S.energy,60);SND('whoosh');toast(got?'Test: at the mine entrance, with the sword (key 7)':'Test: at the mine entrance',2.6);hud();canvas.focus()}}}
