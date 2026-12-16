p='/home/user/demo/index.html';s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)
rep("""hand:'<path d="M14 34 v-12 q0 -3 3 -3 v-6 q0 -3 3 -3 t3 3 v4 q0 -3 3 -3 t3 3 v2 q0 -3 3 -3 t3 3 v10 q0 8 -9 8 h-4 q-8 0 -8 -4z" fill="#E9BE98"/>'};""",
"""hand:'<path d="M14 34 v-12 q0 -3 3 -3 v-6 q0 -3 3 -3 t3 3 v4 q0 -3 3 -3 t3 3 v2 q0 -3 3 -3 t3 3 v10 q0 8 -9 8 h-4 q-8 0 -8 -4z" fill="#E9BE98"/>',
pick:'<path d="M11 37 L29 12" stroke="#8B5A3A" stroke-width="4.5" stroke-linecap="round"/><path d="M12 11 Q24 3 38 16 Q27 10 16 15 Z" fill="#B9C4C6"/><path d="M14 12 Q24 6 33 12" stroke="#E8F0F2" stroke-width="2" fill="none"/>',
sword:'<path d="M37 6 L38 13 L19 31 L14 26 Z" fill="#D8E0E2"/><path d="M37 6 L19 24" stroke="#F4F8FA" stroke-width="2"/><path d="M10 23 L22 35" stroke="#C9A24A" stroke-width="4.5" stroke-linecap="round"/><path d="M8 37 L15 30" stroke="#6E4A2E" stroke-width="5" stroke-linecap="round"/>'};
// pixel-art icons: each svg is redrawn on a 16 by 16 grid with a dark outline once the page loads (see pixelIcons below)
const PIX={},SEEDCOL={turnip:'#D9C6E6',carrot:'#EE8A2C',pumpkin:'#E07B2A',golden:'#F6D24A'};
const pxImg=(k,S)=>`<img class="px" src="${PIX[k]}" width="${S}" height="${S}" alt="" draggable="false">`;
const seedSvg=k=>`<path d="M11 13 h22 l2 24 h-26 z" fill="#D9B660"/><path d="M11 13 l4 -5 h14 l4 5z" fill="#B8923E"/><circle cx="22" cy="26" r="6" fill="${SEEDCOL[k]||'#E07B2A'}"/>`;
function toolIcon(id){const sk=S.seedSel||'turnip',k='t_'+(id==='seeds'?'seeds_'+sk:id);return PIX[k]?pxImg(k,48):`<svg width="40" height="40" viewBox="0 0 44 44" aria-hidden="true">${id==='seeds'?seedSvg(sk):ICON[id]}</svg>`}
function renderHot(){hot.innerHTML=TOOLS.map((t,i)=>`<button data-i="${i}" aria-label="${t.name}"${i===6&&!S.sword?' hidden':''}>${toolIcon(t.id)}<small>${i+1}</small><em id="cnt${i}"></em></button>`).join('');[...hot.children].forEach((b,k)=>b.classList.toggle('on',k===S.tool));if(typeof hud==='function'&&S.seeds)hud()}""")
rep("""hot.innerHTML=TOOLS.map((t,i)=>`<button data-i="${i}" aria-label="${t.name}"><svg width="40" height="40" viewBox="0 0 44 44" aria-hidden="true">${ICON[t.id]}</svg><small>${i+1}</small><em id="cnt${i}"></em></button>`).join('');""","""renderHot();""")
# icons for new items, and pixel images when ready
rep("""function icon(k,sz=18){const s=`<svg width="${sz}" height="${sz}" viewBox="0 0 20 20" aria-hidden="true">`;let b='';""","""function icon(k,sz=18){if(PIX[k])return pxImg(k,sz<24?16:sz<40?32:48);return `<svg width="${sz}" height="${sz}" viewBox="0 0 20 20" aria-hidden="true">${iconSvg(k)}</svg>`}
function iconSvg(k){let b='';""")
rep("""else if(k==='seed')b=`<ellipse cx="10" cy="11" rx="4.5" ry="6.5" fill="#F6D24A"/><path d="M10 5v12" stroke="#C89A2A"/><circle cx="8" cy="8" r="1.2" fill="#fff9"/>`;
 return s+b+'</svg>'}""","""else if(k==='seed')b=`<ellipse cx="10" cy="11" rx="4.5" ry="6.5" fill="#F6D24A"/><path d="M10 5v12" stroke="#C89A2A"/><circle cx="8" cy="8" r="1.2" fill="#fff9"/>`;
 else if(k==='stone')b=`<path d="M2 15 L5 7 L11 4 L17 8 L18 15 L10 18z" fill="#A8A098"/><path d="M5 7 L11 4 L13 9 L7 11z" fill="#CFC8BC"/><path d="M10 18 L18 15 L17 12 L11 14z" fill="#857D74"/>`;
 else if(k==='copper')b=`<path d="M2 16 L4 10 L10 8 L17 11 L16 17z" fill="#8E867C"/><path d="M6 11 L9 3 L12 11z" fill="#E8925A"/><path d="M11 12 L15 5 L17 13z" fill="#C8662A"/><path d="M8 5 L9 3 L10 7z" fill="#FFD0A0"/>`;
 else if(k==='gold')b=`<path d="M3 13 L6 7 L13 6 L17 10 L14 15 L7 16z" fill="#F6D24A"/><path d="M6 7 L13 6 L12 9 L8 10z" fill="#FFF3A8"/><path d="M7 16 L14 15 L13 12 L8 13z" fill="#C89A2A"/>`;
 else if(k==='geode')b=`<circle cx="10" cy="10" r="7.5" fill="#8E867C"/><circle cx="10" cy="10" r="4.8" fill="#9A5AC8"/><path d="M10 5.5 L12.5 10 L10 14.5 L7.5 10z" fill="#E8C8FF"/>`;
 else if(k==='milk')b=`<path d="M6 6 h8 v2 q2 2 2 5 v5 h-12 v-5 q0 -3 2 -5z" fill="#F4F0E6"/><rect x="6" y="2" width="8" height="4" fill="#C89A6A"/><rect x="4" y="12" width="12" height="3" fill="#7AA6C8"/>`;
 else if(k==='wool')b=`<circle cx="7" cy="11" r="4.5" fill="#E8DCC8"/><circle cx="12.5" cy="8.5" r="5" fill="#F6EEE0"/><circle cx="13" cy="13.5" r="4" fill="#D8CAB0"/>`;
 else if(k==='coin')b=`<circle cx="10" cy="10" r="8" fill="#F3B85A"/><circle cx="10" cy="10" r="5" fill="none" stroke="#B9782C" stroke-width="1.6"/><path d="M8 7 h3" stroke="#FFF0C0" stroke-width="1.6"/>`;
 else if(k==='bolt')b=`<path d="M12 1 L3 11 h6 l-2 8 l10 -11 h-6z" fill="#E6DA6A"/>`;
 else if(k==='pile')b=`<rect x="1" y="11" width="18" height="7" rx="3" fill="#A0704A"/><rect x="3" y="3" width="16" height="7" rx="3" fill="#C08A5A"/><circle cx="3.6" cy="14.5" r="2.6" fill="#E8C9A0"/><circle cx="5.6" cy="6.5" r="2.6" fill="#E8C9A0"/>`;
 else if(k==='heartp')b=`<path d="M10 17 L3 10 Q1 6 4 4 Q7 2 10 6 Q13 2 16 4 Q19 6 17 10z" fill="#FF7A9A"/><path d="M5 6 Q6 5 7 6" stroke="#FFD0DC" stroke-width="1.5" fill="none"/>`;
 return b}
// redraw an svg on a small grid: hard alpha, a few colour steps, light top and dark bottom edges, and a 1px outline
function pixelate(inner,vb,n=16){return new Promise(res=>{try{const img=new Image();img.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.drawImage(img,1,1,n-2,n-2);
  const d=x.getImageData(0,0,n,n),p=d.data,op=i=>i>=0&&p[i*4+3]>120,o=new Uint8ClampedArray(p.length);const q=v=>Math.max(0,Math.min(255,Math.round(v/20)*20));
  for(let y=0;y<n;y++)for(let X=0;X<n;X++){const i=y*n+X,j=i*4;
   if(op(i)){let k=1;if(y===0||!op(i-n))k=1.16;else if(y===n-1||!op(i+n))k=.78;o[j]=q(p[j]*k);o[j+1]=q(p[j+1]*k);o[j+2]=q(p[j+2]*k);o[j+3]=255}
   else if((X>0&&op(i-1))||(X<n-1&&op(i+1))||(y>0&&op(i-n))||(y<n-1&&op(i+n))){o[j]=36;o[j+1]=22;o[j+2]=16;o[j+3]=255}}
  d.data.set(o);x.putImageData(d,0,0);res(c.toDataURL())}catch(e){res(null)}};img.onerror=()=>res(null);
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${n-2}" height="${n-2}" viewBox="0 0 ${vb} ${vb}">${inner}</svg>`)}catch(e){res(null)}})}""")
open(p,'w').write(s);print('ok')
