vec3 tx(vec2 u){return texture2D(tP,u).rgb;}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 sat(vec3 c,float s){float l=lum(c);return mix(vec3(l),c,s);}
vec3 blur(vec2 u,float r){vec3 g=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785398;g+=tx(u+vec2(cos(a),sin(a))*r/lres);}return g/8.;}
float edge(vec2 u,float r){vec2 p=r/lres;float a=lum(tx(u+vec2(-p.x,p.y))),b=lum(tx(u+vec2(0.,p.y))),c=lum(tx(u+p)),d=lum(tx(u-vec2(p.x,0.))),f=lum(tx(u+vec2(p.x,0.))),g=lum(tx(u-p)),h=lum(tx(u-vec2(0.,p.y))),k=lum(tx(u+vec2(p.x,-p.y)));
 float gx=-a-2.*d-g+c+2.*f+k,gy=-a-2.*b-c+g+2.*h+k;return sqrt(gx*gx+gy*gy);}
float bayer(vec2 p){vec2 q=mod(floor(p),4.);return (q.x==0.?(q.y==0.?0.:q.y==1.?12.:q.y==2.?3.:15.):q.x==1.?(q.y==0.?8.:q.y==1.?4.:q.y==2.?11.:7.):q.x==2.?(q.y==0.?2.:q.y==1.?14.:q.y==2.?1.:13.):(q.y==0.?10.:q.y==1.?6.:q.y==2.?9.:5.))/16.-.5;}
vec3 PAL(int i){
 if(i==0)return vec3(.13,.10,.12);if(i==1)return vec3(.27,.19,.17);if(i==2)return vec3(.45,.29,.20);if(i==3)return vec3(.66,.45,.28);
 if(i==4)return vec3(.86,.67,.42);if(i==5)return vec3(.98,.88,.66);if(i==6)return vec3(.12,.20,.16);if(i==7)return vec3(.20,.34,.20);
 if(i==8)return vec3(.35,.50,.22);if(i==9)return vec3(.56,.66,.27);if(i==10)return vec3(.78,.80,.40);if(i==11)return vec3(.56,.38,.26);
 if(i==12)return vec3(.78,.42,.24);if(i==13)return vec3(.95,.62,.25);if(i==14)return vec3(.20,.27,.38);if(i==15)return vec3(.33,.48,.58);
 if(i==16)return vec3(.55,.72,.76);if(i==17)return vec3(.38,.26,.20);if(i==18)return vec3(.64,.27,.20);return vec3(.93,.93,.84);}
vec3 nearestPal(vec3 c){float bd=9.;vec3 b=c;for(int i=0;i<20;i++){vec3 p=PAL(i);vec3 e=(c-p)*vec3(1.,1.25,.8);float d=dot(e,e);if(d<bd){bd=d;b=p;}}return b;}
void main(){vec3 o;vec2 d=vUv-.5;float r2=dot(d,d);
 if(mode<.5){vec2 ip=floor(vUv*lres)+.5;o=tx(ip/lres)*1.04;o*=1.-.22*r2;}
 else if(mode<1.5){ // harvest palette: colourful 20-colour palette, light dither, finer pixels
  vec2 ip=floor(vUv*lres)+.5;vec3 c=sat(tx(ip/lres),1.02);c+=bayer(vUv*lres)*.07;o=nearestPal(clamp(c,0.,1.));o*=1.-.18*r2;}
 else if(mode<2.5){ // golden glow
  vec3 c=tx(vUv);vec3 g=blur(vUv,3.)*.5+blur(vUv,7.)*.5;vec3 bl=max(g-.58,0.);
  o=c+bl*vec3(1.05,.88,.6)*.6;o=mix(o,g,.12);o=sat(o,1.12);o*=vec3(1.04,1.,.92);o+=vec3(.04,.025,.0)*(1.-lum(o));
  o=o/(1.+.18*o);o*=1.08;o*=1.-.5*smoothstep(.05,.45,r2);}
 else if(mode<3.5){ // watercolour
  vec2 pp=gl_FragCoord.xy/max(1.,dpx*.5);float gr=h1(floor(pp))*.5+h1(floor(pp/3.))*.3+h1(floor(pp/9.))*.2;
  vec2 wv=vec2(sin(vUv.y*40.+gr*2.),cos(vUv.x*36.))*.6/lres;vec3 c=tx(vUv+wv);vec3 b=blur(vUv+wv,2.2);c=mix(c,b,.45);
  c=floor(c*7.+.5+(gr-.5)*.6)/7.;c=mix(c,sat(c,1.1),.5);float e=edge(vUv,1.6);
  vec3 paper=vec3(.97,.94,.86);c=mix(c,paper,.05+.06*(1.-gr));c=sat(c,1.12);c*=1.-smoothstep(.15,.5,e)*.28;c*=.95+.09*gr;
  o=mix(c,paper,smoothstep(.16,.4,r2)*.6);}
 else if(mode<4.5){ // ink and wash
  vec3 c=blur(vUv,1.2)*.5+tx(vUv)*.5;float l=lum(c);vec3 fl=floor(sat(c,1.05)*5.+.5)/5.;fl=mix(fl,c,.35);
  float e=edge(vUv,1.);float ink=smoothstep(.12,.32,e);vec3 paper=vec3(.96,.92,.82);fl=mix(fl,fl*paper*1.05,.3);
  float hatch=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/max(3.,dpx*2.)))*(1.-smoothstep(.12,.32,l));
  fl=fl*1.12+.04;o=mix(fl,vec3(.16,.11,.09),max(ink*.9,hatch*.28));o*=1.-.25*r2;}
 else if(mode<5.5){ // illuminated manuscript
  vec2 pp=gl_FragCoord.xy/max(1.,dpx*.5);float gr=h1(floor(pp/2.))*.6+h1(floor(pp/7.))*.4;
  vec3 c=tx(vUv);float l=lum(c);vec3 parch=vec3(.93,.86,.68);vec3 m=mix(sat(c,.9),c*parch*1.15,.35);
  vec3 gold=vec3(1.,.78,.32);m=mix(m,gold*(.85+.3*l),smoothstep(.7,.95,l)*.55);
  float e=edge(vUv,1.2);m=mix(m,vec3(.24,.13,.08),smoothstep(.25,.55,e)*.8);m*=.94+.08*gr;
  vec2 ap=vec2(lres.x/lres.y,1.);vec2 q=abs(d)*ap*2.;float bx=max(q.x-(ap.x-.07),q.y-.93);
  float bd=smoothstep(0.,.004,bx+.03);float inner=smoothstep(.0,.004,bx+.045)-bd;
  vec2 sp=vUv*lres/14.;vec2 cf=fract(sp)-.5;float dot_=1.-smoothstep(.12,.2,length(cf));
  vec3 bcol=mix(vec3(.55,.12,.10),vec3(.14,.2,.46),step(.5,fract((floor(sp.x)+floor(sp.y))*.5)));bcol=mix(bcol,gold,dot_*.9);
  o=mix(m,bcol*(.9+.1*gr),bd);o=mix(o,gold*.95,inner*.9);o*=1.-.25*r2;}
 else{ // tilt-shift miniature
  float f=smoothstep(.05,.42,abs(vUv.y-.52)*1.6);vec3 c=tx(vUv);vec3 b=blur(vUv,2.5*f+.01)*.5+blur(vUv,5.5*f+.01)*.5;c=mix(c,b,f);
  c=sat(c,1.35);c=(c-.5)*1.08+.5;c*=vec3(1.03,1.01,.97);o=c*(1.-.4*smoothstep(.06,.4,r2));}
 gl_FragColor=vec4(o,1.);}
