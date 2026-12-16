let PIX=1;
const rt=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});rt.texture.encoding=THREE.sRGBEncoding;
rt.depthTexture=new THREE.DepthTexture();rt.depthTexture.type=THREE.UnsignedIntType;
const post=new THREE.ShaderMaterial({toneMapped:false,depthTest:false,depthWrite:false,
 uniforms:{tC:{value:rt.texture},tD:{value:rt.depthTexture},cameraNear:{value:.5},cameraFar:{value:200},res:{value:new THREE.Vector2(4,4)},time:{value:0},fogTop:{value:new THREE.Color()},fogBot:{value:new THREE.Color()},night:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`#include <packing>
uniform sampler2D tC;uniform sampler2D tD;uniform float cameraNear;uniform float cameraFar;uniform float time;uniform float night;uniform vec2 res;uniform vec3 fogTop;uniform vec3 fogBot;varying vec2 vUv;
float vz(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tD,uv).x,cameraNear,cameraFar);}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+1.),f.x),f.y);}
float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec2 px=1./res;vec3 c=texture2D(tC,vUv).rgb;float z=vz(vUv);
 vec3 cn=texture2D(tC,vUv+vec2(0.,px.y)).rgb,cs=texture2D(tC,vUv-vec2(0.,px.y)).rgb,ce=texture2D(tC,vUv+vec2(px.x,0.)).rgb,cw=texture2D(tC,vUv-vec2(px.x,0.)).rgb;
 float ln=lu(cn),ls=lu(cs),le=lu(ce),lw=lu(cw),lm=lu(c);float mx=max(max(ln,ls),max(max(le,lw),lm)),mi=min(min(ln,ls),min(min(le,lw),lm));
 if(mx-mi>.08){vec2 dir=normalize(vec2(-((ln+ls)-(le+lw)),((le+lw)-(ln+ls)))+1e-4)*px;dir=vec2(-((ln)-(ls)),(le)-(lw));dir=normalize(dir+1e-5)*px*.9;
  vec3 a=.5*(texture2D(tC,vUv+dir*.5).rgb+texture2D(tC,vUv-dir*.5).rgb);vec3 b=.5*a+.25*(texture2D(tC,vUv+dir*1.5).rgb+texture2D(tC,vUv-dir*1.5).rgb);
  float lb=lu(b);c=(lb<mi||lb>mx)?a:b;}
 vec3 bl=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.399;float r=(float(i)+1.)*2.2;bl+=max(texture2D(tC,vUv+vec2(cos(a),sin(a))*r*px).rgb-.78,0.);}
 c+=bl/12.*vec3(1.1,.82,.5)*1.8;
 float l=lu(c);c=mix(vec3(l),c,1.06);c=c*mix(vec3(1.),vec3(1.05,.99,.9),clamp(l,0.,1.))+vec3(.2,.13,.24)*.12*(1.-l)*(1.-l);
 float f=1.-exp(-max(0.,z-24.)/26.);f=max(f,.38*smoothstep(.6,1.,vUv.y));
 vec2 wp=vUv*vec2(res.x/res.y,1.)*2.6+vec2(time*.015,time*.004);float m=nn(wp)*.6+nn(wp*2.3+7.)*.4;
 float pa=clamp((m-.45)*2.2,0.,1.)*clamp((z-18.)/12.,0.,1.)*.5;f=clamp(f+pa*(1.-f),0.,.95);
 c=mix(c,mix(fogBot,fogTop,vUv.y),f);
 vec2 d=vUv-.5;c*=1.-.45*clamp(dot(d,d)-.08,0.,1.);
 c+=(hh(vUv*res+fract(time))-.5)/255.;gl_FragColor=vec4(c,1.);}`});
const pscene=new THREE.Scene(),pcam=new THREE.Camera();{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),post);q.frustumCulled=false;pscene.add(q)}
function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);PIX=Math.max(1,Math.min(w,h)*dpr/820)/dpr;const W2=Math.ceil(w/PIX),H2=Math.ceil(h/PIX);
 renderer.setPixelRatio(1);renderer.setSize(W2,H2,false);rt.setSize(W2,H2);post.uniforms.res.value.set(W2,H2);camera.aspect=w/h;const asp=w/h;camera.fov=asp<1.35?Math.min(72,2*Math.atan(Math.tan(27*Math.PI/180)/asp)*180/Math.PI):40;camera.updateProjectionMatrix()}
