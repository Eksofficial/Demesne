vec3 tx(vec2 u){return texture2D(tP,u).rgb;}
vec3 smp(vec2 u){return snap>.5?tx((floor(u*lres)+.5)/lres):tx(u);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 sat(vec3 c,float s){float l=lum(c);return mix(vec3(l),c,s);}
vec3 blur(vec2 u,float r){vec3 g=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785398+.39;g+=smp(u+vec2(cos(a),sin(a))*r/lres);}return g/8.;}
float bayer(vec2 p){vec2 q=mod(floor(p),4.);return (q.x==0.?(q.y==0.?0.:q.y==1.?12.:q.y==2.?3.:15.):q.x==1.?(q.y==0.?8.:q.y==1.?4.:q.y==2.?11.:7.):q.x==2.?(q.y==0.?2.:q.y==1.?14.:q.y==2.?1.:13.):(q.y==0.?10.:q.y==1.?6.:q.y==2.?9.:5.))/16.-.5;}
vec3 PAL(int i){
 if(i==0)return vec3(.13,.10,.12);if(i==1)return vec3(.27,.19,.17);if(i==2)return vec3(.45,.29,.20);if(i==3)return vec3(.66,.45,.28);
 if(i==4)return vec3(.86,.67,.42);if(i==5)return vec3(.98,.88,.66);if(i==6)return vec3(.12,.20,.16);if(i==7)return vec3(.20,.34,.20);
 if(i==8)return vec3(.35,.50,.22);if(i==9)return vec3(.56,.66,.27);if(i==10)return vec3(.78,.80,.40);if(i==11)return vec3(.56,.38,.26);
 if(i==12)return vec3(.78,.42,.24);if(i==13)return vec3(.95,.62,.25);if(i==14)return vec3(.20,.27,.38);if(i==15)return vec3(.33,.48,.58);
 if(i==16)return vec3(.55,.72,.76);if(i==17)return vec3(.38,.26,.20);if(i==18)return vec3(.64,.27,.20);return vec3(.93,.93,.84);}
vec3 nearestPal(vec3 c){float bd=9.;vec3 b=c;for(int i=0;i<20;i++){vec3 p=PAL(i);vec3 e=(c-p)*vec3(1.,1.25,.8);float d=dot(e,e);if(d<bd){bd=d;b=p;}}return b;}
void main(){vec2 d=vUv-.5;float r2=dot(d,d);
 vec3 c=smp(vUv)*(snap>.5&&pal<.01?1.04:1.);
 if(tilt>.01){float f=smoothstep(.05,.42,abs(vUv.y-.52)*1.6)*tilt;vec3 b=blur(vUv,2.5*f+.01)*.5+blur(vUv,5.5*f+.01)*.5;c=mix(c,b,f);}
 c=sat(c,satv);if(tilt>.01){c=(c-.5)*(1.+.08*tilt)+.5;c*=mix(vec3(1.),vec3(1.03,1.01,.97),tilt);}
 if(pal>.01){vec3 q=nearestPal(clamp(c+bayer(vUv*lres)*.07,0.,1.));c=mix(c,q,pal);}
 c*=1.-vig*smoothstep(0.,.45,r2)*(tilt>.01?1.:.5)-(tilt>.01?0.:vig*.5*r2);
 gl_FragColor=vec4(c,1.);}
