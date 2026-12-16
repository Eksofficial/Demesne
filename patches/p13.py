P='/home/user/demo/index.html'
s=open('/home/user/demo/index_v15.html').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:80],c);s=s.replace(a,b)
i=s.find("const FX=[");j=s.find("];",i)+2
s=s[:i]+"""const FX=[{n:'Crisp pixels',d:'Clean, sharp pixel art with no scanlines',pix:0,snap:1,pal:0,tilt:0,sat:1,vig:.22,dith:1},
 {n:'Miniature',d:'Blurred edges and rich colour, like a tiny model village',pix:1.15,snap:0,pal:0,tilt:1,sat:1.35,vig:.4,dith:0},
 {n:'Harvest palette',d:'Finer pixels in a rich, hand-picked palette of warm colours',pix:1.7,snap:1,pal:1,tilt:0,sat:1.02,vig:.18,dith:0},
 {n:'Harvest miniature',d:'The warm palette, with the model-village blur at the top and bottom',pix:1.6,snap:1,pal:1,tilt:1,sat:1.1,vig:.35,dith:0},
 {n:'Pixel diorama',d:'Big crisp pixels with the model-village blur and stronger colour',pix:0,snap:1,pal:0,tilt:1,sat:1.3,vig:.35,dith:1},
 {n:'Chunky harvest',d:'Big crisp pixels in the warm palette, like an old game cartridge',pix:2.6,snap:1,pal:1,tilt:0,sat:1.05,vig:.22,dith:0},
 {n:'Toy village',d:'All three together: crisp pixels, warm palette and a soft model-village blur',pix:2.1,snap:1,pal:.85,tilt:.85,sat:1.25,vig:.35,dith:0},
 {n:'Soft harvest',d:'A light touch of the warm palette on smooth, detailed colour',pix:1.3,snap:0,pal:.45,tilt:.5,sat:1.15,vig:.3,dith:0}];"""+s[j:]
rep("if(s.fxv===2&&s.fx>=0","if(s.fxv===3&&s.fx>=0")
rep("fx:CFG.fx,fxv:2,","fx:CFG.fx,fxv:3,")
rep("crt.uniforms.mode.value=i;post.uniforms.dith.value=i===0?1:0;",
    "crt.uniforms.mode.value=i;const P=FX[i];crt.uniforms.snap.value=P.snap;crt.uniforms.pal.value=P.pal;crt.uniforms.tilt.value=P.tilt;crt.uniforms.satv.value=P.sat;crt.uniforms.vig.value=P.vig;post.uniforms.dith.value=P.dith;")
rep("PIX=[0,1.7,1.2,1.3,1.45,1.4,1.15][FXMODE|0]||","PIX=(FX[FXMODE|0]||FX[0]).pix||")
rep("mode:{value:0},tm:{value:0}},","mode:{value:0},tm:{value:0},snap:{value:1},pal:{value:0},tilt:{value:0},satv:{value:1},vig:{value:.22}},")
rep("uniform float mode;uniform float tm;varying vec2 vUv;","uniform float mode;uniform float tm;uniform float snap;uniform float pal;uniform float tilt;uniform float satv;uniform float vig;varying vec2 vUv;")
a=s.find("vec3 tx(vec2 u){return texture2D(tP,u).rgb;}");b=s.find("gl_FragColor=vec4(o,1.);}",a)+len("gl_FragColor=vec4(o,1.);}")
assert a>0 and b>a
s=s[:a]+open('/home/user/patch/p13_main.glsl').read().strip()+s[b:]
open(P,'w').write(s);print('p13 ok')
s=open(P).read()
rep("const FX=[{n:'Crisp pixels'","var FX=[{n:'Crisp pixels'")
rep("PIX=(FX[FXMODE|0]||FX[0]).pix||","PIX=((FX&&FX[FXMODE|0])||{}).pix||")
open(P,'w').write(s);print('p13b ok')
s=open(P).read()
rep("pal:0,tilt:1,sat:1.3,vig:.35,dith:1}","pal:0,tilt:.55,sat:1.3,vig:.35,dith:1}")
rep("pal:.85,tilt:.85,sat:1.25","pal:.85,tilt:.6,sat:1.25")
rep("pal:1,tilt:1,sat:1.1,vig:.35","pal:1,tilt:.85,sat:1.22,vig:.35")
# camera: closer and flatter
rep("const camOff=new THREE.Vector3(0,9.3,15.4)","const camOff=new THREE.Vector3(0,6.4,13.4)")
open(P,'w').write(s);print('p13c ok')
s=open(P).read()
# no farming once golden hour ends
rep("if(t){const a=tileAction(t);R_(Object.assign({kind:'tile',t},a))}",
    "if(t){if(S.min>=19.5*60||S.min<5*60)R_({label:'Too dark to work the field. It can wait until morning',none:true});else{const a=tileAction(t);R_(Object.assign({kind:'tile',t},a))}}")
open(P,'w').write(s);print('p13d ok')
s=open(P).read()
rep("banner('Golden hour','Until 7:30 pm, harvests and gathering can give extra, and animals love a fuss','#FFC060')",
    "banner('Golden hour','Until 7:30 pm, harvests and gathering can give extra. After that the field rests until morning','#FFC060')")
rep("if(goldenHour()&&running){if(S.goldDay!==S.day){",
    "if(running&&S.min>=19.5*60&&S.darkDay!==S.day){S.darkDay=S.day;toast('The light is gone. The field can wait until morning',3.5)}\n  if(goldenHour()&&running){if(S.goldDay!==S.day){")
open(P,'w').write(s);print('p13e ok')
