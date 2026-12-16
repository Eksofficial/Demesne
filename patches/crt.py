p='/home/user/demo/index.html';s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt,(old[:80],s.count(old));s=s.replace(old,new)
# post pass: crisp pixels, dark outlines from depth, posterized colour with an ordered dither
i=s.index(" if(mx-mi>.08){vec2 dir=");j=s.index(" float l=lu(c);c=mix(vec3(l),c,1.06);",i)
s=s[:i]+""" // dark outline where something nearer sits next to this pixel (sprite-style edges)
 {float zn=min(min(vz(vUv+vec2(0.,px.y)),vz(vUv-vec2(0.,px.y))),min(vz(vUv+vec2(px.x,0.)),vz(vUv-vec2(px.x,0.))));
  float e=smoothstep(.10,.22,(z-zn)/max(z,1.));c=mix(c,c*vec3(.30,.24,.28),e*.85);}
"""+s[j:]
rep(" float l=lu(c);c=mix(vec3(l),c,1.06);"," float l=lu(c);c=mix(vec3(l),c,1.22);")
rep(" c+=(hh(vUv*res+fract(time))-.5)/255.;gl_FragColor=vec4(c,1.);}`});",
""" // posterize with a 4x4 ordered dither, like hand-made pixel art
 {vec2 q=mod(floor(vUv*res),4.);float b=mod(q.x*8.+q.y*4.+q.x*q.y*2.+q.y*q.y*1.,16.);
  float bm=(q.x==0.?(q.y==0.?0.:q.y==1.?12.:q.y==2.?3.:15.):q.x==1.?(q.y==0.?8.:q.y==1.?4.:q.y==2.?11.:7.):q.x==2.?(q.y==0.?2.:q.y==1.?14.:q.y==2.?1.:13.):(q.y==0.?10.:q.y==1.?6.:q.y==2.?9.:5.))/16.-.5;
  const float LV=14.;c=floor(clamp(c,0.,1.)*LV+.5+bm*.9)/LV;}
 gl_FragColor=vec4(c,1.);}`});
// CRT pass: each game pixel becomes a glowing cell with scanlines and a faint RGB mask
const rt2=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
const crt=new THREE.ShaderMaterial({toneMapped:false,depthTest:false,depthWrite:false,
 uniforms:{tP:{value:rt2.texture},lres:{value:new THREE.Vector2(4,4)},dpx:{value:1}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tP;uniform vec2 lres;uniform float dpx;varying vec2 vUv;
void main(){vec2 q=vUv*lres;vec2 cell=fract(q);vec2 ip=floor(q)+.5;
 vec3 c=texture2D(tP,ip/lres).rgb;
 vec3 h=texture2D(tP,vec2(q.x,ip.y)/lres).rgb;c=mix(c,h,.3);
 float l=dot(c,vec3(.299,.587,.114));
 float bw=mix(1.6,.9,l);float sy=exp(-pow((cell.y-.5)*2.,2.)*bw*1.6);float sx=exp(-pow((cell.x-.5)*2.,2.)*bw*.55);
 float cellv=mix(.42,1.,sy)*mix(.8,1.,sx);
 float m=mod(floor(gl_FragCoord.x/max(1.,dpx*.5)),3.);vec3 mask=vec3(m<.5?1.:.84,(m>.5&&m<1.5)?1.:.84,m>1.5?1.:.84);
 vec3 g=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785398;g+=texture2D(tP,(q+vec2(cos(a),sin(a))*1.7)/lres).rgb;}g/=8.;
 vec3 glow=max(g-.35,0.)*1.1;
 vec3 o=c*cellv*mask*1.32+glow*.55+g*.06;
 vec2 d=vUv-.5;o*=1.-.35*dot(d,d);
 gl_FragColor=vec4(o,1.);}`});
const cscene=new THREE.Scene();{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),crt);q.frustumCulled=false;cscene.add(q)}""")
# resize: chunky game pixels (~3 screen px), full-res canvas for the CRT pass
rep("function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);PIX=Math.max(1,Math.min(w,h)*dpr/820)/dpr;const W2=Math.ceil(w/PIX),H2=Math.ceil(h/PIX);\n renderer.setPixelRatio(1);renderer.setSize(W2,H2,false);rt.setSize(W2,H2);post.uniforms.res.value.set(W2,H2);",
 "function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);PIX=Math.min(3.2,Math.max(2,h/300));const W2=Math.ceil(w/PIX),H2=Math.ceil(h/PIX);\n renderer.setPixelRatio(1);renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);rt.setSize(W2,H2);rt2.setSize(W2,H2);post.uniforms.res.value.set(W2,H2);crt.uniforms.lres.value.set(W2,H2);crt.uniforms.dpx.value=PIX*dpr;")
rep("renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pscene,pcam);",
    "renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(rt2);renderer.render(pscene,pcam);renderer.setRenderTarget(null);renderer.render(cscene,pcam);")
open(p,'w').write(s);print('ok')
