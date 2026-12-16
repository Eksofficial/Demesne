P='/home/user/demo/index.html'
s=open('/home/user/demo/index_v13.html').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:70],c);s=s.replace(a,b)
# effect list
i=s.find("const FX=[");j=s.find("];",i)+2
s=s[:i]+"""const FX=[{n:'Crisp pixels',d:'Clean, sharp pixel art with no scanlines'},
 {n:'Harvest palette',d:'Finer pixels in a rich, hand-picked palette of warm colours'},
 {n:'Golden glow',d:'Smooth and detailed, with warm light that blooms around bright things'},
 {n:'Watercolour',d:'Soft washes of colour that bleed together on textured paper'},
 {n:'Ink and wash',d:'Inked outlines over flat, painted colour, like a sketchbook'},
 {n:'Illuminated',d:'Parchment, ink and gold leaf, framed like a page from an old manuscript'},
 {n:'Miniature',d:'Blurred edges and rich colour, like a tiny model village'}];"""+s[j:]
# old saved choices pointed at the old list, so start everyone on Crisp pixels once
rep("if(s.fx>=0&&s.fx<FX.length)CFG.fx=s.fx|0","if(s.fxv===2&&s.fx>=0&&s.fx<FX.length)CFG.fx=s.fx|0")
rep("fx:CFG.fx,vol:CFG.vol,bind:BIND}","fx:CFG.fx,fxv:2,vol:CFG.vol,bind:BIND}")
rep("post.uniforms.dith.value=(i===2||i===5||i===6)?0:1;","post.uniforms.dith.value=i===0?1:0;")
rep("PIX=[0,0,1.35,2,2.3,1.6,3][FXMODE|0]||","PIX=[0,1.7,1.2,1.3,1.45,1.4,1.15][FXMODE|0]||")
# shader: keep h1, replace crtF + main
a=s.find("vec3 crtF(){");b=s.find("gl_FragColor=vec4(o,1.);}`});",a)+len("gl_FragColor=vec4(o,1.);}")
assert a>0 and b>a
s=s[:a]+open('/home/user/patch/p11_main.glsl').read().strip()+s[b:]
open(P,'w').write(s);print('p11 ok')
