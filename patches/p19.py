P='/home/user/demo/index.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
# ---- start card ----
rep("Winter comes on day 15, so stack 25 logs on the woodpile before then.</p>",
    "Over three seasons, work through the lord’s charter: wood for winter, the mill, the tithe, and a basket for the Spring Fair on day 42.</p>")
# ---- css ----
i=s.find("</style>");s=s[:i]+"""#charter{position:static;padding:8px 12px;background:rgba(52,34,25,.62);border-radius:14px;pointer-events:auto;cursor:pointer;color:var(--cream)}
#charter h4{margin:0 0 5px;font-size:14px;display:flex;justify-content:space-between}#charter h4 span{color:var(--amber)}
#charter.min .dl{display:none}#charter.min h4{margin:0}#charter small{color:var(--muted);font-size:11px}
.dl.miss{color:#C98A78}.dl.miss span{text-decoration:line-through}
#bdCh .ord{border:1px solid rgba(242,194,90,.55);background:rgba(242,194,90,.12)}
.chl{list-style:none;padding:0;margin:6px 0 10px;text-align:left;font-size:14px}.chl li{padding:2px 0}.chl li.ok{color:#8FD18A}.chl li.no{color:#C98A78}
.chh{margin:10px 0 0;font-weight:600;color:var(--amber);text-align:left}
"""+s[i:]
rep('<div id="side"><div id="cal"></div><div id="daily"></div></div>','<div id="side"><div id="cal"></div><div id="charter"></div><div id="daily"></div></div>')
rep('<div id="bdList"></div>','<div id="bdCh"></div><div id="bdList"></div>')
# ---- snow on every lit material: one shared uniform, set before anything compiles ----
rep("const C=h=>new THREE.Color(h).convertSRGBToLinear();",
"""const C=h=>new THREE.Color(h).convertSRGBToLinear();
const SNOWU=new THREE.Vector4(0,1,0,0);SNOWU.clone=function(){return this};
['standard','physical'].forEach(k=>{if(THREE.ShaderLib[k])THREE.ShaderLib[k].uniforms.uSnowU={value:SNOWU}});
THREE.ShaderChunk.lights_physical_pars_fragment='uniform vec4 uSnowU;\\n'+THREE.ShaderChunk.lights_physical_pars_fragment;
THREE.ShaderChunk.lights_physical_fragment='#ifndef NOSNOW\\nif(uSnowU.w>.001){float snw=uSnowU.w*smoothstep(.28,.72,dot(normal,uSnowU.xyz));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.93),snw);}\\n#endif\\n'+THREE.ShaderChunk.lights_physical_fragment;
function nosnow(m){(Array.isArray(m)?m:[m]).forEach(x=>{if(x)x.defines=Object.assign({},x.defines,{NOSNOW:''})})}""")
rep("function rigged(n){const o=mclone(n);o.traverse(c=>{if(c.isMesh){","function rigged(n){const o=mclone(n);o.traverse(c=>{if(c.isMesh){nosnow(c.material);")
rep("water.rotation.x=-Math.PI/2;","nosnow(water.material);water.rotation.x=-Math.PI/2;")
# ---- seasons in the hud ----
rep("S.day>AUTUMN_DAYS?'Winter':'Autumn'","seasonName(S.day)",2)
rep("(S.day<=AUTUMN_DAYS?` · winter in ${AUTUMN_DAYS+1-S.day}`:'')","nextSeasonTxt()")
rep("const wx=S.weather==='rain'?'Rain':","const wx=S.weather==='snow'?'Snow':S.weather==='rain'?'Rain':")
rep("if(S.weather==='rain')a.push('Rain today');","if(S.weather==='snow')a.push('Snow today');else if(S.weather==='rain')a.push('Rain today');")
rep("coldNeed=d=>d>AUTUMN_DAYS?4:","coldNeed=d=>d>34?1:d>28?2:d>AUTUMN_DAYS?4:")
rep("function winterCheck(){if(S.day<=AUTUMN_DAYS||S.winterShown)return;","function winterCheck(){seasonCheck()}\nfunction oldWinterCheck(){if(S.day<=AUTUMN_DAYS||S.winterShown)return;")
rep("if(t.type==='golden'){","if(t.type==='golden'){S.goldGrown=true;")
rep("if(GOBS.every(g=>!g.alive)){S.gobClear=S.day;","if(GOBS.every(g=>!g.alive)){S.gobClear=S.day;S.mineCleared=true;")
rep("function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;const time=now/1000;",
    "function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;const time=now/1000;if(window.__fh)window.__fh(dt,time);")
rep("window.__game={saveGame,","window.__game={CHARTER,seasonCheck,charterTick,showFinale,SNOWU,snowState:()=>SNV,saveGame,")
s=s.replace("window.__game={CHARTER,",open('/home/user/patch/p19_arc.js').read()+"\nwindow.__game={CHARTER,",1)
open(P,'w').write(s)
print('p19 ok')
