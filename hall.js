/* One dark hall. The name is cut through its wall and the light behind it comes in; walk along the wall and every work
   is a window, as wide as the screen, and lights the floor and the air in its own colours. The last window is daylight.
   One unit is the height of the screen. The wall stands at z = 0, the floor at y = 0, the eye before it.
   z = where we are: 0 the name, 1..9 the works, last = daylight. */
window.hanhinHall = function(o){
  "use strict";
  var MAN = ["M49.6 5.6C54.6 5.2 58.6 8.6 59.2 13.6C59.7 17.6 59 21.8 57 25.2C55.4 27.6 53.4 29 51.2 29.2L48.2 29.2C45.8 28.8 43.8 27 42.6 24.4C41 21 40.6 17 41.2 13.2C42 8.8 45.4 6 49.6 5.6Z","M45.4 26L54.6 26L55.4 33.4C57 35 57.4 36.6 57 38L43 38C42.8 36.4 43.4 34.8 44.8 33.4Z","M43.4 33.6C38.6 35.6 33.6 36.8 31 39.6C28.8 42 28 45.6 27.4 50C26.2 58.6 25 68 24.8 76.4C24.7 82 26 87 28 91.4L29.8 94.6C28.6 107 27 121 24.6 136.6C32 139.6 41 140.8 49.6 140.4C58.6 140.2 67.6 138.6 74.8 135.2C72 121 70.6 107.4 69.8 94.4L71.8 90.4C74 85.6 75.2 80.4 74.8 75C74.2 66.4 73 57.8 71.8 49.6C71.2 45.4 70 41.8 67.6 39.4C64.6 36.6 60.4 35.4 56.6 33.6C52.4 35.8 47.6 35.8 43.4 33.6Z","M35.6 138L48.2 139L47.4 163L46.4 189L47.2 195.4C47.2 198.4 46 199.8 43.8 200L34.4 200C32.4 199.6 32 197.8 33.2 196L37.4 190.4L36.8 164Z","M52 139L64.8 137L63.8 162L62.8 189L67.4 195.6C68.6 197.6 67.8 199.6 65.8 200L56.4 200C54.2 199.8 53.4 198.4 53.6 196L54 189.4L52.8 164Z"];
  var L = o.levels, cv = o.canvas, W = 0, H = 0, dpr = 1, G = o.glyphs, box = {}, up = false, CUT = .655, asp = 1.6;
  var gl = cv.getContext("webgl2", { antialias:false, alpha:false, preserveDrawingBuffer:true, powerPreference:"high-performance" }); if (!gl) return hanhinFlat(o);
  function clamp(x, a, b){ a = a || 0; b = b === undefined ? 1 : b; return x < a ? a : x > b ? b : x; }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(a, b, x){ x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }
  function bez(x1, y1, x2, y2){ return function(x){ if (x <= 0) return 0; if (x >= 1) return 1; var t = x, i, a, d; for (i = 0; i < 8; i++){ a = 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t - x; d = 3 * x1 * (1 - t) * (1 - 3 * t) + 3 * x2 * t * (2 - 3 * t) + 3 * t * t; t -= a / (d || 1e-6); } return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t; }; }
  var WALK = bez(.40, .06, .18, 1), OUT = bez(.16, 1, .3, 1), PULL = bez(.7, 0, .12, 1);

  /* ---- the shaders ---- */
  var HEAD = "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n";
  var VS = HEAD + "out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  /* what every pass knows: two windows (A and B) in the wall, and the sun behind it */
  var COMMON = HEAD + `const float DD=0.07500,CF=0.00003,WS=0.02800,GL=7.00000,GP=2.50000,GG=1.50000,WD=0.01600,CD=0.09000,FA=0.31000;
in vec2 uv;out vec4 o;
uniform sampler2D M,PA,PB,NO,WT,MA;uniform vec4 MN;uniform vec4 WP;uniform float TL;uniform vec2 R;uniform vec3 S,E;uniform vec4 NB,UA,UB;uniform vec4 XA,XB;uniform ivec2 KA_KB;uniform vec4 SK;uniform float AB,FB,AM,FM,I,CUT,ASP,D,TH,T,EY;
uniform vec4 RG;uniform float TB[9],GRD;uniform vec4 HC;uniform vec3 G4;
#ifdef GRID
float cell(vec2 u){if(GRD>4.5) return u.y>G4.z?TB[u.x>G4.x?1:0]:TB[u.x>G4.y?3:2];if(GRD>3.5) return TB[(u.x>G4.x?1:0)+(u.x>G4.y?1:0)+(u.x>G4.z?1:0)];ivec2 c=ivec2(clamp(u,0.,.999)*3.);return TB[c.x+(2-c.y)*3];}
/* the same for light that has travelled: the farther, the softer the step from one picture to the next */
float cellS(vec2 u,float l){float w=clamp(exp2(l-9.5),.004,.3);if(GRD>4.5) return mix(mix(TB[2],TB[3],smoothstep(G4.y-w,G4.y+w,u.x)),mix(TB[0],TB[1],smoothstep(G4.x-w,G4.x+w,u.x)),smoothstep(G4.z-w,G4.z+w,u.y));if(GRD>3.5){float v=mix(TB[0],TB[1],smoothstep(G4.x-w,G4.x+w,u.x));v=mix(v,TB[2],smoothstep(G4.y-w,G4.y+w,u.x));return mix(v,TB[3],smoothstep(G4.z-w,G4.z+w,u.x));}float a=smoothstep(.333-w,.333+w,u.x),b=smoothstep(.667-w,.667+w,u.x),y1=smoothstep(.333-w,.333+w,1.-u.y),y2=smoothstep(.667-w,.667+w,1.-u.y);vec3 R;for(int i=0;i<3;i++)R[i]=mix(mix(TB[i*3],TB[i*3+1],a),TB[i*3+2],b);return mix(mix(R.x,R.y,y1),R.z,y2);}
#else
#define cell(u) 1.
#define cellS(u,l) 1.
#endif
float bx(vec2 q,vec2 h,float s){vec2 d=abs(q)-h;return smoothstep(s,-s,d.x)*smoothstep(s,-s,d.y);}
/* daylight has no frame: it is whole inside its own width and runs out over the wall beside it */
float dayl(vec2 q,vec2 h,float s){vec2 d=abs(q)-h;float x=smoothstep(.36+s,-.02,d.x);return x*x*smoothstep(s,-s,d.y);}
/* what is behind the cut: dark until the sun is there, then all of it bright */
float sky(vec2 q){vec2 d=q-SK.xy;return mix(1.25*exp(-dot(d,d)*SK.w),1.,SK.z);}
/* light standing in a window at height y, x from its middle. kind 0 the name, 1 a picture, 2 daylight, 3 nothing */
vec3 pane(int k,sampler2D P,vec4 U,vec4 X,vec2 q,float l){
  if(k==3) return vec3(0);
#ifndef ONLY
  if(k==0)
#endif
  {vec2 u=(q-NB.xy)/NB.zw;vec2 s=(.0005+exp2(l)*1.5)/vec2(textureSize(M,0));vec2 e=smoothstep(-s*2.,s*2.,u)*smoothstep(1.+s*2.,1.-s*2.,u);if(e.x*e.y<=0.) return vec3(0);u=clamp(u,0.,1.);float g;if(l<3.6){float w=max(exp2(l)*.62,.6)/32.;g=smoothstep(.5-w,.5+w,textureLod(M,u,max(0.,l-1.5)).r);}else g=mix(smoothstep(.12,.88,textureLod(M,u,2.1).r),textureLod(M,u,l).g,smoothstep(3.6,4.6,l));return vec3(g*1.5*e.x*e.y*sky(q));}
#ifndef ONLY
  float s=.002+.014*l;vec2 h=X.zw;if(k==2) return vec3(1.2,1.19,1.16)*dayl(q-vec2(0,X.y),h,s);float b=bx(q-vec2(0,X.y),h,s);if(b<=0.) return vec3(0);
  vec2 u=(q-vec2(0,X.y)+h)/(2.*h);u=clamp(u,0.,1.);vec4 c=textureLod(P,U.xy+u*U.zw,l);return pow(c.rgb,vec3(2.1))*c.a*b*pow(cellS(u,l),2.1);
#endif
}
/* light that has travelled far: only its colour and how much, none of the edge. Cheap, and most of the hall is lit by it */
vec3 paneF(int k,sampler2D P,vec4 U,vec4 X,vec2 q,float l){
  if(k==3) return vec3(0);
#if !defined(ONLY) && !defined(GRID)
  if(k==0)
#endif
#ifndef GRID
  {/* a glow has no frame: past the edge of the field it only grows weaker */ vec2 u=(q-NB.xy)/NB.zw,t9=max(abs(u-.5)-.5,0.)*NB.zw;return vec3(textureLod(M,clamp(u,0.,1.),l).g*1.5*exp(-dot(t9,t9)/.008)*sky(q));}
#endif
#ifndef ONLY
  float b=k==2?dayl(q-vec2(0,X.y),X.zw,.002+.014*l):bx(q-vec2(0,X.y),X.zw,.002+.014*l);if(k==2) return vec3(1.2,1.19,1.16)*b;vec2 u=clamp((q-vec2(0,X.y)+X.zw)/(2.*X.zw),0.,1.);vec4 c=textureLod(P,U.xy+u*U.zw,l);return pow(c.rgb,vec3(2.1))*c.a*b*pow(cellS(u,l),2.1);
#endif
}
#ifdef ONLY
vec3 far(vec2 q,float l){return paneF(0,PA,UA,XA,vec2(q.x-XA.x,q.y),l);}
#elif defined(GRID)
vec3 far(vec2 q,float l){return paneF(1,PA,UA,XA,vec2(q.x-XA.x,q.y),l);}
#else
vec3 far(vec2 q,float l){return paneF(KA_KB.x,PA,UA,XA,vec2(q.x-XA.x,q.y),l)+paneF(KA_KB.y,PB,UB,XB,vec2(q.x-XB.x,q.y),l);}
#endif
#ifdef GRID
vec3 lit(vec2 q,float l){return pane(1,PA,UA,XA,vec2(q.x-XA.x,q.y),l);}
#elif defined(ONLY)
vec3 lit(vec2 q,float l){return pane(0,PA,UA,XA,vec2(q.x-XA.x,q.y),l);}
#else
vec3 lit(vec2 q,float l){vec3 c=vec3(0);if(KA_KB.x!=3)c+=pane(KA_KB.x,PA,UA,XA,vec2(q.x-XA.x,q.y),l);if(KA_KB.y!=3)c+=pane(KA_KB.y,PB,UB,XB,vec2(q.x-XB.x,q.y),l);return c;}
#endif
vec3 sun(vec3 p,float m,float b){float k=p.z/(p.z-S.z);vec3 a=p+(S-p)*k;return lit(a.xy,m+b*k);}
/* living water: twelve small waves, each with its own way and the speed its length gives it. xy the slope, z how the surface bends (it gathers light), w how much slope is lost inside one pixel, so that it is spread and never flickers.
   ft: what one pixel covers on the water, across and away. Some places lie calm while others are ruffled */
vec4 waves(vec2 q,vec2 ft,float am){vec2 g=vec2(0);float lap=0.,hz=0.,v=0.,k=34.,s=WS;float ca=textureLod(NO,q*.23+vec2(T*.0040,-T*.0061),2.).r;am*=mix(.30,1.55,smoothstep(.28,.72,ca));q+=(vec2(textureLod(NO,q*.55+vec2(T*.006,.31),2.).r,textureLod(NO,q*.55+vec2(.67,-T*.005),2.).r)-.5)*.17;
 for(int i=0;i<12;i++){float f=float(i),an=f*2.39996+.5;vec2 d=vec2(cos(an),sin(an));float ph=dot(d,q)*k-T*sqrt(k)*.36+f*f*1.31,sn=sin(ph),c=cos(ph),e=exp(sn-1.)*1.6;vec2 fd=d*ft*k;float at=exp(-dot(fd,fd)*.16);float b=s*at;
  g+=d*(c*e*b);float cu=(c*c-sn)*e*b*k;lap+=cu/(1.+k*k*CF);hz+=cu*d.y*d.y;v+=s*s*.42*(1.-at*at);k*=1.31;s*=.955;q+=d.yx*sn*.11/k;}
 return vec4(g*am,lap*am,sqrt(v*am*am+pow(hz*am*ft.y*.42,2.)));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 ray(){return vec3((uv.x-.5)*ASP,uv.y-(1.-CUT)-EY-TL,-D);}
/* the one who looks: a figure standing in the water, at MN.x, MN.y before the wall, MN.z tall */
float man(vec2 q,float l){vec2 u=vec2((q.x-MN.x)/(MN.z*.5)+.5,q.y/MN.z);if(u.x<=0.||u.x>=1.||u.y<=0.||u.y>=1.) return 0.;return textureLod(MA,u,l).r*MN.w;}
`;
  /* the air: slow haze that the light becomes visible in. Drawn small, laid over the hall */
  var AIR = COMMON + `void main(){vec3 rd=ray();float tw=(TH-E.z)/rd.z,tf=rd.y<0.?-E.y/rd.y:1e5,t=min(tw,tf);vec3 v=vec3(0);float j=ign(gl_FragCoord.xy);const int N=72;float len=length(rd);
 for(int i=0;i<N;i++){float u=max(1e-4,1.-(float(i)+j)/float(N)),s=(1.-pow(u,1.8))*t,wt=1.8*pow(u,.8);vec3 x=E+rd*s;float d=textureLod(NO,x.xy*.55+vec2(x.z*.9+T*.010,T*.007),3.).r*textureLod(NO,x.xy*.21-vec2(T*.003,x.z*.4),3.).r;float sh=1.;if(MN.w>0.&&x.z>MN.y){float k=(x.z-MN.y)/(x.z-S.z);sh-=.92*man((x+(S-x)*k).xy,2.);}v+=sun(x,AM,AB)*(.5+1.5*d)*mix(exp(-x.z*.9),exp(-x.z*1.55)*1.45,RG.w)*mix(1.,.45+1.5*smoothstep(.1,.42,d),RG.w)*wt*sh*smoothstep(-.02,.13,x.y);}
 vec3 dv=normalize(rd),ds=normalize(S-E);float c=max(dot(dv,ds),0.);float ph=.62+.9*pow(c,5.)+1.6*pow(c,40.);
 v*=t*len/float(N)*ph;o=vec4(sqrt(clamp(v*.5,0.,1.)),1);}`;
  var HALL = COMMON + `uniform float BW;uniform sampler2D V;uniform float FOG,CAU,WLIT,MIR,DEEP,FLR,FALL,HALO,AIRK,PAPER,GAIN,INKF;uniform vec3 PC;
float SPILL(float z){return mix(1.,exp(-z*2.6)*.6,HALO);}
float sd(vec2 q){vec2 u=(q-NB.xy)/NB.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return -1.;return textureLod(M,u,0.).r-.5;}
/* the one colour a work gives to the whole hall, strongest before it, reaching far along the wall */
vec3 hue(int k,sampler2D P,float d){if(k==3) return vec3(0);float g=exp(-d*d*.42);
#ifndef ONLY
 if(k==1){vec3 c=pow(textureLod(P,vec2(.5),12.).rgb,vec3(2.1));
#ifdef GRID
 c=mix(c*.6,HC.rgb,HC.a);
#endif
 float l=dot(c,vec3(.33));c=max(mix(vec3(l),c,2.2),0.);return c/(max(max(c.r,c.g),c.b)+.035)*g
#ifdef GRID
 *(.35+.65*HC.a)
#endif
 ;}if(k==2) return vec3(1.)*g;
#endif
 return vec3(SK.z)*g;}
vec3 room(float x){
#ifdef ONLY
 return hue(0,PA,x-XA.x);
#else
 return hue(KA_KB.x,PA,x-XA.x)+hue(KA_KB.y,PB,x-XB.x);
#endif
}
#ifndef GRID
/* only the name's own light, at a point of the room */
vec3 nl(vec3 p,float m,float b){float k=p.z/(p.z-S.z);vec2 a=(p+(S-p)*k).xy;return pane(0,PA,UA,XA,vec2(a.x-XA.x,a.y),m+b*k);}
vec3 nlw(vec2 q,float l){return paneF(0,PA,UA,XA,vec2(q.x-XA.x,q.y),l);}
#endif
uniform sampler2D MT;uniform float MTK,GOT9;uniform sampler2D MD;
vec3 far9(float x,float h,vec3 hu){float y=(max(h,0.)*.92+.02)/.44;if(y>=1.||MTK<=0.) return vec3(0);float m=texture(MT,vec2(x/2.72+.5,y)).r;float mi=textureLod(NO,vec2(x*.35+T*.0032,h*1.3),3.2).r;return (hu*.75+vec3(.25)*max(hu.r,max(hu.g,hu.b)))*m*m*(.6+.8*mi)*MTK*smoothstep(1.,.55,y);}
float dawn(float x,float h){float y=(max(h,0.)*.80+.02)/.30;if(y>=1.) return 0.;float m=texture(MD,vec2(x/2.72+.5,y)).r;float mi=textureLod(NO,vec2(x*.40+T*.0040,h*1.6),3.).r;return m*smoothstep(-.01,.12,h)*(.35+1.1*mi);}
float con(vec2 q){return textureLod(NO,q*.9,2.5).r*.55+textureLod(NO,q*4.3+.3,1.5).r*.45;}
void main(){vec3 rd=ray();float tf=rd.y<0.?-E.y/rd.y:1e5,tw=(TH-E.z)/rd.z,t0=-E.z/rd.z;vec3 col=vec3(0);float pic=0.,pr=0.,dy9=1.;vec3 pc=vec3(0),wn=vec3(0.,1.,0.);float px=1./R.y;
#ifndef ONLY
#endif
 if(tw<tf){vec3 p=E+rd*tw;vec3 wall,halo=(far(p.xy,5.2)*.016+far(p.xy,6.6)*.03)*I*HALO;{
   vec2 q=p.xy;float g=con(q);
   vec3 b=far(vec2(q.x,.18),7.)*.55+far(vec2(q.x*.9,.32),8.)*.6;b*=exp(-q.y*1.9)*.55+.12;
   wall=(b*WLIT*I+.0011)*(.9+.2*max(g,.3))+halo;/* the moving water throws its light back up the wall: where a wave gathers it there is a bright line, beside it a dark one */
   vec2 cu=vec2((q.x+WP.w)/WP.x,(.05+q.y*.95)/WP.y),ct=(1.5+q.y*3.)/vec2(textureSize(WT,0));float c0=texture(WT,cu).r,cl=texture(WT,cu+vec2(ct.x,0)).r+texture(WT,cu-vec2(ct.x,0)).r+texture(WT,cu+vec2(0,ct.y)).r+texture(WT,cu-vec2(0,ct.y)).r-4.*c0;cl/=(1.5+q.y*3.);
   /* only thin, gathered lines: where a drop has just gone in, the light is still scattered */ float cq=-cl*CAU;cq=sign(cq)*max(abs(cq)-.16,0.);float ca=cq>0.?3.2*cq*cq/(cq*cq*.8+.55)*smoothstep(4.2,1.4,cq)*(1.-smoothstep(.035,.11,abs(c0))):cq;vec3 rm=room(q.x);wall+=rm*FOG*mix(1.,.3,HALO)*I*(.35+.65*exp(-pow((q.y-.25)*2.,2.)));wall+=rm*I*max(mix(-.45,-.16,HALO),ca)*(.045+.03*HALO)*exp(-q.y*1.1)*(1.-smoothstep(.34,mix(.95,.68,HALO),q.y));wall=max(wall,vec3(0));}

#ifndef GRID
  if(RG.w>0.){vec2 q=p.xy;vec2 e=vec2(.006,0.);float g0=con(q*2.2),gx=con((q+e.xy)*2.2)-g0,gy=con((q+e.yx)*2.2)-g0;vec2 ld=normalize(S.xy-q);float rel=1.+clamp((gx*ld.x+gy*ld.y)*4.,-.14,.14);vec3 gl=(nlw(q,6.6)*.042+nlw(q,8.)*.034)*I*RG.w;wall+=gl*rel*(.90+.18*g0);}
#endif
  wall+=far9(E.x*.0+(p.x-XA.x)*.8,p.y,room(p.x))*I;
  col=wall;
#ifdef ONLY
  {vec4 X=XA;vec2 a=vec2(p.x-X.x,p.y);float d=sd(a),w=max(fwidth(d),1e-4);float open=d<-.25?0.:clamp(d/w+.5,0.,1.);if(open>0.){vec3 c=vec3(1.9*sky(a));const int K=8;float keep=1.;vec3 side=vec3(0);for(int i=1;i<=K;i++){float fi=float(i)/float(K);vec3 y=E+rd*mix(tw,t0,fi);float cv=clamp(sd(vec2(y.x-X.x,y.y))/w+.5,0.,1.);float hit=keep*(1.-cv);side+=hit*vec3(mix(.34,.95,fi)*sky(a)*(.7+.5*con(y.yx*3.+y.z*9.)));keep*=cv;}c=c*keep+side;col=mix(col,c*I,open);}}
#else
  if(KA_KB.x==0||KA_KB.y==0){vec4 X=KA_KB.x==0?XA:XB;vec2 a=vec2(p.x-X.x,p.y);float d=sd(a),w=max(fwidth(d),1e-4);float open=d<-.25?0.:clamp(d/w+.5,0.,1.);if(open>0.){vec3 c=vec3(1.9*sky(a));const int K=8;float keep=1.;vec3 side=vec3(0);for(int i=1;i<=K;i++){float fi=float(i)/float(K);vec3 y=E+rd*mix(tw,t0,fi);float cv=clamp(sd(vec2(y.x-X.x,y.y))/w+.5,0.,1.);float hit=keep*(1.-cv);side+=hit*vec3(mix(.34,.95,fi)*sky(a)*(.7+.5*con(y.yx*3.+y.z*9.)));keep*=cv;}c=c*keep+side;col=mix(col,c*I,open);}}
  for(int s=0;s<2;s++){int k=s==0?KA_KB.x:KA_KB.y;vec4 X=s==0?XA:XB;if(k==3||k==0) continue;
   vec3 y=E+rd*t0;vec2 a=vec2(y.x-X.x,y.y-X.y);if(k==2){float w=dayl(a,X.zw,.002);if(w>0.){pc=vec3(1.);pic=w;col=mix(col,vec3(1.3)*I,w);}}else if(abs(a.x)<=X.z&&abs(a.y)<=X.w){vec2 u=(a+X.zw)/(2.*X.zw);{vec4 U=s==0?UA:UB;vec2 v=U.xy+clamp(u,0.,1.)*U.zw;vec4 t4=s==0?texture(PA,v):texture(PB,v);pc=t4.rgb*cell(u);pic=t4.a;}}
  }
#endif
 }else{vec3 p=E+rd*tf;
  /* the floor is a sheet of still water: everything that shines stands in it once more, and every drop moves it */
  vec2 wu=vec2((p.x+WP.w)/WP.x,p.z/WP.y),wt=1./vec2(textureSize(WT,0));vec2 w1=wt*.85,w2=wt*vec2(.85,-.85);float wa=texture(WT,wu+w1).r,wb=texture(WT,wu-w1).r,wc=texture(WT,wu+w2).r,wd=texture(WT,wu-w2).r,hx=(wa+wc-wb-wd)*.588,hz=(wa+wd-wb-wc)*.588,wl=(wa+wb+wc+wd-4.*texture(WT,wu).r)*.69;
  /* far waves are finer than a pixel: they are averaged, not drawn as dots */ vec2 fw=fwidth(wu)/wt;float cm=1./(1.+dot(fw,fw)*.10);pr=(hz*1.1-hx*.35)*WP.z*cm;vec3 n=normalize(vec3(-hx*WP.z*cm,1.,-hz*WP.z*cm)),dn=normalize(rd),rr;
  vec2 ftp=max(abs(dFdx(p.xz)),abs(dFdy(p.xz)));vec4 wv=waves(vec2(p.x+WP.w,p.z),ftp,RG.x);vec2 gd=wv.xy;
#ifndef GRID
   /* where the legs go in, the water never rests */ if(MN.w>0.&&RG.w>0.){vec2 dl=p.xz-vec2(MN.x,MN.y);float L=length(dl*vec2(1.,.8)),rg=MN.z*.16;float am=exp(-max(L-rg*.35,0.)/(rg*1.5))*RG.w*MN.w;gd+=dl/max(L,.004)*cos(L/rg*8.5-T*1.7)*am*.055;}
#endif
  n=normalize(n+vec3(-gd.x,0.,-gd.y));pr-=gd.y*1.5;
  wn=n;
#if !defined(ONLY) && !defined(GRID)
  if(PAPER>0.){float c9=max(dot(-dn,n),0.),f9=.02+.98*pow(1.-c9,5.);vec3 r9=refract(dn,n,.752);vec2 g9=p.xz+r9.xz/max(-r9.y,.2)*.02;vec4 w9=waves(vec2(g9.x+WP.w,g9.y)*.62+vec2(.4,.2),max(ftp*.62,vec2(.0016)),1.25);float l9=1./(.30+abs(1.+(w9.z+wl*WP.z*cm*200.)*DD));l9=min(l9*l9,2.6);float bd=mix(.875,1.055,smoothstep(.25,1.5,l9));dy9=mix(bd,1.,clamp(f9*2.1,0.,1.));dy9=mix(1.,dy9,smoothstep(.02,.30,p.z));}
#endif
  rr=reflect(dn,n);rr.z=min(rr.z,-.02);rr.y=abs(rr.y);float k=-p.z/rr.z;vec3 mr=vec3(0);float mw=0.;
  /* a slope tips the reflection far up and down and hardly sideways: so a light stands in moving water as a broken column */
  float sg=2.*(wv.w+min(abs(wl)*WP.z*cm*320.*ftp.y*.6,.12))*k+.0012+.003*k,sx=sg*max(-dn.y,.1);const int N=9;float stp=sg*4./float(N),lo=clamp(log2(max(max(sx,stp*1.25),ftp.x*1.2)*1450.),0.,6.6);
  /* all of them stand over one another, so it is known beforehand which window they can meet; water that meets none is not asked */
  float xx=p.x+rr.x*k,fade=(1.-FALL*smoothstep(.2,.66,p.z))*FLR;
#if defined(ONLY) || defined(GRID)
  bool wa_=abs(xx-XA.x)<max(XA.z,.0)+.12||KA_KB.x==0,wb_=false;
#else
  bool wa_=KA_KB.x==0||KA_KB.x==2||KA_KB.x==1&&abs(xx-XA.x)<XA.z+.12,wb_=KA_KB.y==0||KA_KB.y==2||KA_KB.y==1&&abs(xx-XB.x)<XB.z+.12;
  if(KA_KB.x==0) wa_=abs(xx-XA.x-NB.x-NB.z*.5)<NB.z*.5+.05;if(KA_KB.y==0) wb_=abs(xx-XB.x-NB.x-NB.z*.5)<NB.z*.5+.05;
#endif
  if(fade<.012){wa_=false;wb_=false;}
  if(wa_||wb_){for(int i=0;i<N;i++){float u=(float(i)+.5)/float(N)*2.-1.;float by=abs(p.y+rr.y*k+u*sg*2.);float gw=exp(-u*u*2.);mw+=gw;
#ifdef ONLY
   mr+=gw*pane(0,PA,UA,XA,vec2(xx-XA.x,by),lo);
#elif defined(GRID)
   mr+=gw*pane(1,PA,UA,XA,vec2(xx-XA.x,by),lo);
#else
   if(wa_) mr+=gw*pane(KA_KB.x,PA,UA,XA,vec2(xx-XA.x,by),lo);if(wb_) mr+=gw*pane(KA_KB.y,PB,UB,XB,vec2(xx-XB.x,by),lo);
#endif
  }}else mw=1.;
mr*=
#ifdef GRID
  GG/mw;
#else
  mix(GP,GL,RG.w)/mw;
#endif
  {vec3 b=p+rr*k;b.y=abs(b.y);mr+=(far(b.xy,4.8)*.07+far(b.xy,6.6)*.08)*mix(.5,1.,HALO)+.0011+room(b.x)*FOG*mix(1.,.3,HALO)*(.35+.65*exp(-pow((b.y-.25)*2.,2.)));mr+=far9((b.x-XA.x)*.8,b.y,room(b.x));vec3 w=far(vec2(b.x,.18),7.)*.55+far(vec2(b.x*.9,.32),8.)*.6;mr+=w*(exp(-b.y*1.9)*.55+.12)*WLIT;}
  float ln=1.-CUT+TL;vec2 mu=vec2(uv.x+n.x*.35,2.*ln-uv.y-n.z*.5);vec2 v9=1.2/vec2(textureSize(V,0));vec3 am=vec3(0.);for(int i=0;i<4;i++){vec3 a9=texture(V,clamp(mu+v9*vec2(i<2?-1.:1.,(i&1)==0?-1.6:1.6),vec2(.002),vec2(.998))).rgb;am+=a9*a9;}am*=.5;{/* the same shoulder the air itself has */float m9=max(max(am.r,am.g),am.b);am*=mix(1.,1.5*m9/(m9+.075),DEEP);}
  if(p.z>MN.y&&MN.w>0.){float kk=(p.z-MN.y)/(-rr.z);float mm=man((p+rr*kk).xy,1.);mr*=1.-mm;am*=1.-.8*mm;}
  float cs=max(dot(-dn,n),0.),fr=.02+.98*pow(1.-cs,5.),f=mix(.10+.95*fr,fr,RG.w);col=(mr*f*MIR*I+am*AIRK*I*(f+.12))*(1.-FALL*smoothstep(.2,.66,p.z))*FLR;
#ifndef GRID
  /* the water is a hand deep. What light goes in falls on the ground beneath, and the waves over it gather it into a moving net */
  if(RG.w>0.){vec3 rf=refract(dn,n,.752);vec2 fp=p.xz+rf.xz/max(-rf.y,.2)*WD;vec4 cv=waves(vec2(fp.x+WP.w,fp.y)+vec2(.013,-.021),max(ftp,vec2(.0016)),RG.x*.9);float ca=1./(.16+abs(1.+(cv.z+wl*WP.z*cm*300.)*CD));ca=mix(1.,ca*ca*.85,.92);
   vec3 q=vec3(fp.x,0.,fp.y);float mk=1.;if(MN.w>0.&&q.z>MN.y){float kk=(q.z-MN.y)/(q.z-S.z);mk=1.-.95*man((q+(S-q)*kk).xy,1.6);}
   /* quiet where words stand: the two lower corners */ float QU=smoothstep(.185,.03,uv.y)*(1.-smoothstep(.10,.30,min(uv.x,1.-uv.x)-(uv.x<.5?.10:.0)));
   vec3 li=nl(q,3.0,3.6)*.80+nl(q,5.2,3.)*.34;col+=li*mix(ca,min(ca,.9),QU)*(1.-.62*QU)*(1.-fr)*FA*exp(-p.z*1.25)*1.25*mk*I*RG.w;}
#endif
 }
 vec2 vp=1./vec2(textureSize(V,0));vec3 air=vec3(0);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec3 q=texture(V,uv+vec2(float(xx),float(yy))*vp).rgb;air+=q*q;}air*=2./9.;{float m=max(max(air.r,air.g),air.b);air*=mix(1.,1.5*m/(m+.075),DEEP);}
 col+=air*I*AIRK*mix(1.,INKF,pic);

#ifndef GRID
 if(RG.w>0.){vec3 w0=E+rd*t0;if(w0.y>-.05){vec2 g=vec2(w0.x,max(w0.y,.0));col+=(nlw(g,5.2)*.045+nlw(g-(S.xy-g)*.03,6.3)*.14+nlw(g-(S.xy-g)*.07,7.4)*.16)*I*RG.w*smoothstep(-.05,.06,w0.y);}}
#endif
 vec3 c=col*1.0;c=c/(1.+max(max(c.r,c.g),c.b)*.42);c=pow(max(c,0.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.55);
 if(pic>0.){vec3 a=pow(max(air*I*AIRK*INKF*.6,0.),vec3(.4545));vec3 c1=pc*clamp(I*1.4,0.,1.);c1=1.-(1.-c1)*(1.-a*step(.004,INKF));c=mix(c,c1,pic);}
 if(MN.w>0.){float tm=(MN.y-E.z)/rd.z;vec3 q=E+rd*tm;if(q.y>0.){float m=man(q.xy,0.);vec3 a=pow(max(air*I*AIRK*.10,0.),vec3(.4545));float e=m*(1.-man(q.xy+vec2(0,.0),3.2))*mix(1.,.12,HALO);vec3 rl=far(vec2(q.x,.2),5.4)*I;c=mix(c,a*.55+.003+pow(rl*e*.5,vec3(.4545))*.55,m);
#ifndef GRID
  if(RG.w>0.&&m>.01){vec2 e=vec2(MN.z*.012,0.);float b=man(q.xy,2.6),b2=man(q.xy,4.);vec2 g=vec2(man(q.xy+e.xy,2.6)-man(q.xy-e.xy,2.6),man(q.xy+e.yx,2.6)-man(q.xy-e.yx,2.6))+.5*vec2(man(q.xy+e.xy*2.5,4.)-man(q.xy-e.xy*2.5,4.),man(q.xy+e.yx*2.5,4.)-man(q.xy-e.yx*2.5,4.));vec3 bn=normalize(vec3(-g*1.5,.16+.75*b*b2));
   /* folds of the coat */ float y=q.y/MN.z,x=(q.x-MN.x)/MN.z;bn.x+=.20*sin(x*78.+y*9.)*smoothstep(.30,.42,y)*smoothstep(.78,.60,y);bn=normalize(bn);
   vec3 L=normalize(vec3(mix(S.x-q.x,-.35,.5),.80,-.55));vec3 key=nl(q,2.6,3.)*.7+nl(q,5.2,3.)*1.3+nlw(vec2(q.x*.6,.42),6.8)*.55;float back=pow(max(dot(bn.xy,L.xy),0.),1.35)*(1.-bn.z*.55),edge=1.-smoothstep(.35,.95,b);
   vec3 k=key*back*(.30+1.5*edge)*1.9*I+nlw(vec2(q.x,.25),7.2)*I*(.022+.075*max(-bn.y,0.)+.05*max(-bn.x,0.));c=mix(c,vec3(.010)+pow(max(k,0.),vec3(.4545))*.86,m*RG.w);}
#endif
  }}
 c+=(ign(gl_FragCoord.xy)-.5)*(pic>0.?0.:.0042);
 if(PAPER>0.){vec3 y=PC*min(dy9,1.045)*mix(vec3(1.),vec3(.985,.998,1.006),smoothstep(1.,.85,dy9));y-=.02*smoothstep(0.,.5,1.-CUT-uv.y);{vec3 w9=E+rd*t0;float d9=0.;if(w9.y>=0.) d9=dawn(E.x+(w9.x-E.x)*.8-XB.x*float(KA_KB.y==2)-XA.x*float(KA_KB.x==2),w9.y);else{vec3 p=E+rd*tf,r9=reflect(normalize(rd),normalize(mix(vec3(0.,1.,0.),wn,.45)));r9.z=min(r9.z,-.05);vec3 b9=p+r9*(p.z/-r9.z);d9=.55*dawn(E.x+(b9.x-E.x)*.8-XB.x*float(KA_KB.y==2)-XA.x*float(KA_KB.x==2),abs(b9.y))*smoothstep(.75,.0,p.z);}y-=vec3(.300,.292,.275)*d9*(GOT9);}if(MN.w>0.){vec3 q=E+rd*((MN.y-E.z)/rd.z);if(q.y>0.) y=mix(y,vec3(.055,.056,.06),man(q.xy,0.));else{vec3 p=E+rd*tf;if(p.z>MN.y){vec3 rr=reflect(normalize(rd),normalize(mix(vec3(0.,1.,0.),wn,.75)));rr.z=min(rr.z,-.05);y=mix(y,vec3(.3,.3,.31),.5*man((p+rr*((p.z-MN.y)/-rr.z)).xy,1.2)*exp(-(p.z-MN.y)*3.));}}}c=mix(c,y,PAPER);}
 o=vec4(mix(c,vec3(dot(c,vec3(.30,.59,.11))),BW),1);}`;
  /* ---- the first place: a spring in the mountains, at night. Its rocks, flowers and ridges are rendered once, every light by itself (see tools/v35/spring.py);
     here the lights are put together, the water runs, and the name, which stands nowhere above, lies in the pool.
     HZ: the horizon on the screen. SC: how large the banks stand. LI: the light from the front, the moon behind, the name's own; KK: how much of it all is there */
  var POOL = COMMON + `uniform sampler2D LU,LD_,RU,RD_,FU_,FV,MT;uniform vec4 LI;uniform sampler2D FC;uniform vec4 FW,FR;uniform float FI;uniform sampler2D WB;uniform float PS;uniform float RUNL,KK,HZ,SC,MO,HAVE;uniform vec4 DRP;uniform vec4 SPL;uniform float SPF;uniform float TALLU;
vec3 li(vec3 c){return c*c*(.35*c+.65);}
float streak(vec2 q,float sp){float a=textureLod(NO,vec2(q.x*.95+.13,q.y*.16-T*.115*sp),0.).r,b=textureLod(NO,vec2(q.x*2.3+.57,q.y*.30-T*.205*sp+q.x*.1),0.).r,c=textureLod(NO,vec2(q.x*5.1+.21,q.y*.62-T*.36*sp),0.).r;return a*.44+b*.36+c*.20;}
float shot9(vec2 q,float f){q=clamp(q,.004,.996);float t=floor(f/3.);vec2 c=vec2(mod(t,4.),floor(t/4.));vec4 x=textureLod(FC,vec2((c.x+q.x)*.25,1.-(c.y+1.-q.y)/3.),0.);float v=f-t*3.;v=v<.5?x.r:v<1.5?x.g:x.b;return v*v*(.35*v+.65);}
/* one bank. u: from the outer edge of the screen inward and up from the horizon, in the size it was rendered. rgb light, a what it covers */
vec4 bank(sampler2D P,sampler2D Q,vec2 u,vec4 fr,bool up,bool run){vec2 v=vec2((u.x-fr.x)/(fr.y-fr.x),(u.y-fr.z)/(fr.w-fr.z));if(v.x<=.001||v.x>=.999||v.y<=.001||v.y>=.999) return vec4(0);vec4 t=textureLod(P,v,max(0.,log2((up?2400.:1600.)/(R.y*SC))));if(t.a<.004&&!run) return vec4(0);vec3 k=li(t.rgb/max(t.a,.004));vec3 c=vec3(dot(k,LI.xyz*vec3(run?1.:2.1,run?1.:.8,1.)))*t.a;float a=t.a;
 if(run){/* the film: left half as we see it, right half as the pool sees it. red the picture, green where there is water */vec2 w=up?vec2(u.x/.384,(u.y+.18)/.36):vec2(u.x/.384,(u.y+.03)/.37);if(w.x>.002&&w.x<.998&&w.y>.002&&w.y<.998){vec2 q=vec2(w.x*.5+(up?0.:.5),w.y);vec2 f=vec2(textureLod(FV,q,0.).r,textureLod(Q,q,0.).g);float m=smoothstep(.02,.75,f.g);if(m>0.){float x=f.r;float g=x*x*(.35*x+.65);g=g*(1.55+5.5*smoothstep(.05,.30,g))*RUNL;c=mix(c,vec3(g)*max(a,m),m);a=max(a,m*step(.5,t.a+m));}}}
 if(up&&SC<.99){float t9=smoothstep(.278,.21,u.y);c*=t9*t9;a*=t9;}return vec4(c,a);}
vec4 banks(vec2 p,bool up){float y=(p.y-HZ)/SC;/* flowers and grass move a little in the night air; the rock does not */
 vec4 l,r;vec2 a=vec2((p.x*ASP+MO)/SC,y),b=vec2(((1.-p.x)*ASP+MO)/SC,y);
 if(up){float h=max(y+.115,0.);b.x+=(sin(T*.63+y*9.)*.6+sin(T*1.07+1.7)*.4)*.028*h*h*step(.03,h);l=a.x<.55?bank(LU,FU_,a,vec4(-.16,.544,-.32,.28),true,true):vec4(0);r=b.x<.361?bank(RU,FU_,vec2(-b.x,b.y),vec4(-.512,.16,-.32,.28),true,false):vec4(0);}
 else{float h=max(-y-.115,0.);b.x+=(sin(T*.63-y*9.)*.6+sin(T*1.07+1.7)*.4)*.028*h*h;l=a.x<.55?bank(LD_,FU_,vec2(a.x,-y),vec4(-.16,.544,-.03,.67),false,true):vec4(0);r=b.x<.361?bank(RD_,FU_,vec2(-b.x,-y),vec4(-.512,.16,-.03,.67),false,false):vec4(0);}
 return vec4(l.rgb*(1.-r.a)+r.rgb,l.a*(1.-r.a)+r.a);}
/* the ridges, and the mist that moves between them. h: height over the horizon */
vec3 hills(float x,float h){float k=mix(1.,SC,.35);vec2 q=vec2((x-.5)*ASP/k/2.72*1.10+.5,(max(h,0.)*1.16/k+.02)/.44);float y9=min(q.y,.99);float m=textureLod(MT,vec2(q.x,y9),max(0.,log2(1600./(R.y*k))-1.)).r;m=m*m*(.35*m+.65);float mi=textureLod(NO,vec2(x*ASP*.35+T*.0032,h*1.3+T*.0011),3.2).r*.62+textureLod(NO,vec2(x*ASP*.8-T*.0051,h*2.1),2.6).r*.38;float lo=exp(-max(h,0.)*16.);return vec3(m*0.4200*mix(1.,.55+.9*mi,.35+.65*lo)*mix(1.,.25,smoothstep(.9,1.6,q.y)))*LI.w;}
/* the name, hung upside down over the pool where nobody sees it. h: height over the water */
float nam(vec2 q,float l){vec2 u=vec2(q.x-NB.x,TALLU-(q.y-.05)-NB.y)/NB.zw;vec2 e=smoothstep(-.02,.02,u)*smoothstep(1.02,.98,u);if(e.x*e.y<=0.) return 0.;u=clamp(u,0.,1.);float g;if(l<3.6){float w=max(exp2(l)*.62,.6)/32.;g=smoothstep(.5-w,.5+w,textureLod(M,u,max(0.,l-1.5)).r);}else g=mix(smoothstep(.12,.88,textureLod(M,u,2.1).r),textureLod(M,u,l).g,smoothstep(3.6,4.6,l));return g*e.x*e.y;}
float glo(vec2 q,float l){vec2 u=vec2(q.x-NB.x,TALLU-(q.y-.05)-NB.y)/NB.zw,t9=max(abs(u-.5)-.5,0.)*NB.zw;return textureLod(M,clamp(u,0.,1.),l).g*exp(-dot(t9,t9)/.012);}
void main(){vec3 rd=vec3((uv.x-.5)*ASP,uv.y-HZ,-D);vec3 col=vec3(0);float px=1./R.y;
 if(PS>1.5){if(rd.y>=-.0006) col=hills(uv.x,uv.y-HZ);else{vec4 w9=texture(WB,uv);col=w9.rgb*w9.rgb*4.;}}
 else if(rd.y>=-.0006) col=vec3(0);
 else{float t=-E.y/rd.y;vec3 p=E+rd*t;float far=smoothstep(-.004,-.05,p.z);
  vec2 g=vec2(0);float wl=0.,sv=0.;vec2 ftp=max(abs(dFdx(p.xz)),abs(dFdy(p.xz)));
  if(p.z>-.02&&p.z<1.58){vec2 wu=vec2((p.x+WP.w)/WP.x,p.z/WP.y),wt=1./vec2(textureSize(WT,0)),w1=wt*.85,w2=wt*vec2(.85,-.85);float wa=texture(WT,wu+w1).r,wb=texture(WT,wu-w1).r,wc=texture(WT,wu+w2).r,wd=texture(WT,wu-w2).r;vec2 fw=ftp/vec2(WP.x,WP.y)/wt;float cm=smoothstep(-.02,.06,p.z)/(1.+dot(fw,fw)*.10);g=vec2(wa+wc-wb-wd,wa+wd-wb-wc)*.588*WP.z*cm;wl=(wa+wb+wc+wd-4.*texture(WT,wu).r)*.69*WP.z*cm;}
  /* it runs: from the rock on the left, across, and toward us */
  vec4 wv=waves(vec2(p.x+WP.w-T*.020,p.z-T*.013),ftp,RG.x);g+=wv.xy*mix(1.,.62,smoothstep(.45,.95,p.z));sv=wv.w;
  vec3 dn=normalize(rd),n=normalize(vec3(-g.x,1.,-g.y)),rr=reflect(dn,n);rr.z=min(rr.z,-.02);rr.y=abs(rr.y);float cs=max(dot(-dn,n),0.),fr=.02+.98*pow(1.-cs,5.);
  /* the name */
  if(p.z>.002){float k=p.z/-rr.z,sg=2.*(sv+min(abs(wl)*320.*ftp.y*.6,.12))*k+.0012+.003*k,sx=sg*max(-dn.y,.1);const int N=9;float stp=sg*4./float(N),lo=clamp(log2(max(max(sx,stp*1.25),ftp.x*1.2)*1450.),0.,6.6),xx=p.x+rr.x*k,m=0.,mw=0.;
   if(abs(xx-NB.x-NB.z*.5)<NB.z*.5+.05){for(int i=0;i<N;i++){float u=(float(i)+.5)/float(N)*2.-1.,gw=exp(-u*u*2.);mw+=gw;m+=gw*nam(vec2(xx,abs(p.y+rr.y*k+u*sg*2.)),lo);}m/=mw;}
   vec2 b=vec2(xx,abs(p.y+rr.y*k));float bl=(glo(b,5.2)*.028+glo(b,6.4)*.050+glo(b,7.6)*.06)*0.4000;
   col+=vec3(1.,.995,.985)*(m*mix(26.0000*fr,1.5,.55)*smoothstep(.002,.03,p.z)+bl*smoothstep(.0,.20,p.z))*RG.w;}
  if(false&&FI>0.&&p.z>.002){float k=p.z/-rr.z,sg=2.*(sv+min(abs(wl)*320.*ftp.y*.6,.12))*k+.0008+.0016*k,xx=p.x+rr.x*k,m=0.,mw=0.;const int N=9;float lo=clamp(log2(max(sg*4./float(N),ftp.x*1.1)*FR.z*1672./FW.z),0.,6.);
   for(int i=0;i<N;i++){float u=(float(i)+.5)/float(N)*2.-1.,gw=exp(-u*u*2.);vec2 q=vec2((xx-FW.x)/FW.z+.5,(abs(p.y+rr.y*k+u*sg*2.)-FW.y)/FW.w);vec2 e=smoothstep(vec2(0.,-.02),vec2(.30,.10),q)*smoothstep(vec2(1.,1.),vec2(.70,.66),q);float c=q.y>1.||q.x<0.||q.x>1.?0.:textureLod(FC,vec2(FR.x+q.x*FR.z,1.-(FR.y+max(q.y,0.)*FR.w)),lo).r;mw+=gw;m+=gw*pow(c,2.2)*e.x*e.y;}
   col+=vec3(1.,.995,.985)*m/mw*FI*smoothstep(.002,.03,p.z);}
  /* what stands round the pool, once more. A slope moves it up and down much more than sideways */
  vec2 of=vec2(-g.x*.16,-g.y*.55)*smoothstep(0.,-.05,uv.y-HZ);of=clamp(of,vec2(-.05),vec2(.05));vec2 mu=vec2(uv.x+of.x/ASP,min(uv.y+of.y,HZ-.0005));
  float f1=mix(fr,.22,.22);vec4 bk=banks(mu,false);col=col*(1.-bk.a*.0)+hills(mu.x,HZ-mu.y)*min(fr*1.5000+.10,.8)*(1.-bk.a)+bk.rgb*f1*2.6000*.62;
  /* a ring catches the sky */ col+=vec3(.010)*LI.w*clamp(g.y*2.2-g.x*.8,0.,1.)*fr*6.;
 }
 if(PS<1.5){o=vec4(sqrt(clamp(col*.25,0.,1.))+(ign(gl_FragCoord.xy)-.5)*.0010,1.);return;}
 vec4 bk=banks(uv,true);col=col*(1.-bk.a)+bk.rgb*mix(.42,1.,smoothstep(.0,.17,1.-uv.y));
 /* a drop on its way down. xy where, z how long, w how bright */
 /* the drop: a small lens; the night stands on its head in it. Below, its likeness comes up to meet it. xy its middle, z its radius, w how bright */
 if(DRP.w>0.){vec2 d=(uv-DRP.xy)*vec2(ASP,1.)/DRP.z*vec2(1.,.93);if(dot(d,d)<1.7){float a=1.-smoothstep(.93,1.02,length(d));float v=shot9(d/2.3+.5,0.);col=mix(col*.55,vec3(v*3.6+.012),a*DRP.w);}
  float y0=SPL.y;vec2 d2=(uv-vec2(DRP.x,2.*y0-DRP.y))*vec2(ASP,1.)/DRP.z*vec2(1.,-.93);if(uv.y<y0&&dot(d2,d2)<1.7){float a=1.-smoothstep(.90,1.04,length(d2));col+=vec3(shot9(d2/2.3+.5,0.)*1.1)*a*DRP.w;}}
 /* where it went in. SPL: x y the place, z how wide the picture is, w how much of it; SPF which moment */
 if(SPL.w>0.){vec2 q=(uv-SPL.xy)*vec2(ASP,1.)/SPL.z+vec2(.5,.355);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float f=floor(SPF),k=SPF-f;float v=mix(shot9(q,f),shot9(q,min(f+1.,35.)),k);vec2 e=vec2((q.x-.5)*2.05,(q.y-.355)*(q.y<.355?2.75:1.45));col+=vec3(v)*SPL.w*(1.-smoothstep(.62,1.,length(e)));}}
 vec3 c=col*I;c=c/(1.+max(max(c.r,c.g),c.b)*.42);c=pow(max(c,0.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.55);c+=(ign(gl_FragCoord.xy)-.5)*.0042;o=vec4(c*KK,KK);}`;
  /* the ground before the castle, after the coup (한힌's own picture), and in its puddle the one who stands over it (another picture of theirs, turned over as water turns it).
     Black and white. The water lies still; what moves is the light of the fires. KN: how far they have been kindled */
  var PUD = COMMON + `uniform sampler2D PV,FC;uniform vec4 VW;uniform float KN,KK;const vec2 SZ=vec2(1672.,941.);
float li(float c){return c*c*(.35*c+.65);}
/* every fire has its own breath: a slow swell, a quick tremble, and now and then it sinks. w: a place in the picture */
float breath(vec2 w){vec2 c=w*vec2(5.2,4.1);float a=textureLod(NO,vec2(c.x*.071+c.y*.013,T*.16+c.y*.057),1.).r,b=textureLod(NO,vec2(c.x*.193+.31,T*.46+c.y*.121),1.).r,d=textureLod(NO,vec2(c.x*.41+.77,T*1.05),1.).r;return clamp((a-.5)*2.1+(b-.5)*1.5+(d-.5)*.9,-1.,1.);}
/* when each of them is lit */
float lit9(vec2 w){float n=textureLod(NO,w*vec2(.83,.61)+.17,3.).r;return smoothstep(n*.72,n*.72+.22,KN*1.05);}
/* one picture with living fire. up: which way flames go in it */
float pic(sampler2D P,vec2 w,float up,float l){vec4 t=textureLod(P,vec2(w.x,1.-w.y),l);float f=textureLod(P,vec2(w.x,1.-w.y),l+2.2).g;float v=t.r;
 if(f>.01){/* the flame itself climbs and bends */vec2 s=vec2((textureLod(NO,vec2(w.x*3.1+.2,w.y*2.3+up*T*.36),1.).r-.5)*.006,(textureLod(NO,vec2(w.x*4.3+.6,w.y*1.7+up*T*.52),1.).r-.5)*.019)*smoothstep(.05,.6,f);v=textureLod(P,vec2(w.x+s.x,1.-w.y-s.y),l).r;}
 float b=breath(w),on=lit9(w);v=li(v);float hot=smoothstep(.04,.75,f);/* bright in its heart, thin at its edge */float fl=(v*.55+1.25*v*v)*(1.+.85*b)*on;/* what is lit by it: stone, steel, cloth */float am=v*mix(.10,1.,KN)*(1.+.10*breath(vec2(w.x*.35,.5))*KN);return mix(am,fl*1.22,hot);}
void main(){float ar=SZ.x/SZ.y;vec2 q=vec2(VW.x+(uv.x-.5)*ASP/ar/VW.z,VW.y+(.5-uv.y)/VW.z);float l=max(0.,log2(SZ.y/(R.y*VW.z)));vec2 qc=clamp(q,vec2(.001),vec2(.999));float m=smoothstep(.12,.88,textureLod(PV,vec2(qc.x,1.-qc.y),0.).b);float col=pic(PV,qc,1.,l);/* one night for both: the ground is a little less hard, and takes some of the light that comes out of the pool; farther off it sinks into the dark */{vec2 c9=(qc-vec2(.45,.50))*vec2(ar,1.);float n9=exp(-dot(c9,c9)*1.5);/* only what turns to the fire is seen, the rest is night */col=mix(col*.55,col*1.32,smoothstep(.045,.34,col))*mix(.30,1.05,n9)*(1.+.16*breath(vec2(.4,.5))*KN);}
 if(m>.004){vec3 rd=vec3((q.x-.5)*ar,-.3-q.y,-1.25);float t=.5/-rd.y;vec2 p=vec2(rd.x*t,1.25+rd.z*t);vec2 ftp=max(abs(dFdx(p)),abs(dFdy(p)));vec2 wu=vec2((p.x+WP.w)/WP.x,(p.y+.85)/WP.y),wt=1./vec2(textureSize(WT,0)),w1=wt*.85,w2=wt*vec2(.85,-.85);float wa=texture(WT,wu+w1).r,wb=texture(WT,wu-w1).r,wc=texture(WT,wu+w2).r,wd=texture(WT,wu-w2).r;vec2 g=vec2(wa+wc-wb-wd,wa+wd-wb-wc)*.588*WP.z;vec4 wv=waves(vec2(p.x+WP.w,p.y),ftp,RG.x);g+=wv.xy;g*=mix(.3,1.,m);
  vec2 d=clamp(vec2(-g.x*.055,g.y*.13),vec2(-.07),vec2(.07));vec2 e=(q+d)*SZ;vec2 w=vec2(838.+(e.x-697.)/.905,930.-(e.y-88.)/.905)/SZ;/* past its edge the castle goes on */w.x=w.x>.998?1.996-w.x:max(w.x,.002);w.y=max(w.y,.004);w.y=min(w.y,1.966-w.y);
  float r=pic(FC,w,1.,max(0.,l-.14));/* a pool gives back less than it gets, and least where we look straight down */r=r*mix(.98,.80,q.y);/* the haze in it goes: black is as black as beside it */r=max(r-.013,0.)*1.06;r=mix(r,r*r*2.4,.38*(1.-smoothstep(.25,.6,r)));{vec2 c8=(q-vec2(.42,.52))*vec2(ar,1.);r*=mix(.42,1.16,exp(-dot(c8,c8)*2.1));}r+=.05*max(g.y,0.)*KN;col=mix(col,r,m);}
 /* it has no frame: at its sides and at its foot it goes out into the dark */vec2 qe=min(q,1.-q);col*=smoothstep(-.005,.075,qe.x)*smoothstep(0.,.035,q.y)*smoothstep(0.,.05,1.-q.y);
 vec3 c=vec3(col)*vec3(1.,.996,.988)*I*1.5;c=c/(1.+max(max(c.r,c.g),c.b)*.42);c=pow(max(c,0.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.72);c+=(ign(gl_FragCoord.xy)-.5)*.0042;c*=KK;o=vec4(c,KK);}`;
  /* the stage of a work: over the water stands what it began with (rendered, tools/v39), in the water lies the work itself (its own picture, without its colours).
     HU HD: the place as it stands and as the water sees it, three lights, one to a colour, and what they cover. PC: the work. VW: how the place lies on the screen. CM: how high the eye is, the horizon, the ground added in z.
     PR: where the work lies (middle, half its size), PX: which part of its picture, PO: stands on its head or not, its edge, its strength, its light on the water. RV: how far it has come. DP: the row of drops (where, how far apart, how often, how much) */
  var STAGE = COMMON + `uniform sampler2D HU,HD,PC,FC;uniform vec4 VW,CM,LI,PR,PX,PO,DP,SPL,DRP;uniform float RV,KK,SPF,PU;
float li(float c){return c*c*(.35*c+.65);}vec3 li(vec3 c){return c*c*(.35*c+.65);}
float shot9(vec2 q,float f){q=clamp(q,.004,.996);float t=floor(f/3.);vec2 c=vec2(mod(t,4.),floor(t/4.));vec4 x=textureLod(FC,vec2((c.x+q.x)*.25,1.-(c.y+1.-q.y)/3.),0.);float v=f-t*3.;v=v<.5?x.r:v<1.5?x.g:x.b;return v*v*(.35*v+.65);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
const float A9=1.9;
vec2 plate(sampler2D P,vec2 q,float l){if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.) return vec2(0);vec4 t=textureLod(P,q,l);if(t.a<.004) return vec2(0);return vec2(dot(li(t.rgb),LI.xyz)*t.a,t.a);}
/* the work in the water. c: a place on the stage, x from its middle, y from its foot, one is its height */
float work(vec2 c,float l){vec2 d=(c-PR.xy)/PR.zw;if(abs(d.x)>1.02||abs(d.y)>1.02) return 0.;vec2 e=smoothstep(vec2(1.01),vec2(1.-PO.y),abs(d));if(RG.z>.5){vec2 a4=d*d*abs(d);e=vec2(smoothstep(1.,1.-PO.y,pow(abs(a4.x)+abs(a4.y),1./3.)),1.);}float r=length((c-PR.xy)/max(PR.z,PR.w));float ap=smoothstep(RV,RV-.28,r);if(ap<=0.) return 0.;vec2 k=d*.5+.5;if(PO.x>.5) k.y=1.-k.y;float v=textureLod(PC,PX.xy+k*PX.zw,l).r;/* each drop goes through it once more, as a sound does */float w=PU-r;v=li(v)*(1.+1.1*exp(-w*w*90.)*smoothstep(1.6,.2,PU));return v*e.x*e.y*ap;}
void main(){vec2 q=vec2(VW.x+(uv.x-.5)*ASP/A9/VW.z,1.-(1.-uv.y-VW.y)/VW.z);float hz=CM.y,l=max(0.,log2(VW.w/(R.y*VW.z)));vec2 c=vec2((q.x-.5)*A9,q.y);float col=0.;
 if(q.y<hz-.004){vec3 rd=vec3(c.x,q.y-hz,-1.25);float t=CM.x/-rd.y;vec2 p=vec2(rd.x*t,1.25+rd.z*t);vec2 ftp=max(abs(dFdx(p)),abs(dFdy(p)));vec2 g=vec2(0);float zz=p.y+CM.z;
  if(zz>-.02&&zz<1.58){vec2 wu=vec2((p.x+WP.w)/WP.x,zz/WP.y),wt=1./vec2(textureSize(WT,0)),w1=wt*.85,w2=wt*vec2(.85,-.85);float wa=texture(WT,wu+w1).r,wb=texture(WT,wu-w1).r,wc=texture(WT,wu+w2).r,wd=texture(WT,wu-w2).r;vec2 fw=ftp/vec2(WP.x,WP.y)/wt;g=vec2(wa+wc-wb-wd,wa+wd-wb-wc)*.588*WP.z*smoothstep(-.02,.06,zz)*smoothstep(1.58,1.45,zz)/(1.+dot(fw,fw)*.10);}
  vec4 wv=waves(vec2(p.x+WP.w,p.y)+vec2(-T*.006,-T*.004),ftp,RG.x);g+=wv.xy;vec3 dn=normalize(rd),n=normalize(vec3(-g.x,1.,-g.y));float cs=max(dot(-dn,n),0.),fr=.02+.98*pow(1.-cs,5.);
  vec2 of=clamp(vec2(-g.x*.10,-g.y*.42),vec2(-.06),vec2(.06))*smoothstep(0.,-.06,q.y-hz);float ll=l+min(wv.w*14.,1.6);
  vec2 qd=vec2(q.x+of.x/A9,1.-q.y-of.y);vec2 d=plate(HD,qd,ll);float dim=mix(.86,.42,smoothstep(hz,.05,q.y));col=d.x*dim;
  float wk=work(c+of,max(0.,log2(PO.w/(R.y*VW.z*PR.w*2.)))+min(wv.w*10.,1.));/* what is mirrored gives way to the work */{vec2 b9=(c-PR.xy)/(PR.zw*vec2(1.12,1.1));col*=1.-CM.w*smoothstep(1.25,.55,length(b9))*smoothstep(RV*1.0,RV*1.0-.5,length(b9)*max(PR.z,PR.w));}col+=wk*PO.z;
  /* its light lies on the water round it */vec2 b=(c-PR.xy)/max(PR.z,PR.w);col+=min(PO.z,1.5)*.022*exp(-dot(b,b)*1.3)*smoothstep(.3,1.4,RV)*smoothstep(hz,hz-.16,q.y);col+=RG.y*exp((q.y-hz)*9.)*(.75+n.z*2.2)*exp(-c.x*c.x*1.6);
  col+=max(g.y*1.4-g.x*.5,0.)*fr*.22*LI.w+max(-g.y,0.)*fr*.05*LI.w;}
 /* far off the night is a little lighter over the water */if(q.y>=hz-.004)col=RG.y*exp((hz-q.y)*7.)*exp(-c.x*c.x*1.6);
 vec2 u=plate(HU,q,l);col=col*(1.-u.y)+u.x;
 /* the row of drops: each falls from out of sight, a bright thread, into its own place */
 if(DP.w>0.){float i=floor(c.x/DP.y*(1.25-DP.x+0.)/1.25+.5);for(float k=-1.;k<=1.;k++){float n=i+k,dz=1.25-DP.x,x=n*DP.y*1.25/dz;x+=(h1(n+3.)-.5)*.004;float dx=c.x-x;if(abs(dx)>.006) continue;float per=DP.z*(.75+.8*h1(n+9.)),ph=fract(T/per+h1(n)),y0=hz-CM.x*1.25/dz;float s=ph*per/.42;if(s<1.){float y=mix(1.08,y0,s*s*.85+s*.15),ln=.016+.050*s;float e=exp(-dx*dx/(.0011*.0011))*smoothstep(-.002,.004,c.y-y)*smoothstep(ln,ln*.25,c.y-y)*step(y0,c.y);col+=e*.55*DP.w;float yr=2.*y0-y;e=exp(-dx*dx/(.0013*.0013))*smoothstep(-.002,.004,yr-c.y)*smoothstep(ln,ln*.25,yr-c.y)*step(c.y,y0);col+=e*.20*DP.w;}}}
 if(DRP.w>0.){vec2 d=(c-DRP.xy)/DRP.z;if(dot(d,d)<1.3){float a=1.-smoothstep(.90,1.04,length(d));col=mix(col*.6,shot9(d/2.3+.5,0.)*3.4+.01,a*DRP.w);}}
 if(SPL.w>0.){vec2 s=(c-SPL.xy)/SPL.z+vec2(.5,.355);if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){float f=floor(SPF),k=SPF-f;vec2 e=vec2((s.x-.5)*2.05,(s.y-.355)*(s.y<.355?2.75:1.45));col+=mix(shot9(s,f),shot9(s,min(f+1.,35.)),k)*SPL.w*(1.-smoothstep(.62,1.,length(e)));}}
 /* night comes in from all sides; most of all where words stand */{vec2 v9=(c-vec2(PR.x*.6,.50))*vec2(.82,1.25);col*=mix(.16,1.08,exp(-dot(v9,v9)*1.9));float px9=uv.y;col*=(1.-.80*smoothstep(.80,1.02,px9+(ASP<.8?-.2:0.)))*(ASP<.8?1.:mix(.10,1.,smoothstep(.09,.27,px9)));}
 vec2 sd=min(q,1.-q);col*=smoothstep(0.,.05,sd.x+(VW.z>.98&&ASP<A9?1.:0.))*smoothstep(-.02,.10,1.-q.y+(VW.y<.02?.045:0.))*smoothstep(-.02,.14,q.y);
 vec3 v=vec3(col)*vec3(1.,.996,.988)*I*1.5;v=v/(1.+max(max(v.r,v.g),v.b)*.42);v=pow(max(v,0.),vec3(.4545));v=mix(v,v*v*(3.-2.*v),.62);v+=(ign(gl_FragCoord.xy)-.5)*.0042;o=vec4(v*KK,KK);}`;
  /* places without water. Each has its own light and its own movement, only the tone is shared.
     HU HV: the place under up to six lights, one to a colour. PC: a picture of the work. KD: which place. LA LB: how strong each light is now. FP: a point that matters there. CY: seconds since one came */
  var DRY = COMMON + `uniform sampler2D HU,HV,PC;uniform vec4 VW,FP;uniform vec2 RO;uniform vec4 CM;uniform vec3 LA,LB;vec3 TT=vec3(1.);uniform float KD,CY,KK,PS;uniform vec3 DQ[10];uniform vec4 ST[10];uniform float SA[10];
float li(float c){return c*c*(.35*c+.65);}vec3 li(vec3 c){return c*c*(.35*c+.65);}
const float A9=1.9;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
uniform sampler2D FC;float LG=0.;float shot9(vec2 q,float f){q=clamp(q,.004,.996);float t=floor(f/3.);vec2 c=vec2(mod(t,4.),floor(t/4.));vec4 x=textureLod(FC,vec2((c.x+q.x)*.25,1.-(c.y+1.-q.y)/3.),LG);float v=f-t*3.;v=v<.5?x.r:v<1.5?x.g:x.b;return v*v*(.35*v+.65);}
float pic(vec2 p,float l){return li(textureLod(PC,clamp(p,.001,.999),l).r);}
void main(){vec2 q=vec2(VW.x+(uv.x-.5)*ASP/A9/VW.z,1.-(1.-uv.y-VW.y)/VW.z);float l=max(0.,log2(VW.w/(R.y*VW.z)));vec2 c=vec2((q.x-.5)*A9,q.y);float col=0.;
 if(KD<1.5){/* two discs of glass: RF spreads in rings, HIFU runs in straight lines. Both send out their waves; where they meet they are one light, and from there one wave goes through both */
  vec3 a=li(textureLod(HU,q,l).rgb),b=li(textureLod(HV,q,l).rgb);float tt=mod(CY,9.5),dl=length(c-vec2(-.2736,.6267)),dr=length(c-vec2(.2665,.6297)),ds=length((c-vec2(0.,.6241))*vec2(1.,1.));
  float A=0.,B=0.;for(int k=0;k<4;k++){float r=(tt-.25-float(k)*.55)*.165;if(r>0.){float f=smoothstep(0.,.03,r)*(1.-smoothstep(.36,.47,r));A+=exp(-pow((dl-r)/.017,2.))*f;B+=exp(-pow((dr-r)/.018,2.))*f;}}
  float hit=smoothstep(1.75,2.35,tt)*(1.-smoothstep(8.2,9.3,tt)),fl=hit*(.62+.75*exp(-max(0.,tt-2.3)*1.1)+.05*sin(T*2.1));
  float J=0.;for(int k=0;k<3;k++){float r=(tt-2.35-float(k)*.75)*.26;if(r>0.) J+=exp(-pow((ds-r)/(.030+.05*r),2.))*exp(-r*.9);}
  float al=.045+.17*hit*smoothstep(.75,.05,ds)*smoothstep(2.4,4.6,tt);/* where both are, they strengthen each other */float bo=smoothstep(.438,.42,dl)*smoothstep(.438,.42,dr);
  float eye=.03+.97*smoothstep(.054,.064,min(dl,dr));a.r*=eye;b.r*=eye;
  col=a.r*(.55+.45*hit)+a.g*(al+1.15*A+.95*J+.35*bo*A*B)+a.b*(al+1.05*B+.95*J+.35*bo*A*B)+b.r*fl*.24+fl*bo*(a.g+a.b)*.36*exp(-ds*ds*9.)+fl*(.034*exp(-ds*ds*22.));
  /* the hand sends out waves of its own: each runs from where it was made, and the grooves it crosses light up */
  float hw=0.;for(int k=0;k<10;k++){if(SA[k]<=.003) continue;float r=ST[k].z;hw+=exp(-pow((length(c-ST[k].xy)-r)/(.010+.045*r),2.))*SA[k];}hw=min(hw,1.6);col+=(a.g+b.g)*hw*.95+(a.r+b.r)*hw*.20;
 }else if(KD<2.5){/* the marlin: its own picture, and it swims */
  vec2 p=vec2(.5+(q.x-.5)*FP.z+FP.x,.5+(q.y-.5)*FP.z*FP.w+FP.y);float ti=T*1.9;
  float s=clamp((p.x-.16)/.84,0.,1.),body=exp(-pow((p.y-.485)/.27,2.));float am=(.0040+.038*s*s)*body,ph=p.x*6.2-ti;
  p.y-=am*sin(ph)+.0035*sin(T*.7);p.x+=.0035*sin(T*.43)-.004*s*body*cos(ph);
  /* what the body leaves behind runs off, over and over, two at a time so no seam shows */
  float wk=smoothstep(.40,.62,p.x)*smoothstep(.40,.13,abs(p.y-.50))*max(smoothstep(.055,.13,abs(p.y-.485)),smoothstep(.78,.90,p.x));vec2 fl=vec2(-.034,-.008*(vn(p*9.)-.5))*wk;
  float a1=fract(T*.42),a2=fract(T*.42+.5);float v=mix(pic(p+fl*a1,l),pic(p+fl*a2,l),abs(a1*2.-1.));
  /* light from above comes and goes in shafts, and plays on its back */
  vec2 e=(p-vec2(.21,1.10))*vec2(1.55,1.);float an=atan(e.x,-e.y),sh=vn(vec2(an*15.+T*.10,T*.13))*.6+vn(vec2(an*34.-T*.14,T*.21+4.))*.4,rm=smoothstep(1.15,.10,length(e));
  v*=1.+(sh-.46)*1.9*rm;v+=max(0.,sh-.50)*.085*rm*smoothstep(1.05,.25,abs(an)*1.3);
  float ca=vn(vec2(p.x*22.-T*.5,p.y*17.+T*.35))*vn(vec2(p.x*15.+T*.42,p.y*24.-T*.3)+7.);v*=1.+(ca-.25)*.9*smoothstep(.16,.05,abs(p.y-.52))*smoothstep(.2,.4,p.x);
  col=v*LA.x*mix(.42,1.,smoothstep(1.15,.15,length((p-vec2(.50,.52))*vec2(1.,1.35))));
 }else if(KD>8.5){/* the marlin, a film: it swims for itself; round it the sea, light that comes down in shafts */
  vec2 mr=(q-.5)*vec2(A9,1.);mr=vec2(RO.x*mr.x+RO.y*mr.y,RO.x*mr.y-RO.y*mr.x)/vec2(A9,1.);/* on an upright screen it dives */vec2 p=.5+mr*FP.z+FP.xy+vec2(.010*sin(T*.21),.012*sin(T*.33+1.));float foam=0.;vec2 wq=c;{vec2 dp=vec2(0.);for(int k=0;k<10;k++){if(SA[k]<=.002) continue;vec2 d=c-ST[k].xy;float r2=dot(d,d),w=exp(-r2*95.)*SA[k];vec2 pr=vec2(-ST[k].w,ST[k].z);dp+=ST[k].zw*w+pr*w*sin(dot(d,ST[k].zw)*60.+SA[k]*9.)*.7;foam+=w*length(ST[k].zw)*(.35+.65*vn(d*24.+SA[k]*vec2(3.,-4.)));}wq=c-dp*1.5;}/* the hand moves the water, never the fish: only wq is bent, and the fish stands before it */float in9=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.),r9=textureLod(PC,clamp(p,.002,.998),0.).r,v=li(r9)*in9,fi=r9;for(int k=0;k<4;k++){vec2 t9=k==0?vec2(.0045,0.):k==1?vec2(-.0045,0.):k==2?vec2(0.,.008):vec2(0.,-.008);fi=min(fi,textureLod(PC,clamp(p+t9,.002,.998),0.).r);}fi=smoothstep(.030,.075,fi)*in9;foam*=1.-.92*fi;
  vec2 e=(wq-vec2(-.42,1.16));float an=atan(e.x,-e.y),sh=vn(vec2(an*13.+T*.10,T*.12))*.6+vn(vec2(an*21.-T*.13,T*.19+4.))*.4,rm=smoothstep(1.35,.05,length(e));float ry=smoothstep(.34,.98,sh);ry=ry*rm*rm*1.05;
  float deep=.020*smoothstep(.0,1.,q.y)+.030*exp(-dot(e,e)*2.2);/* motes that drift past, few and soft */float mo=0.;for(int k=0;k<3;k++){float gs=9.+7.*float(k);vec2 g=wq*gs+vec2(-T*(.55+.25*float(k)),T*.05+sin(T*.2+float(k))*.3),i=floor(g),o=vec2(h2(i),h2(i+3.7));if(h2(i+9.1)>.07) continue;float d=length(g-i-.15-o*.7);mo+=smoothstep(.075,.0,d)*(.10+.5*ry+.06*rm);}
  col=v*LA.x*(1.+ry*.9)+deep+ry*.13+mo*.26+foam*1.15;
 }else if(KD>7.5){/* the rain, a film */col=li(textureLod(PC,q,0.).r)*LA.x;
 }else if(KD>6.5){/* no place at all: the work on a white wall, and one lamp on it */vec2 p=(c-FP.xy)/FP.zw*.5+.5;float v=li(textureLod(PC,clamp(p,.004,.996),max(0.,log2(PS/(R.y*VW.z*FP.w*2.)))).r);vec2 d=(c-vec2(FP.x+.012*sin(T*.31),FP.y+.03))*vec2(1.,1.10);float r=length(d);col=v*(.92*exp(-pow(r/.40,2.6)))*LA.x;
  /* the colours are hidden. The hand holds a camera: only what stands in its window has the colour it was made in, a little nearer */
  if(CM.z>.003){vec2 hs=vec2(.150,.190)*CM.w*mix(.86,1.,CM.z),g9=c-CM.xy;vec2 k9=abs(g9)-hs+.018*CM.w;float bx9=length(max(k9,0.))+min(max(k9.x,k9.y),0.)-.018*CM.w;float px=1./(R.y*VW.z),in9=smoothstep(px,-px,bx9)*CM.z;
   vec2 pc=(CM.xy+g9/1.10-FP.xy)/FP.zw*.5+.5;vec3 k3=li(textureLod(HV,clamp(pc,.004,.996),max(0.,log2(PS/(R.y*VW.z*FP.w*2.2)))).rgb);float lm=max(dot(k3,vec3(.30,.59,.11)),.0004);col=mix(col*(1.-.30*CM.z*exp(-max(bx9,0.)*9.)),lm*.88,in9);TT=mix(vec3(1.),k3/lm,in9);
   vec2 q9=hs-abs(g9);float bw=smoothstep(.0016+px,.0016,abs(bx9));float len=.050*CM.w;float near=float(q9.x<len&&q9.y<len);col=mix(col,1.6,bw*near*CM.z);TT=mix(TT,vec3(1.),bw*near*CM.z);col+=smoothstep(.0008+px,.0008,abs(bx9))*(1.-near)*.10*CM.z;}
 }else if(KD<3.5||KD>4.5){vec3 a=li(textureLod(HU,q,l).rgb),b=li(textureLod(HV,q,l).rgb);col=dot(a,LA)+dot(b,LB);
  if(KD>4.5&&KD<5.5){/* a light that is drawn slowly over the cloth */vec2 d=(c-vec2(FP.x+FP.z*sin(T*.16),FP.y))*vec2(1.,1.25);col*=mix(.30,1.30,exp(-dot(d,d)*2.6));}
 }else{/* rain on the tiles */
  float dn=T*.35;vec2 w=vec2(vn(vec2(q.x*70.,q.y*26.+dn*9.)),vn(vec2(q.x*64.+9.,q.y*30.+dn*11.)))-.5;vec3 a=li(textureLod(HU,q+w*vec2(.0022,.0036),l).rgb);float door=li(textureLod(HV,q,l).r);
  col=dot(a,LA)+door*LB.x;float roof=smoothstep(.012,.07,a.r+a.g*.6);
  /* where a drop strikes: a small crown, a ring of water, gone in a moment */
  for(int k=0;k<3;k++){float gs=k==0?8.5:k==1?13.:21.;vec2 g=c*gs+float(k)*3.7;LG=max(0.,log2(float(textureSize(FC,0).x)*.25*gs*.92/(R.y*VW.z))-.35);for(int m=0;m<2;m++){vec2 j=floor(g)-vec2(0.,float(m));float r0=h2(j+float(k)*31.),pr=.80+1.3*r0,ph=T/pr+h2(j+7.),n=floor(ph),tm=fract(ph)*pr/(k==0?.62:.50);if(tm>1.) continue;vec2 o=vec2(h2(j+n*1.7),h2(j+n*2.3+5.))*.60+.20;vec2 sq=(j+o-float(k)*3.7)/gs;float on=smoothstep(.015,.10,li(textureLod(HU,vec2(sq.x/A9+.5,sq.y),3.).r));if(on<.03) continue;vec2 e=(g-j-o)*.92+vec2(.5,.355);if(e.x<=0.||e.x>=1.||e.y<=0.||e.y>=1.) continue;vec2 w9=(e-vec2(.5,.355))*vec2(2.05,e.y<.355?2.75:1.45);float fr=4.+22.*tm;col+=mix(shot9(e,floor(fr)),shot9(e,floor(fr)+1.),fract(fr))*on*(1.-smoothstep(.55,1.,length(w9)))*(1.-smoothstep(.55,1.,tm))*(k==0?2.6:2.3);}}
  /* the rain itself, near and far; it is bright where the light stands behind it */
  float bk=mix(.12,1.,smoothstep(.30,1.05,q.y))*(.65+.35*smoothstep(1.,.0,abs(c.x+.35)));for(int k=0;k<5;k++){float f=float(k),de=1.+f*.85,sc=26.*de,x=c.x*sc+q.y*sc*.055+f*13.7,i=floor(x),r=h1(i+f*57.),sp=(3.1-.32*f)*(.85+.3*r),y=q.y*(1.25+.55*f)+T*sp+r*37.,j=floor(y),r2=h1(i*1.7+j*3.1+f);if(r2<.42) continue;float fx=fract(x)-.5-(r2-.7)*.8,fy=fract(y),ln=.20+.10*f;float st=exp(-fx*fx*(260./(1.+f*.5)))*smoothstep(0.,.03,fy-.1)*smoothstep(ln+.1,.1+ln*.2,fy);col+=st*bk*(.34/(1.+f*.42))*LB.y;}
  /* and from the ends of the tiles it falls again: it gathers, hangs, lets go */
  for(int k=0;k<10;k++){vec3 d=DQ[k];if(d.z<=0.) continue;float f=float(k),pr=.62+.55*h1(f+2.),ph=fract(T/pr+h1(f*3.));vec2 s=(c-d.xy)/d.z;s.x+=.0015*sin(T*2.+f)/d.z;if(abs(s.x)>.05) continue;
   float gr=smoothstep(0.,.50,ph),rl=max(0.,ph-.50)*pr,y=-.011*gr-4.9*rl*rl,sz=.0068*mix(.45,1.,gr),st=1.+min(rl*16.,3.4);vec2 e=vec2(s.x*(1.+min(rl*3.,.7)),(s.y-y)/st);float dd=length(e)/sz;if(dd<1.2){float in9=smoothstep(1.1,.85,dd),lo=smoothstep(.2,-.9,e.y/sz);col=mix(col,col*.55,in9*.7);col+=in9*(.05+.34*lo*smoothstep(.2,.9,dd)+.10*smoothstep(.6,1.,dd))+smoothstep(.34,.05,length(e/sz-vec2(-.25,.40)))*.8;}}
 }
 /* night comes in from the sides, and where words stand */{vec2 v9=(c-vec2(0.,.56))*vec2(.80,1.15);col*=mix(.20,1.06,exp(-dot(v9,v9)*1.7));if(KD>7.5&&KD<8.5)col*=1.12;float px9=uv.y;col*=(1.-.72*smoothstep(.84,1.02,px9+(ASP<.8?-.2:0.)))*(ASP<.8?1.:mix(.07,1.,smoothstep(.10,.31,px9)));}
 vec2 sd=min(q,1.-q);col*=smoothstep(0.,.05,sd.x+(VW.z>.98&&ASP<A9?1.:0.))*smoothstep(-.02,.10,1.-q.y+(VW.y<.02?.045:0.))*smoothstep(-.02,.16,q.y);
 vec3 v=vec3(col)*TT*vec3(1.,.996,.988)*I*1.5;v=v/(1.+max(max(v.r,v.g),v.b)*.42);v=pow(max(v,0.),vec3(.4545));v=mix(v,v*v*(3.-2.*v),.62);v+=(ign(gl_FragCoord.xy)-.5)*.0042;o=vec4(v*KK,KK);}`;

  var BUBV = `#version 300 es
in vec2 q;in vec4 a;in float g;uniform vec4 VW;uniform float ASP;out vec2 e;out vec2 cc;out float G;out float S9;const float A9=1.9;void main(){vec2 c=a.xy+q*a.z;e=q;cc=c;G=g;S9=smoothstep(.0046,.0014,a.z);vec2 pq=vec2(c.x/A9+.5,c.y);float ux=(pq.x-VW.x)*A9*VW.z/ASP+.5,uy=1.-((1.-pq.y)*VW.z+VW.y);gl_Position=vec4(ux*2.-1.,uy*2.-1.,0.,1.);}`;
  var BUBF = `#version 300 es
precision highp float;in vec2 e;in vec2 cc;in float G;in float S9;uniform sampler2D PC;uniform vec4 FP;uniform vec2 RO;uniform float LI9,T,KK;out vec4 o;const float A9=1.9;float li(float c){return c*c*(.35*c+.65);}void main(){float r=length(e);if(r>1.) discard;float z=sqrt(max(0.,1.-r*r)),aa=smoothstep(1.,.90,r);vec2 n=e;/* it shows what is round it upside down, small and bright at the edge */vec2 q=vec2(cc.x/A9+.5,cc.y)-n*(.020+.05*r*r);vec2 mr=(q-.5)*vec2(A9,1.);mr=vec2(RO.x*mr.x+RO.y*mr.y,RO.x*mr.y-RO.y*mr.x)/vec2(A9,1.);vec2 p=.5+mr*FP.z+FP.xy;float v=li(textureLod(PC,clamp(p,.002,.998),0.).r)*LI9;float rim=pow(r,5.),top=smoothstep(.30,.0,length(e-vec2(-.34,.46))),low=smoothstep(.55,.95,r)*smoothstep(.2,-.9,e.y);float col=v*.55+rim*(.16+.30*smoothstep(-.6,.9,e.y))+top*1.15+low*.22;col+=S9*.50*(1.-.5*r);float a=aa*G*mix(.30+.70*max(rim,max(top,.25)),.85,S9);vec3 c3=vec3(col)*1.5;c3=c3/(1.+c3*.42);c3=pow(max(c3,0.),vec3(.4545));c3=mix(c3,c3*c3*(3.-2.*c3),.62);o=vec4(c3*a*KK,a*KK);}`;
  /* out of focus: what has just been drawn, seen through a lens set nearer. Bright points open into discs, as they do before an eye. BK: how wide, which smaller copy, how much light is left, how dark it is on the side where words stand */
  var LENS = COMMON + `uniform sampler2D PV;uniform vec4 BK;uniform float SD;void main(){vec3 s=vec3(0);float w=0.;for(int i=0;i<44;i++){float f=(float(i)+.5)/44.,d=sqrt(f)*BK.x,a=float(i)*2.39996;vec3 c=textureLod(PV,clamp(uv+vec2(cos(a)/ASP,sin(a))*d,.002,.998),BK.y).rgb;float l=1.+7.*c.g*c.g*c.g;s+=c*l;w+=l;}s/=w;vec2 q=(uv-vec2(.5-.10*SD,.52))*vec2(1.,.9);s*=BK.z*mix(1.,mix(.70,1.12,exp(-dot(q,q)*2.6)),BK.w);s*=1.-.52*SD*smoothstep(.52,.86,uv.x);s+=(ign(gl_FragCoord.xy)-.5)*.0044;o=vec4(s,1.);}`;
  var par = gl.getExtension("KHR_parallel_shader_compile");
  function prog(f, only){ function sh(t, c){ var q = gl.createShader(t); gl.shaderSource(q, c); gl.compileShader(q); return q; } var p = gl.createProgram(), q = sh(gl.FRAGMENT_SHADER, only ? f.replace(HEAD, HEAD + "#define " + (only === 1 ? "ONLY" : only) + "\n") : f); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, q); gl.linkProgram(p);
    var c = {}, ok = false; p.done = function(){ return ok || !par || gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR); }; p.sure = function(){ if (ok) return p; if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("hall: " + gl.getShaderInfoLog(q) + gl.getProgramInfoLog(p)); ok = true; return p; }; p.u = function(n){ return n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n)); }; return p; }
  var pAir, pHall, aAir, aHall, nAir, nHall, gAir, gHall, tM, tN, tB, fb, vw = 0, vh = 0, tMan, water, ear = 0;

  /* ---- the name as a field of distances, so its edge stays sharp from any distance ---- */
  var ADV = 935, LINE = 940, NW = 1536, NH = 768, FU = .82, tower = false;   /* FU: field pixels to a font unit */
  function paintName(g){ [["한", 0], ["힌", ADV]].forEach(function(q){ g.save(); g.translate(tower ? (q[1] ? 0 : 0) : q[1], tower && !q[1] ? -LINE : 0); var r = new Path2D(); r.addPath(new Path2D(G[q[0]][0].d)); r.addPath(new Path2D(G[q[0]][1].d)); g.fill(r, "evenodd"); G[q[0]].slice(2).forEach(function(s){ g.fill(new Path2D(s.d)); }); g.restore(); }); }
  var NX, NY; function plan(){ NW = tower ? 768 : 1536; NH = tower ? 1536 : 768; FU = tower ? .76 : .82; NX = -((NW / FU) - (tower ? 872 : ADV + 820)) / 2 + (tower ? 30 : 40); NY = 98 + ((NH / FU) - (tower ? 891 + LINE : 891)) / 2; } plan();   /* left edge and foot of the field in font units (foot measured below the base line) */
  function field(){
    var c = document.createElement("canvas"); c.width = NW; c.height = NH; var g = c.getContext("2d", { willReadFrequently:true }); g.fillStyle = "#000"; g.fillRect(0, 0, NW, NH); g.setTransform(FU, 0, 0, FU, -NX * FU, NH - NY * FU); g.fillStyle = "#fff"; paintName(g);
    var d = g.getImageData(0, 0, NW, NH).data, N = NW * NH, INF = 1e10, a = new Float64Array(N), b = new Float64Array(N), i, m = Math.max(NW, NH), f = new Float64Array(m), z = new Float64Array(m + 1), v = new Uint16Array(m);
    for (i = 0; i < N; i++){ var x = d[i * 4] / 255; a[i] = x === 1 ? 0 : x === 0 ? INF : Math.pow(Math.max(0, .5 - x), 2); b[i] = x === 1 ? INF : x === 0 ? 0 : Math.pow(Math.max(0, x - .5), 2); }
    function run(A, o0, st, len){ var q, k, s, r; v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = A[o0]; for (q = 1, k = 0, s = 0; q < len; q++){ f[q] = A[o0 + q * st]; var q2 = q * q; do { r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } for (q = 0, k = 0; q < len; q++){ while (z[k + 1] < q) k++; r = v[k]; A[o0 + q * st] = f[r] + (q - r) * (q - r); } }
    [a, b].forEach(function(A){ for (i = 0; i < NW; i++) run(A, i, NW, NH); for (i = 0; i < NH; i++) run(A, i * NW, 1, NW); });
    var out = new Uint8Array(N * 2); for (i = 0; i < N; i++){ var s = Math.sqrt(b[i]) - Math.sqrt(a[i]); out[i * 2] = clamp(.5 + s / 32) * 255; out[i * 2 + 1] = d[i * 4]; }
    return out;
  }
  /* smaller and smaller copies of the name, each one softened: the farther the light has gone, the softer its edge */
  function nameTex(){ var t = gl.createTexture(), a = field(), w = NW, h = NH, l = 0; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    /* turned over here: the field is written from its foot up */
    var q = new Uint8Array(a.length), y; for (y = 0; y < h; y++) q.set(a.subarray((h - 1 - y) * w * 2, (h - y) * w * 2), y * w * 2); a = q;
    while (true){ gl.texImage2D(gl.TEXTURE_2D, l, gl.RG8, w, h, 0, gl.RG, gl.UNSIGNED_BYTE, a); if (w === 1 && h === 1) break; var W2 = Math.max(1, w >> 1), H2 = Math.max(1, h >> 1), s = new Uint8Array(W2 * H2 * 2), x, i, j, ka = [1, 3, 3, 1];
      for (y = 0; y < H2; y++) for (x = 0; x < W2; x++){ var r = 0, e = 0; for (j = 0; j < 4; j++) for (i = 0; i < 4; i++){ var X = Math.min(w - 1, Math.max(0, x * 2 + i - 1)), Y = Math.min(h - 1, Math.max(0, y * 2 + j - 1)), k = ka[i] * ka[j]; r += a[(Y * w + X) * 2] * k; e += a[(Y * w + X) * 2 + 1] * k; } s[(y * W2 + x) * 2] = r / 64; s[(y * W2 + x) * 2 + 1] = e / 64 + .5; }
      a = s; w = W2; h = H2; l++; }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  /* cloudy concrete, the same on every visit */
  function noiseTex(){ var N = 512, a = new Float32Array(N * N), s = 11, oct, amp = .5; function rnd(){ s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (oct = 4; oct <= 256; oct *= 2){ var g = new Float32Array(oct * oct), i, x, y; for (i = 0; i < g.length; i++) g[i] = rnd(); for (y = 0; y < N; y++) for (x = 0; x < N; x++){ var fx = x / N * oct, fy = y / N * oct, x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var x1 = (x0 + 1) % oct, y1 = (y0 + 1) % oct; a[y * N + x] += amp * mix(mix(g[y0 * oct + x0], g[y0 * oct + x1], u), mix(g[y1 * oct + x0], g[y1 * oct + x1], u), v); } amp *= .56; }
    var lo = 1e9, hi = -1e9; a.forEach(function(v){ lo = Math.min(lo, v); hi = Math.max(hi, v); }); var q = new Uint8Array(N * N); for (var k = 0; k < q.length; k++) q[k] = (a[k] - lo) / (hi - lo) * 255;
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, q); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; }

  /* someone who has come to look: seen from behind, a long coat, hands in the pockets */
  function manTex(){ var c = document.createElement("canvas"); c.width = 256; c.height = 512; var g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 256, 512); g.setTransform(2.56, 0, 0, 2.56, 0, 0); g.fillStyle = "#fff";
    MAN.forEach(function(d, i){ g.save(); if (i){ g.translate(50, 0); g.scale(i > 2 ? .98 : .82, 1); g.translate(-50, 0); } g.fill(new Path2D(d)); g.restore(); });
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  /* the water: a field of heights, stepped 120 times a second. It runs round in x, so the hall can be as long as it likes */
  function makeWater(){ var ok = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"), w = ok ? 640 : 1, h = ok ? 256 : 1, t = [0, 1].map(function(){ var q = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, q); if (ok) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return q; });
    var P = [4, 1.6], p = ok && prog(HEAD + "in vec2 uv;out vec4 o;uniform sampler2D W;uniform vec4 DR;uniform vec2 P;void main(){vec2 t=1./vec2(textureSize(W,0));vec2 c=texture(W,uv).rg;float s=texture(W,uv+vec2(t.x,0)).r+texture(W,uv-vec2(t.x,0)).r+texture(W,uv+vec2(0,t.y)).r+texture(W,uv-vec2(0,t.y)).r;float h=(2.*c.r-c.g+.36*(s-4.*c.r))*.989;/* what is as small as the cells themselves is not water */h=mix(h,s*.25,.045);h*=mix(1.,.93,smoothstep(.82,1.,uv.y));vec2 d=(uv-DR.xy);d.x-=floor(d.x+.5);d*=P;h+=DR.z>0.?DR.w*.62*exp(-dot(d,d)/(DR.z*DR.z*1.9)):DR.w*exp(-d.y*d.y/(DR.z*DR.z))*exp(-d.x*d.x*.7);o=vec4(h,c.r,0,1);}"), f = gl.createFramebuffer(), i = 0, last = 0, rest = 0, q = [], till = 0, now = 0, plan = [], beat = 0;
    function step(){ beat += 8.333; while (plan.length && plan[0][0] <= beat) q.push(plan.shift().slice(1)); var d = q.shift(); if (d && o.sound) o.sound(d[0] - ear, d[2], d[3]); gl.useProgram(p.sure()); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t[i]); gl.uniform1i(p.u("W"), 5); gl.uniform2f(p.u("P"), P[0], P[1]); gl.uniform4f(p.u("DR"), d ? d[0] / P[0] : 0, d ? d[1] / P[1] : 0, d ? d[2] : 1, d ? d[3] : 0); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t[1 - i], 0); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); i = 1 - i; }
    return { P:P, score:function(list, x){ if (!ok) return; var end = 0; plan = list.map(function(d){ end = Math.max(end, d[0]); return [beat + d[0], x + d[1], d[2], d[3], d[4]]; }).sort(function(a, b){ return a[0] - b[0]; }); till = Math.max(till, (o.exact ? now : performance.now()) + end + 5200); }, drop:function(x, z, r, s){ if (!ok) return; q.push([x, z, r, s]); if (q.length > 40) q.shift(); till = (o.exact ? now : performance.now()) + 5200; }, flow:function(ms){ var d = Math.max(0, ms - (last || ms)); last = ms; if (!o.exact && d > 120) d = 16; now = ms; if (!ok || ms > till && !q.length) return; rest += Math.min(d, 900); var n = Math.floor(rest / 8.333); rest -= n * 8.333; if (d < 120) n = Math.min(n, 6); while (n-- > 0) step(); }, wet:function(ms){ return ok && ms < till; }, bind:function(){ gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t[i]); } }; }

  /* ---- pictures ---- */
  function load(src, then, first){ var im = new Image(); im.decoding = "async"; if (first) im.fetchPriority = "high"; im.onload = function(){ (im.decode ? im.decode() : Promise.resolve()).then(function(){ then(im); }, function(){ then(im); }); }; im.onerror = function(){ then(null); }; im.src = src; }
  function put(l, im, full){ if (!full && l.full) return; l.im = im; l.w = im.width; l.h = im.height; l.ok = 1; if (full) l.full = 1; l.fresh = 1; o.dirty && o.dirty(); }
  /* no picture is needed for the name; they come while it is being looked at, the nearest first */
  var hold = true, held = [], began = false;
  function pour(){ if (hold || !held.length) return; var q = held.shift(); put(q[0], q[1], q[2]); if (held.length) requestAnimationFrame(pour); }
  function keep(l, full){ return function(im){ if (!im) return; held.push([l, im, full]); if (held.length === 1) pour(); }; }
  function fetchAll(){ if (began) return; began = true; L.forEach(function(l){ if (stageKey(l)){ l.w = l.w || 1600; l.h = l.h || 900; } }); L.forEach(function(l, i){ if (l.thumb && !stageKey(l)) load(l.thumb, keep(l, 0), i === 1); }); L.forEach(function(l, i){ if (l.src && !stageKey(l)) load(l.src, keep(l, 1), i === 1); }); }
  function free(){ if (!hold) return; hold = false; pour(); }
  function tex(l){ if (!l.ok) return null; if (l.t && !l.fresh) return l.t; if (!l.t) l.t = gl.createTexture(); l.fresh = 0; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, l.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); var im = l.im, big = 2560; if (im.width > big){ var c = document.createElement("canvas"); c.width = big; c.height = Math.round(im.height * big / im.width); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); im = c; }
    if (l.holes || im.nodeName === "VIDEO") gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); var vid9 = im.nodeName === "VIDEO"; if (!vid9) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, vid9 ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return l.t; }

  /* ---- where things stand ---- */
  function cut(w, h){ return Math.round(h * (h > w ? .6 : .655)); }
  function rest(l, W, H){ var u = W < H * 1.2 && l.up || W < H * 1.75 && l.mid || {}, fo = u.focus || l.focus || [.5, .5], at = u.at || l.at || [.5, .5], k = u.stand ? Math.min(W / l.w, H / l.h) * u.stand : Math.max(W / l.w, H / l.h) * (u.zoom || l.zoom || 1), w = l.w * k, h = l.h * k; /* smaller than its window (only on its own white): it stands on the floor */ return [w < W ? (W - w) / 2 : Math.min(0, Math.max(W - w, W * at[0] - w * fo[0])), h < H ? H - h : Math.min(0, Math.max(H - h, H * at[1] - h * fo[1])), w, h]; }
  function crop(l){ return l.crop || [0, 0, 1, 1]; }
  /* every picture hangs whole on the wall, in its own proportions: never cut, never enlarged past its room */
  var FL = .76; function floorAt(){ return up ? .64 : FL; }
  function hang(l, x){ if (!l) return [0, 0, 1, 1]; if (l.rect) return [x + l.rect[0], l.rect[1], l.rect[2], l.rect[3]]; if (!l.ok) return [x, .5, asp / 2, .5]; var c = l.crop || [0, 0, 1, 1], a = l.w * c[2] / (l.h * c[3]), F = floorAt(), top = Math.max(.095, 74 / H), low = up ? .05 : .04, h = F - top - low, w = h * a, m = asp * (up ? .86 : .74); if (w > m){ w = m; h = w / a; } var y = low + h / 2; if (up) y = low + (F - top - low) / 2; return [x, y, w / 2, h / 2]; }
  function MANX(){ return tower ? 0 : -.115; }
  var NAMEH = .7, NBOX = [0, 0, 1, 1], two = false;
  var least = 1; function slower(k){ if (least < .36) return false; least = Math.max(.3, least * (k || .75)); size(); return true; }
  /* how finely it draws: 1 is every pixel */ function fine(v){ if (v === undefined) return least; if (Math.abs(v - least) > .01){ least = v; size(); } return least; }
  function build(){ up = H > W; asp = W / H; CUT = cut(W, H) / H;
    var was = tower; tower = asp < .72; if (was !== tower){ plan(); if (tM){ gl.deleteTexture(tM); tM = nameTex(); } }
    var wide = tower ? 812 : ADV + 820 - 60, tall = tower ? 891 + LINE : 891, belt = Math.min(.2, 62 / H), room = CUT - belt, k = Math.min(asp * (tower ? .6 : .7) / wide, room * NAMEH / tall) * ST.size, foot = Math.max(CUT * .05, (room - k * tall) * ST.up);   /* the name stands clear of the bar */   /* k: units to a font unit */
    var x0 = -wide * k / 2 - (tower ? 62 : 42) * k; NBOX = [x0 + NX * k, foot + 98 * k - NY * k, NW / FU * k, NH / FU * k];
    box = { x:W / 2 - wide * k * H / 2, y:H * (CUT - foot - tall * k), w:W, h:tall * k * H, col:0, tall:false }; hung(); }
  function size(){ kept = null; W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1); if (W * dpr > 2560) dpr = 2560 / W; dpr *= least; fit(W, H, dpr); build(); }
  function fit(w, h, d){ var a = Math.round(w * d), b = Math.round(h * d); if (cv.width !== a || cv.height !== b){ cv.width = a; cv.height = b; } var s = Math.min(1, 620 / Math.max(a, b)); a = Math.max(2, Math.round(a * s)); b = Math.max(2, Math.round(b * s)); if (a !== vw || b !== vh){ vw = a; vh = b; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tB); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, vw, vh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); } }
  /* the one that knows the pictures is made behind the opening, the one for the list after it. Nobody waits for them with a frozen page: what needs them is drawn when they are there (o.dirty) */
  var asked = 0; function whole(){ if (pP === null){ pP = prog(PUD); if (!sP) sP = prog(STAGE); if (!dP) dP = prog(DRY); near9(1, 1); } if (aAir) return; aAir = prog(AIR); aHall = prog(HALL); if (asked) return; asked = setInterval(function(){ if (!aAir || !aAir.done() || !aHall.done()) return; if (!gAir){ o.dirty && o.dirty(); grid(); return; } if (!gAir.done() || !gHall.done()) return; clearInterval(asked); asked = 0; o.dirty && o.dirty(1); }, 40); }
  function grid(){ if (gAir) return; gAir = prog(AIR, "GRID"); gHall = prog(HALL, "GRID"); }
  /* asking is ordering: whoever comes in by a direct link has not seen the opening, where these are usually made */
  function fullReady(){ whole(); return !!aAir && aAir.done() && aHall.done(); } function gridReady(){ whole(); return !!gAir && gAir.done() && gHall.done(); }
  function start(){ aAir = aHall = gAir = gHall = null; nAir = nHall = prog(POOL, 1); gl.bindVertexArray(gl.createVertexArray()); tM = nameTex(); tN = noiseTex(); tMan = manTex(); water = makeWater(); tB = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tB); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); fb = gl.createFramebuffer(); vw = 0; wB = null; plates(); }
  /* the rendered plates. They come while the first drop is on its way */
  var PL = ["lu", "ld", "ru", "rd", "run", "m", "film", "md"], pT = [], got = 0, gotAt = 0;
  function plates(){ got = 0; gotAt = 0; PL.forEach(function(n, i){ var t = pT[i] = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, n === "m" || n === "md" ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (n === "film") return; (function again(tries){ load("img/spring/" + n + ".webp" + (tries ? "?" + tries : ""), function(im){ if (gl.isContextLost()) return; /* one picture that does not come must not keep the others dark: asked for twice more, then done without */ if (!im){ if (tries < 2) setTimeout(function(){ again(tries + 1); }, 400 + 800 * tries); else if (++got === PL.length - 1) gotAt = performance.now(); return; } if (n === "run"){ /* the still, until the film runs */ gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, pT[6]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); fmT = -1; } gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      if (n !== "m" && n !== "run"){ gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } if (++got === PL.length - 1){ gotAt = performance.now(); o.dirty && o.dirty(); } }, 1); })(0); }); }
  /* the film runs only while the pool is on the screen; until it is there (or where it may not run) one still of it stands in */
  var fm = null, fmT = -1, fmOff = 0; function film(){ if (still0 || o.flat || o.exact) return; if (!fm){ fm = document.createElement("video"); fm.muted = true; fm.loop = true; fm.playsInline = true; fm.setAttribute("muted", ""); fm.setAttribute("playsinline", ""); fm.preload = "auto"; whole9(fm, "img/spring/run.mp4"); }
    if (fm.paused){ var p = fm.play(); if (p && p.catch) p.catch(function(){}); } clearTimeout(fmOff); fmOff = setTimeout(function(){ fm.pause(); }, 600);
    if (got < PL.length - 1 || fm.readyState < 2 || fm.currentTime === fmT) return; fmT = fm.currentTime; gl.activeTexture(gl.TEXTURE7 + 6); gl.bindTexture(gl.TEXTURE_2D, pT[6]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fm); } catch (e) {} gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); }
  var pB = [0, 0, 1, 1], pU = .42, pS = 1, LINE0 = .38, EYE0 = .10;
  /* where the name hangs over the pool: one line, or on a phone one letter over the other */
  function hung(){ var w = tower ? 812 : ADV + 820 - 60, h = tower ? 891 + LINE : 891, k = Math.min((tower ? .43 : .42) / h, asp * (tower ? .60 : .60) / w), x0 = -w * k / 2 - (tower ? 62 : 42) * k; pU = h * k; pB = [x0 + NX * k, 98 * k - NY * k, NW / FU * k, NH / FU * k]; pS = Math.max(.5, Math.min(1, asp / 1.5)); }
  start();
  cv.addEventListener("webglcontextlost", function(e){ e.preventDefault(); });
  cv.addEventListener("webglcontextrestored", function(){ L.forEach(function(l){ l.t = null; l.fresh = 1; }); start(); size(); o.dirty && o.dirty(); });

  /* ---- one frame. s: eye x y z, sun x y z (from the eye's own place), windows, light, air ---- */
  var DAY = .56, DIST = 1.25, EYE = .17, GAPW = .42;
  function kind(l){ return l.name ? 0 : l.paper ? 2 : l.ok ? 1 : 3; }
  var wB = null, wF = null, wW = 0, wH = 0, fellAt = 0;
  function pool(s, over){ var p = nHall.sure(), u = p.u, now = s.now || performance.now(), i; if (!s.dry && !o.flat && !still0){ /* where the spring comes in, the pool never rests; too small to be heard */ if (now - fellAt > 95){ fellAt = now; var x9 = -asp / 2 + .235 * pS, dn9 = .117 * pS, z9 = DIST - .125 / dn9, w9 = (DIST - z9) / DIST; water.drop(x9 * w9 + (Math.random() - .5) * .07, Math.max(.02, z9) + Math.random() * .03, .010 + Math.random() * .006, .05 + Math.random() * .07); } }
    ear = s.eye[0]; water.flow(now); water.bind(); gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tM); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tN); gl.uniform1i(u("M"), 0); gl.uniform1i(u("NO"), 3); gl.uniform1i(u("WT"), 5);
    ["LU", "LD_", "RU", "RD_", "FU_", "MT", "FV"].forEach(function(n, k){ gl.activeTexture(gl.TEXTURE7 + k); gl.bindTexture(gl.TEXTURE_2D, pT[k]); gl.uniform1i(u(n), 7 + k); });
    film(); gl.uniform1f(u("RUNL"), (s.li[0] / 0.6200 * .3 + s.li[1] / 0.8000 * .7) * (gotAt ? 1 : 0));
    var come = gotAt ? o.flat || still0 || o.exact ? 1 : smooth(0, 900, performance.now() - gotAt) : 0;
    gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform3f(u("E"), s.eye[0], s.eye[1], s.eye[2]); gl.uniform1f(u("D"), DIST); gl.uniform1f(u("ASP"), asp); gl.uniform1f(u("T"), o.flat || still0 ? 0 : (performance.now() / 1000) % 3600); gl.uniform4fv(u("NB"), pB); gl.uniform1f(u("TALLU"), pU); gl.uniform4f(u("WP"), water.P[0], water.P[1], 9, 0); gl.uniform4f(u("RG"), s.rg[0], 0, 0, s.rg[3]); gl.uniform1f(u("I"), s.light); gl.uniform4f(u("LI"), s.li[0] * come, s.li[1] * come, s.li[2] * come * s.rg[3], s.li[3] * come); gl.uniform1f(u("KK"), s.kk === undefined ? 1 : s.kk); gl.uniform1f(u("HZ"), 1 - LINE0 + EYE0 + (s.tilt || 0)); gl.uniform1f(u("SC"), pS * (s.push || 1)); gl.uniform1f(u("MO"), hand[0] * .02 + (s.out || 0)); var d = s.fallen || [0, 0, 0, 0]; gl.uniform4f(u("DRP"), d[0], d[1], d[2], d[3]); var sp = s.splash || [0, 0, 1, 0, 0], sT = s.splash ? face("img/spring/splash.webp") : null; gl.uniform4f(u("SPL"), sp[0], sp[1], sp[2], sT && sT.t ? sp[3] : 0); gl.uniform1f(u("SPF"), sp[4]); if (sT && !sT.t) gl.uniform4f(u("DRP"), 0, 0, 1, 0);
    /* the water first, small */ var k9 = Math.min(1, 1700 / cv.width) * (.62 + .38 * least), a9 = Math.max(2, Math.round(cv.width * k9)), b9 = Math.max(2, Math.round(cv.height * k9)); if (!wB){ wB = gl.createTexture(); wF = gl.createFramebuffer(); wW = 0; } gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, wB); if (wW !== a9 || wH !== b9){ wW = a9; wH = b9; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, a9, b9, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    gl.uniform1i(u("WB"), 0); gl.bindFramebuffer(gl.FRAMEBUFFER, wF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wB, 0); gl.uniform1f(u("PS"), 1); gl.uniform2f(u("R"), a9, b9); gl.viewport(0, 0, a9, b9); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.uniform1i(u("WB"), 15); gl.uniform1f(u("PS"), 2); gl.uniform2f(u("R"), cv.width, cv.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); if (over){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } var fc = s.face; gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, sT && sT.t || fc && fc.t || tN); gl.uniform1i(u("FC"), 14); gl.uniform1f(u("FI"), fc && fc.t ? fc.i : 0); if (fc){ gl.uniform4fv(u("FW"), fc.at); gl.uniform4fv(u("FR"), fc.part); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); return true; }
  function shoot(s){ if (s.st && !s.spring){ var q9 = s.st, ok8 = true, a9 = q9.some(function(q){ return q[1] > .999; }); if (!a9){ s.st = null; if (s.dark){ gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else ok8 = shoot(s); s.st = q9; } q9.forEach(function(q){ if (q[1] > .002) (q[0] === "askal" ? coup : function(c, l){ return stage(q[0], c, l); })(q[1], s.light); }); return ok8; }
    if (s.spring){ if (!s.under) return pool(s); var ok9 = s.under.light > .002 && shoot(s.under) !== false; if (s.kk > .002 || !ok9) pool(s, ok9); return true; }
    var A = s.a, B = s.b, ta = A && tex(A), tb = B && tex(B); if (A && A.name && !B){ pAir = nAir.sure(); pHall = nHall.sure(); } else if (s.tb){ whole(); if (!gridReady()) return false; pAir = gAir.sure(); pHall = gHall.sure(); } else { whole(); if (!fullReady()) return false; pAir = aAir.sure(); pHall = aHall.sure(); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tM); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ta || tN); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tb || tN); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tN);
    ear = (s.base || 0) + s.eye[0]; water.flow(s.now || performance.now()); water.bind(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tMan);
    function set(p){ gl.useProgram(p); gl.uniform1i(p.u("M"), 0); gl.uniform1i(p.u("PA"), 1); gl.uniform1i(p.u("PB"), 2); gl.uniform1i(p.u("NO"), 3); gl.uniform1i(p.u("WT"), 5); gl.uniform1i(p.u("MA"), 6); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, pT[5]); gl.uniform1i(p.u("MT"), 12); gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, pT[7]); gl.uniform1i(p.u("MD"), 13); gl.uniform1f(p.u("BW"), s.bw || 0); gl.uniform1f(p.u("GOT9"), gotAt ? 1 : 0); gl.uniform1f(p.u("MTK"), s.paper || !gotAt || s.tb ? 0 : 0.4200); var mn = s.man || [0, 0, 0, 0]; gl.uniform4f(p.u("MN"), mn[0], mn[1], mn[2], mn[3]); gl.uniform4f(p.u("WP"), water.P[0], water.P[1], s.wave === undefined ? 9 : s.wave, s.base || 0); gl.uniform1f(p.u("TL"), s.tilt || 0); var rg = s.rg || [0, 0, 0, 0]; gl.uniform4f(p.u("RG"), rg[0], rg[1], rg[2], rg[3]); gl.uniform2f(p.u("R"), cv.width, cv.height); gl.uniform3f(p.u("S"), s.sun[0], s.sun[1], s.sun[2]); gl.uniform3f(p.u("E"), s.eye[0], s.eye[1], s.eye[2]); gl.uniform4fv(p.u("NB"), NBOX); gl.uniform4fv(p.u("UA"), A ? crop(A) : [0, 0, 1, 1]); gl.uniform4fv(p.u("UB"), B ? crop(B) : [0, 0, 1, 1]); gl.uniform4fv(p.u("XA"), A && A.paper ? [s.xa, .5, asp / 2, .5] : hang(A, s.xa)); gl.uniform4fv(p.u("XB"), B && B.paper ? [s.xb, .5, asp / 2, .5] : hang(B, s.xb || 0)); gl.uniform1f(p.u("AB"), s.soft || 4.6); gl.uniform1f(p.u("FB"), s.pool || 5); gl.uniform1f(p.u("AM"), s.air0 || 1); gl.uniform1f(p.u("FM"), s.floor0 || 1); gl.uniform2i(p.u("KA_KB"), A ? kind(A) : 3, B ? kind(B) : 3); gl.uniform1f(p.u("I"), s.light); var k = s.sky || [0, 0, 1, 1]; gl.uniform4f(p.u("SK"), k[0], k[1], k[2], k[3]); gl.uniform1f(p.u("CUT"), s.cut || CUT); gl.uniform1f(p.u("ASP"), asp); gl.uniform1f(p.u("D"), DIST); gl.uniform1f(p.u("EY"), s.eye[1]); gl.uniform1f(p.u("TH"), s.th); gl.uniform1f(p.u("T"), o.flat || still0 ? 0 : (performance.now() / 1000) % 3600); gl.uniform1f(p.u("GRD"), s.tb ? s.a.cuts ? s.a.two ? 5 : 4 : 1 : 0); if (s.tb){ if (s.a.cuts) gl.uniform3fv(p.u("G4"), s.a.cuts); gl.uniform1fv(p.u("TB"), s.tb); gl.uniform4fv(p.u("HC"), s.hc || [0, 0, 0, 0]); } }
    set(pAir); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tB, 0); gl.viewport(0, 0, vw, vh); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tB); set(pHall); gl.uniform1i(pHall.u("V"), 4); gl.uniform1f(pHall.u("AIRK"), s.air); gl.uniform1f(pHall.u("WLIT"), s.wlit === undefined ? .16 : s.wlit); gl.uniform1f(pHall.u("FOG"), s.fog || 0); gl.uniform1f(pHall.u("CAU"), s.cau === undefined ? 34 : s.cau); gl.uniform1f(pHall.u("MIR"), s.mir === undefined ? 1 : s.mir); gl.uniform1f(pHall.u("INKF"), s.over || 0); gl.uniform1f(pHall.u("HALO"), s.halo || 0); gl.uniform1f(pHall.u("FALL"), s.fall || 0); gl.uniform1f(pHall.u("DEEP"), s.deep || 0); gl.uniform1f(pHall.u("FLR"), s.floor === undefined ? 1 : s.floor); gl.uniform1f(pHall.u("PAPER"), s.paper || 0); gl.uniform3f(pHall.u("PC"), .953, .949, .933); gl.uniform1f(pHall.u("GAIN"), s.gain === undefined ? 1 : s.gain); gl.viewport(0, 0, cv.width, cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /* the sun stands behind the wall; the hand can carry it */
  /* the first screen's own numbers; ?st={...} changes them while they are being chosen */
  var ST = { rough:1, long:1, dim:1, sun:[-.24, .95, -1.2], air:1.75, th:.012, man:.122, mz:.45, mx:.012, size:.87, up:.61 }; try { Object.assign(ST, JSON.parse(decodeURIComponent((location.search.match(/[?&]st=([^&]*)/) || [])[1] || "{}"))); } catch (e) {}
  var still0 = window.matchMedia("(prefers-reduced-motion:reduce)").matches, hand = [0, 0], SUN = ST.sun, TALL = { sun:[-.1, 1.1, -1.1], man:.1, mz:.36, mx:0 };
  function sunAt(){ return tower ? TALL.sun : SUN; }
  function calm(){ return { spring:1, base:0, eye:[0, EYE0, DIST], cut:LINE0, sun:[0, 1, -1], light:1, rg:[0.1700, 0, 0, 1], li:[0.6200, 0.8000, 2.2000, 1], tilt:0 }; }
  /* from the pool to a work: we go in over the water between the banks, the name goes out, and out of the same dark the work comes on */
  function scene(z, x){ z = clamp(z, 0, Math.max(1, L.length - 1)); if (z >= 1 || !L[0].name){ var r = scene0(z, x), i = Math.min(L.length - 2, Math.floor(z)), f = z - i, la = L[i], lb = f > 0 ? L[x && x.to != null ? x.to : i + 1] : null, a = stageKey(la), b = stageKey(lb); if (!plain && !o.flat && sNear !== Math.round(z)){ sNear = Math.round(z); near9(z); } /* until it is there the place stays dark: never another picture first */ r.bw = la && la.key === "cardnews" || lb && lb.key === "cardnews" ? 1 : 0; if (a || b){ if (a) r.a = BLANK; if (b) r.b = BLANK; r.man = [0, 0, 0, 0]; r.st = []; r.dark = (a || la && la.name) && (b || !lb); if (a && stageReady(a)) r.st.push([a, (1 - smooth(.03, b ? .50 : .52, f)) * stageIn(a)]); if (b && stageReady(b)) r.st.push([b, smooth(a ? .40 : .26, .90, f) * stageIn(b)]); } return r; } var s = calm(); if (!(z > 0)) return s; var e = WALK(z), to = x && x.to != null ? x.to : 1; s.eye[2] = DIST - .30 * e; s.push = 1 + .75 * e; s.out = .74 * e; s.rg = [mix(s.rg[0], 1.5, smooth(0, .5, z)), 0, 0, 1 - smooth(.06, .50, z)]; s.kk = 1 - smooth(.30, .74, z); s.dry = 1; if (L[to] && to > 0){ s.under = scene(to); s.under.light = smooth(.40, 1, z); } return s; }
  function scene0(z, x){
    x = x || {}; var last = Math.max(1, L.length - 1); z = clamp(z, 0, last); var i = Math.min(last - 1, Math.floor(z)), f = z - i, e = WALK(f), a = L[i], b = L[x.to != null ? x.to : i + 1], step = asp + GAPW, ex = step * e, mv = Math.sin(Math.PI * clamp(f)); if (f === 0) b = null;
    var na = a.name ? 1 : 0, w = na * (1 - e), day = b && b.paper ? smooth(.62, 1, f) : 0;
    return { rg:[mix(.3, ST.rough, w), ST.long * w, ST.dim * w, w], base:i * step, a:a, b:b, xa:0, xb:step, eye:[ex, EYE, DIST + .16 * Math.sin(Math.PI * e)], sun:[ex + mix(-.1, sunAt()[0], w) + hand[0], mix(.95, sunAt()[1], w) + hand[1], mix(-1.25, sunAt()[2], w)], th:mix(.005, ST.th, w), cut:mix(a.paper ? DAY : na ? CUT : floorAt(), b ? (b.paper ? DAY : floorAt()) : a.paper ? DAY : na ? CUT : floorAt(), e), light:1, soft:mix(5, 4.6, w), air0:mix(4.6 + 1.2 * mv, 2.2, w), pool:mix(4, 4, w), floor0:mix(5.6, 6, w), mir:mix(1, 1, w), man:look(i, f, step, a, b), wlit:mix(.1, .1, w), air:mix(.17, tower ? 2.3 : ST.air, w) + .25 * mv * mv * (1 - w), fog:(w ? .0035 : .0105 * (e < .5 ? a.fog || 1 : b && b.fog || 1)) + .055 * mv, over:Math.min(1, mv * 1.2) * .42, halo:w, deep:w, floor:up ? mix(.26, 1, w) : 1, fall:mix(.93, up ? .94 : .7, w) * (b && b.paper ? 1 - .8 * smooth(.12, .6, f) : 1), gain:mix(.5, 1.25, w), paper:day, t:0 };
  }
  /* the same one stands before the name and before every work; between two of them the hall is empty */
  function look(i, f, step, a, b){ var on = f < .5, l = on ? a : b; if (l && l.paper) return [(on ? 0 : step) + (up ? asp * .2 : asp * .27), .34, up ? .075 : .09, on ? 1 : smooth(.86, 1, f)]; if (!l || !(l.name || l.ok)) return [0, 0, 0, 0]; if (l.name) return [tower ? TALL.mx : ST.mx, tower ? TALL.mz : ST.mz, tower ? TALL.man : ST.man, on ? 1 - smooth(0, .3, f) : smooth(.7, 1, f)]; if (up || l.alone) return [0, 0, 0, 0]; var h = hang(l, 0); return [(on ? 0 : step) + (l.man === undefined ? h[2] * .62 : l.man), .26, .062, on ? 1 - smooth(0, .2, f) : smooth(.72, .98, f)]; }
  /* the nine together: seen from farther off, each a light of its own. tb: how bright each is, hc: the colour that fills the hall and how much of it */
  var wide = null; function listAt(){ if (wide.box) return wide.box(asp, H); var F = .915, top = Math.max(.086, 70 / H), low = .026, h = F - top - low, a = wide.w / wide.h, w = h * a, m = asp * .86; if (w > m){ w = m; h = w / a; } return [0, low + h / 2, w / 2, h / 2, F]; }
  function list(l, tb, hc, light){ back(); if (!W) size(); else if (cv.width !== Math.round(W * dpr)) fit(W, H, dpr); wide = l; var q = listAt(); l.rect = q.slice(0, 4);
    return shoot({ base:-(asp + GAPW), a:l, b:null, xa:0, xb:9, eye:[0, EYE, DIST], sun:[hand[0] - .1, .95 + hand[1], -1.25], rg:[.3, 0, 0, 0], th:.005, cut:q[4], light:light === undefined ? 1 : light, soft:5, air0:4.8, pool:4, floor0:5.6, mir:1, man:l.man || [q[2] * .86, .27, .06, light === undefined ? 1 : light], wlit:.1, fog:(l.fog || .006) + .05 * hc[3], air:l.air || .12, over:0, halo:0, deep:0, floor:1, fall:l.fall || .9, gain:.5, paper:0, t:0, tb:tb, hc:hc }); }
  /* the same for a canvas of its own (the About page) */
  function listOn(c, l, tb, hc){ var w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; if (!W) size(); var d = Math.min(2, window.devicePixelRatio || 1) * least; if (w * d > 2560) d = 2560 / w; if (!kept) kept = [W, H]; if (W !== w || H !== h){ W = w; H = h; build(); } fit(w, h, d); var k0 = kept, d0 = dpr; kept = null; dpr = d; var there = list(l, tb, hc); kept = k0; dpr = d0; if (there === false) return false; if (c.width !== cv.width || c.height !== cv.height){ c.width = cv.width; c.height = cv.height; } c.getContext("2d", { alpha:false }).drawImage(cv, 0, 0); }
  function listPlace(l, w, h){ wide = l; if (!W) size(); if (w){ var W1 = W, H1 = H, a1 = asp; W = w; H = h; asp = w / h; var q1 = listAt(), o1 = [W / 2 - q1[2] * H, (q1[4] - q1[1] - q1[3]) * H, q1[2] * 2 * H, q1[3] * 2 * H]; W = W1; H = H1; asp = a1; return o1; } var q = listAt(); return [W / 2 - q[2] * H, (q[4] - q[1] - q[3]) * H, q[2] * 2 * H, q[3] * 2 * H]; }
  /* one picture as large as the hall allows. q: how near we have come, 0 far off with the whole room round it, 1 before it */
  function deepAt(l){ var F = up ? .68 : l.F || .86, a = l.w / l.h, h = F - (up ? .14 : .125) - .035, w = h * a, m = asp * (up ? .94 : .93); if (w > m){ w = m; h = w / a; } return [0, up ? .05 + h / 2 : .035 + h / 2, w / 2, h / 2, F]; }
  function deepOn(c, l, q, light){ var w = c.clientWidth, h = c.clientHeight; if (!w || !h || !l.ok) return false; if (!W) size(); var d = Math.min(2, window.devicePixelRatio || 1) * least; if (w * d > 2560) d = 2560 / w; if (!kept) kept = [W, H]; if (W !== w || H !== h){ W = w; H = h; build(); } fit(w, h, d);
    var g = deepAt(l), e = q * q * (3 - 2 * q), z = mix(up ? 1.9 : 2.75, DIST, e); l.rect = g.slice(0, 4);
    var there = shoot({ base:-(asp + GAPW) * 2, a:l, b:null, xa:0, xb:9, eye:[0, mix(.3, EYE, e), z], sun:[-.1, .95, -1.25], rg:[.3, 0, 0, 0], th:.005, cut:g[4], tilt:mix(up ? 0 : .06, 0, e), light:light, soft:5, air0:4.6, mir:1, man:[g[2] * (up ? .5 : .3), .42, .07, light * (1 - smooth(.35, .75, q))], wlit:l.wlit || .1, fog:.02 * (l.fog || 1), air:l.air || .2, over:0, halo:l.halo || 0, deep:0, floor:1, fall:.5, gain:l.gain || .5, paper:0, t:0 });
    if (there === false) return false; if (c.width !== cv.width || c.height !== cv.height){ c.width = cv.width; c.height = cv.height; } c.getContext("2d", { alpha:false }).drawImage(cv, 0, 0); return true; }
  /* somebody looks up out of the pool. src: the picture, k: how much of the face has gathered, 0..1; calm: how still the water is */
  var sNear = -1;
  /* s.k: how far the fires are kindled; s.light: how much of everything is there */
  var pP = null; function puddle(s){ if (!pP) pP = prog(PUD); var a = face("img/spring/coup-ground.webp"), b = face("img/spring/coup-ascal.webp"); if (!pP.done() || !a.t || !b.t) return false; var p = pP.sure(), u = p.u, now = s.now || performance.now();
    ear = 2; water.flow(now); water.bind(); gl.useProgram(p); [[0, tM, "M"], [3, tN, "NO"], [7, a.t, "PV"], [14, b.t, "FC"]].forEach(function(q){ gl.activeTexture(gl.TEXTURE0 + q[0]); gl.bindTexture(gl.TEXTURE_2D, q[1]); gl.uniform1i(u(q[2]), q[0]); }); gl.uniform1i(u("WT"), 5);
    /* the picture fills the screen; on a phone it is drawn smaller, so that the one who stands there is whole */
    /* it stands over the words: from under the bar down to where they begin */
    var ar = 1672 / 941, bar = asp < .8 ? 84 / H : Math.min(.1, 58 / H), z = asp < .8 ? .56 : Math.min(.86, Math.max(.80, asp / ar * .80)) - bar * .3, half = asp / ar / z / 2, fx = asp < .8 ? .425 : .5 - .03 * Math.max(0, 1.7 - asp);
    gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("ASP"), asp); gl.uniform4f(u("VW"), fx, (.5 - bar) / z, z, 0); gl.uniform1f(u("KK"), s.over === undefined ? 1 : s.over); gl.uniform1f(u("KN"), s.k); gl.uniform1f(u("T"), o.flat || still0 ? 0 : (performance.now() / 1000) % 3600); gl.uniform4f(u("WP"), water.P[0], water.P[1], 2.2, 2); gl.uniform4f(u("RG"), s.amp === undefined ? .0035 : s.amp, 0, 0, 0); gl.uniform1f(u("I"), s.light === undefined ? 1 : s.light);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); if (s.over !== undefined && s.over < .999){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); return true; }
  /* every work's own stage. u d: its two plates, pic: the work, e hz: the eye, rect: where the work lies, part: of its picture, head: 1 it is turned over as water turns it, li: the three lights, drip: [z, apart, seconds, strength], main: where the one drop falls [x, z], wave: how much the water moves */
  var STG = {"speaker":{"dry":8,"u":"rain.webp","film":"rain.mp4","li":[1.25],"zp":0.6,"xp":-0.13},"hanhin":{"dry":9,"u":"swim.webp","film":"swim.mp4","li":[1.35],"fp":[-0.01,0.03,1.02,1],"fpp":[-0.035,-0.075,1.3,1,0.68],"zp":0.6,"xp":0},"relic":{"dry":3,"u":"st-museum-u.webp","v":"st-museum-v.webp","li":[1,1.05,1.05,0.42],"zp":0.6},"beauty":{"dry":1,"u":"st-merge-u.webp","v":"st-merge-v.webp","li":[1,1,1],"zp":0.5,"yd":0.045},"bag":{"dry":5,"u":"st-tweed-u.webp","li":[1.3,1.3,1.15],"fp":[0,0.55,0.45,1],"zp":0.6},"emart":{"dry":6,"u":"st-attic-u.webp","v":"st-attic-v.webp","li":[1,1,1.05,0.55],"zp":0.6,"turn":4.6,"xd":-0.5,"xp":-0.17},"ediya":{"dry":7,"u":"wk-redy.webp","pic":"wk-redy.webp","li":[1],"fp":[0,0.585,0.316,0.395],"fpp":[0,0.585,0.28,0.35],"zp":0.62,"v":"wk-redy-c.webp"}}, sP = null, dP = null, sOn = {}, plain = 0, BLANK = { key:"", ok:0 }, cSeen = 0, cFrom = 0, cIn = 0, cAsk = 0;
  function coupReady(){ if (!cAsk) cAsk = performance.now(); if (!pP) pP = prog(PUD); var a = face("img/spring/coup-ground.webp"), b = face("img/spring/coup-ascal.webp"), on = pP.done() && !!a.t && !!b.t; if (on && !cIn) cIn = performance.now(); return on; }
  function coup(c, light){ var n = performance.now(); if (n - cSeen > 1500) cFrom = n; cSeen = n; return puddle({ k:still0 || o.exact ? 1 : Math.min(1, (n - cFrom) / 3600), light:light, over:c }); }
  function stageKey(l){ return l && !plain && !o.flat && (l.key === "askal" || STG[l.key]) ? l.key : ""; }
  function pics(g){ return (g.dry ? [g.u, g.v || g.u, g.pic || g.u, "splash.webp"] : [g.u, g.d, g.pic, "splash.webp"]).map(function(n){ return face("img/spring/" + n); }); }
  function stageReady(k){ var q = sOn[k] || (sOn[k] = { ask:performance.now(), at:0 }), on; if (k === "askal") on = coupReady(); else { var dr = STG[k].dry; if (dr ? !dP : !sP) dr ? dP = prog(DRY) : sP = prog(STAGE); on = pics(STG[k]).every(function(f){ return !!f.t; }) && (dr ? dP : sP).done(); } if (on && !q.at) q.at = performance.now(); if (!on) q.at = 0; /* where nothing moves nobody draws again by himself: ask once more until it is there */ if (still0 && !on && !q.w && performance.now() - q.ask < 2e4) q.w = setTimeout(function(){ q.w = 0; o.dirty && o.dirty(); }, 160); return on; }
  function stageIn(k){ var q = sOn[k]; return !q || !q.at ? 0 : still0 ? 1 : q.at > q.ask + 700 ? smooth(0, 500, performance.now() - q.at) : 1; }
  /* what is two places away is let go; what comes next is fetched before it is needed */
  function near9(z, quiet){ var i = Math.round(z), keep = {}, k; for (k = i - 2; k <= i + 2; k++){ var l = L[k], g = l && STG[l.key]; if (g){ [g.u, g.dry ? g.v || g.u : g.d, g.pic || g.u, "splash.webp"].forEach(function(n){ keep["img/spring/" + n] = 1; }); if (Math.abs(k - i) < 2){ stageReady(l.key); if (g.film && !quiet) reel9(g); } } } Object.keys(STG).forEach(function(q){ [STG[q].u, STG[q].dry ? STG[q].v || STG[q].u : STG[q].d, STG[q].pic || STG[q].u].forEach(function(n){ n = "img/spring/" + n; var f = faces[n]; if (f && f.t && !keep[n]){ gl.deleteTexture(f.t); delete faces[n]; if (sOn[q]) sOn[q].at = 0; } }); }); }
  function stage(k, c, light){ var g = STG[k], f = pics(g), S = sOn[k], n = performance.now(), i, sm = asp < .8; if (!S || !f.every(function(q){ return !!q.t; })) return false; if (!S.from || n - (S.seen || 0) > 1500){ S.from = n; S.hits = 0; } S.seen = n; if (c > .5) o.seen = { key:k, c:c, at:n }; if (g.dry) return dry(g, f, S, n, c, light, sm); var t = still0 || o.exact ? 1e5 : n - S.from, p = sP.sure(), u = p.u, base = 2.6, B = base;
    /* the one drop: first at .7 s, then again and again; what it wakes stays */ var P0 = g.every || 5200, T0 = 620, F = 430, m = g.main, dz = m ? 1.25 - m[1] : 1, y0 = m ? g.hz - g.e * 1.25 / dz : 0, x0 = m ? m[0] * 1.25 / dz : 0, tt = t < T0 ? -1 : (t - T0) % P0, no = Math.floor((t - T0) / P0), sz = (g.size || .30) / dz, drp = [0, 0, 1, 0], spl = [0, 0, 1, 0], sf = 0;
    if (m && !still0 && tt >= 0){ if (tt < F){ var a = tt / F; drp = [x0, mix(1.10, y0 + .006, a * a * .85 + a * .15), .0105 * 1.0 / dz, 1]; } else { if (S.hits <= no){ S.hits = no + 1; water.drop(B + m[0], m[1] + (g.zo || .3), .020, no ? .40 : .62); } var b = (tt - F) / 1100; if (b < 1){ spl = [x0, y0, sz, 2.2 * (1 - smooth(.8, 1, b))]; sf = 1 + 34 * b; } } }
    if (g.drip && !still0){ S.dr = S.dr || {}; for (i = 0; i < 2; i++) if (Math.random() < .20 * g.drip[3]) water.drop(B + Math.round((Math.random() - .5) * 1.9 * (1.25 - g.drip[0]) / 1.25 / g.drip[1]) * g.drip[1], g.drip[0] + (g.zo || .3), .0085 + Math.random() * .004, .07 + Math.random() * .08); }
    var hit = T0 + F, rv = !m ? smooth(300, 2600, t) * 1.75 : t < hit ? 0 : 1.75 * (1 - Math.pow(1 - Math.min(1, (t - hit) / 2600), 2.2)), pu = m && tt > F ? (tt - F) / 1500 : 9;
    ear = B; water.flow(n); water.bind(); gl.useProgram(p); [[3, tN, "NO"], [0, tM, "M"], [7, f[0].t, "HU"], [8, f[1].t, "HD"], [9, f[2].t, "PC"], [14, f[3].t, "FC"]].forEach(function(q){ gl.activeTexture(gl.TEXTURE0 + q[0]); gl.bindTexture(gl.TEXTURE_2D, q[1]); gl.uniform1i(u(q[2]), q[0]); }); gl.uniform1i(u("WT"), 5);
    var bar = 84 / H, z = sm ? (g.zp || .60) : Math.max(1, asp / 1.9), on = smooth(0, 1300, t), L9 = g.li, r = g.rect, q = g.part || [0, 0, 1, 1];
    gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("ASP"), asp); gl.uniform4f(u("VW"), .5 + (sm ? g.xp || 0 : 0), sm ? bar * .7 : 0, z, f[0].h); gl.uniform4f(u("CM"), g.e, g.hz, g.zo || .3, g.swap || 0); gl.uniform4f(u("LI"), L9[0] * on, L9[1] * on * (1 + .05 * Math.sin(n * .0021) + .04 * Math.sin(n * .0057)), L9[2] * Math.min(1, rv), 1); gl.uniform4f(u("PR"), r[0], r[1] + (sm ? g.pu || 0 : 0), r[2] * (sm ? g.ps || 1 : 1), r[3] * (sm ? g.ps || 1 : 1)); gl.uniform4f(u("PX"), q[0], q[1], q[2], q[3]); gl.uniform4f(u("PO"), g.head ? 1 : 0, g.edge || .12, g.gain || 1, f[2].h * q[3]);
    gl.uniform4f(u("DP"), g.drip ? g.drip[0] : 0, g.drip ? g.drip[1] : 1, g.drip ? g.drip[2] : 1, g.drip && !still0 ? g.drip[3] * on : 0); gl.uniform4f(u("SPL"), spl[0], spl[1], spl[2], spl[3]); gl.uniform4f(u("DRP"), drp[0], drp[1], drp[2], drp[3]); gl.uniform1f(u("SPF"), sf); gl.uniform1f(u("PU"), pu); gl.uniform1f(u("RV"), rv); gl.uniform1f(u("KK"), c); gl.uniform1f(u("T"), still0 ? 0 : (n / 1000) % 3600); gl.uniform4f(u("WP"), water.P[0], water.P[1], 7, B); gl.uniform4f(u("RG"), g.wave === undefined ? .05 : g.wave, (g.haze || 0) * on, g.oval ? 1 : 0, 0); gl.uniform1f(u("I"), light);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); if (c < .999){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); return true; }
  /* a place that is a film: it plays only while it is seen; until it can, its first picture stands there */
  /* some hosts do not hand a film out in pieces, and then an iPhone will not play it: it is fetched whole and played from here */
  function whole9(v, src){ var plain9 = function(){ v.src = src; }; if (!window.fetch || !window.URL || location.protocol === "file:") return plain9(); fetch(src).then(function(r){ if (!r.ok) throw 0; return r.blob(); }).then(function(b){ v.src = URL.createObjectURL(b.type ? b : new Blob([b], { type:"video/mp4" })); if (v.want9) { var p = v.play(); if (p && p.catch) p.catch(function(){}); } }).catch(plain9); }
  var reels = {}; function reel9(g){ if (!g.film || still0 || o.flat || o.exact) return null; var r = reels[g.film], v; if (!r){ v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; whole9(v, "img/spring/" + g.film); r = reels[g.film] = { v:v, t:null, at:-1, seen:0 }; } return r; }
  function roll(g){ var r = reel9(g); if (!r) return null; var v = r.v; r.seen = performance.now(); v.want9 = 1; if (v.paused && v.src) { var p = v.play(); if (p && p.catch) p.catch(function(){}); } if (!r.w) r.w = setInterval(function(){ if (performance.now() - r.seen > 500){ v.want9 = 0; v.pause(); clearInterval(r.w); r.w = 0; } }, 300); if (v.readyState >= 2 && v.currentTime !== r.at){ r.at = v.currentTime; if (!r.t){ r.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, r.t); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); }); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); } gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, r.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); r.ok = 1; } catch (e){} gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); } return r.ok ? r.t : null; }
  /* the hand in the sea: every stroke tears a little air into the water. Bubbles run off along it, spread, rise and are gone */
  var air9 = [], str9 = [], hand9 = null, airP = null, airB = null, airQ = null, airT = 0, seaVW = null, seaKey = "";
  /* the camera in the hand, before the rabbit */
  var cam = { p:[0, .6], t:[0, .6], k:0, on:-1e9, vw:null, was:0, own:0 };
  function hot(){ var n = performance.now(); return pulses.length && pulseV && n - pulseV.at < 200 || n - lamp.at < 200 && lamp.k > .004 || cam.vw && n - cam.vw.at < 200 && (n - cam.on < 3000 || cam.k > .004) || seaVW && n - seaVW.at < 200 && (str9.length || air9.length) ? 1 : 0; }
  function camOff(){ cam.on = -1e9; }
  function camAt(x, y){ var v = cam.vw; if (!v || still0 || performance.now() - v.at > 300) return false; var q = [((x / W - .5) * asp / 1.9 / v.z + v.x - .5) * 1.9, 1 - (y / H - v.y) / v.z]; if (q[1] < .02 || q[1] > 1.04) return true; cam.t = q; cam.on = performance.now(); cam.own = 1; if (cam.k < .02) cam.p = q.slice(); return true; }
  /* in three places the hand is the light: over the relic and the cloth the lamp comes from its side; in the attic it is the hour. k: how much the hand has to say, it lets go again when the hand rests */
  var SIDE = [1, 1, 0], lamp = { x:.5, t:.5, k:0, on:-1e9, at:-1e9, was:0 };
  function lampAt(x){ if (still0 || performance.now() - lamp.at > 300) return false; lamp.t = clamp(x / W); lamp.on = performance.now(); return true; }
  function lampStep(n){ var dt = Math.min(60, n - (lamp.was || n)), w = n - lamp.on < 3200 ? 1 : 0; lamp.was = lamp.at = n; if (lamp.k < .02 && w) lamp.x = lamp.t; lamp.x += (lamp.t - lamp.x) * (1 - Math.exp(-dt / 170)); lamp.k += (w - lamp.k) * (1 - Math.exp(-dt / (w ? 320 : 1100))); return lamp.k; }
  /* before the two discs: every stretch the hand has gone makes a wave */
  var pulses = [], pulseV = null, pulseL = null;
  function pulseAt(x, y){ var v = pulseV; if (!v || still0 || performance.now() - v.at > 300) return false; var q = [((x / W - .5) * asp / 1.9 / v.z + v.x - .5) * 1.9, 1 - (y / H - v.y) / v.z]; if (!pulseL || Math.hypot(q[0] - pulseL[0], q[1] - pulseL[1]) > .085){ pulseL = q; pulses.unshift({ x:q[0], y:q[1], t:performance.now() }); if (pulses.length > 10) pulses.length = 10; } return true; }
  function pulseSet(u, n, x, y, z){ pulseV = { x:x, y:y, z:z, at:n }; pulses = pulses.filter(function(p){ return n - p.t < 2300; }); var a = [], b = [], i, p, t; for (i = 0; i < 10; i++){ p = pulses[i]; t = p ? (n - p.t) / 1000 : 0; a.push(p ? p.x : 0, p ? p.y : 0, .012 + .36 * t, 0); b.push(p ? smooth(0, .12, t) * Math.pow(1 - t / 2.3, 1.7) : 0); } gl.uniform4fv(u("ST[0]"), a); gl.uniform1fv(u("SA[0]"), b); }
  function stir(x, y){ if (camAt(x, y) || lampAt(x) || pulseAt(x, y)) return true; if (!seaVW || still0 || performance.now() - seaVW.at > 300) return false; var n = performance.now(), z = seaVW.z, q = [((x / W - .5) * asp / 1.9 / z + seaVW.x - .5) * 1.9, 1 - (y / H - seaVW.y) / z]; if (q[1] < 0 || q[1] > 1.05){ hand9 = null; return false; }
    if (!hand9 || n - hand9[2] > 260){ hand9 = [q[0], q[1], n]; return true; } var dx = q[0] - hand9[0], dy = q[1] - hand9[1], d = Math.hypot(dx, dy), dt = Math.max(8, n - hand9[2]), i, k; if (d < .006) return true; var sp = Math.min(1, d / dt * 420), ux = dx / d, uy = dy / d; 
    str9.unshift({ x:q[0], y:q[1], u:ux * Math.min(.055, d * .9), v:uy * Math.min(.055, d * .9), a:1 }); if (str9.length > 10) str9.length = 10;
    var m = Math.min(130, Math.round(d * 1500 * (.30 + sp))); for (i = 0; i < m && air9.length < 1100; i++){ k = Math.random(); var big = Math.random(), r = big > .988 ? .0080 + Math.random() * .0060 : big > .90 ? .0034 + Math.random() * .0034 : .0009 + Math.pow(Math.random(), 2) * .0022, w = (Math.random() - .5), s = (.04 + .50 * Math.pow(Math.random(), 1.6)) * sp; air9.push({ x:hand9[0] + dx * k - uy * w * .050, y:hand9[1] + dy * k + ux * w * .050, u:ux * s - uy * w * .16, v:uy * s + ux * w * .16, r:r, t:0, l:.45 + Math.random() * 1.0 + r * 90, p:Math.random() * 6.28 }); }
    hand9 = [q[0], q[1], n]; if (o.sound) o.sound("sea", q[0], sp); return true; }
  function airStep(){ var n = performance.now(), dt = Math.min(.05, (n - airT) / 1000 || .016), i, b; airT = n; for (i = str9.length - 1; i >= 0; i--){ str9[i].a *= Math.exp(-dt * 2.3); if (str9[i].a < .01) str9.splice(i, 1); }
    for (i = air9.length - 1; i >= 0; i--){ b = air9[i]; b.t += dt; if (b.t > b.l){ air9[i] = air9[air9.length - 1]; air9.pop(); continue; } var dr = Math.exp(-dt * (3.4 - Math.min(1.6, b.r * 160))); b.u *= dr; b.v = b.v * dr + dt * (.10 + b.r * 26) * 1.1; b.x += (b.u + Math.sin(b.t * 9 + b.p) * .012) * dt; b.y += b.v * dt; } }
  function airDraw(g, F, c, light, tex, vw){ if (!air9.length) return; if (!airP){ airP = {}; var mk = function(ty, src){ var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s; }, p = airP.p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, BUBV)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, BUBF)); ["q", "a", "g"].forEach(function(k, i){ gl.bindAttribLocation(p, i + 9, k); }); gl.linkProgram(p); airP.ok = gl.getProgramParameter(p, gl.LINK_STATUS); if (!airP.ok) return; airP.u = {}; ["VW", "ASP", "PC", "FP", "RO", "LI9", "T", "KK"].forEach(function(k){ airP.u[k] = gl.getUniformLocation(p, k); }); airP.vao = gl.createVertexArray(); airQ = gl.createBuffer(); airB = gl.createBuffer(); gl.bindVertexArray(airP.vao); gl.bindBuffer(gl.ARRAY_BUFFER, airQ); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(9); gl.vertexAttribPointer(9, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, airB); gl.bufferData(gl.ARRAY_BUFFER, 1100 * 20, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(10); gl.vertexAttribPointer(10, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(10, 1); gl.enableVertexAttribArray(11); gl.vertexAttribPointer(11, 1, gl.FLOAT, false, 20, 16); gl.vertexAttribDivisor(11, 1); gl.bindVertexArray(null); airP.d = new Float32Array(1100 * 5); }
    if (!airP.ok) return; var d = airP.d, i, b, e; for (i = 0; i < air9.length; i++){ b = air9[i]; e = b.t / b.l; d[i * 5] = b.x; d[i * 5 + 1] = b.y; d[i * 5 + 2] = b.r * (.35 + .65 * Math.min(1, b.t * 9)) * (1 + e * .25); d[i * 5 + 3] = 0; d[i * 5 + 4] = Math.min(1, b.t * 14) * (1 - smooth(.62, 1, e)); }
    var was = gl.getParameter(gl.VERTEX_ARRAY_BINDING), buf = gl.getParameter(gl.ARRAY_BUFFER_BINDING); gl.useProgram(airP.p); gl.bindVertexArray(airP.vao); gl.bindBuffer(gl.ARRAY_BUFFER, airB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.subarray(0, air9.length * 5)); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(airP.u.PC, 9); gl.uniform4f(airP.u.VW, vw[0], vw[1], vw[2], 0); gl.uniform4f(airP.u.FP, F[0], F[1], F[2], F[3]); gl.uniform2f(airP.u.RO, Math.cos(F[4] || 0), Math.sin(F[4] || 0)); gl.uniform1f(airP.u.ASP, asp); gl.uniform1f(airP.u.LI9, (g.li[0] || 1) * light); gl.uniform1f(airP.u.KK, c); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, air9.length); gl.disable(gl.BLEND); gl.bindVertexArray(was); gl.bindBuffer(gl.ARRAY_BUFFER, buf); }
  /* a place without water: which of its lights are on, and since when */
  function dry(g, f, S, n, c, light, sm){ var t = still0 || o.exact ? 6e4 : n - S.from, p = dP.sure(), u = p.u, bar = 84 / H, z = sm ? (g.zp || .60) : Math.max(1, asp / 1.9), on = smooth(0, 1500, t), s = still0 ? 0 : t / 1000, L = [0, 0, 0, 0, 0, 0], a = g.li || [1, 1, 1], w, i, d = [];
    if (g.dry === 1) L = [on, on, on];
    else if (g.dry === 3){ /* the case lights up; then the light walks round it */ w = .5 + .5 * Math.sin(s * .42 - 1.2); w = mix(w, SIDE[0] ? lamp.x : 1 - lamp.x, lampStep(n)); L = [a[0] * smooth(250, 1500, t), a[1] * smooth(900, 2600, t) * (.12 + .88 * (1 - w)), a[2] * smooth(900, 2600, t) * (.12 + .88 * w), (a[3] || 0) * smooth(1200, 3400, t)]; var h3 = lamp.k; L[0] *= 1 - .62 * h3; L[1] *= 1 + 1.7 * h3; L[2] *= 1 + 1.7 * h3; }
    else if (g.dry === 5){ w = .5 + .5 * Math.sin(s * .30 - .9); w = mix(w, SIDE[1] ? lamp.x : 1 - lamp.x, lampStep(n)); L = [a[0] * on * (.25 + .75 * (1 - w)), a[1] * on * (.25 + .75 * w), a[2] * on]; var h5 = lamp.k; L[2] *= 1 - .75 * h5; L[0] *= 1 + .75 * h5; L[1] *= 1 + .75 * h5; }
    else if (g.dry === 6){ /* a cloud goes by, and the sun has moved on */ var P = g.turn || 6.5, k = Math.floor(s / P), r = s / P - k, m = 3, q = k % 4, id = q === 3 ? 1 : q, nx = (k + 1) % 4 === 3 ? 1 : (k + 1) % 4, e = smooth(.70, .86, r), h = smooth(.80, 1, r); L[id] = a[id] * (1 - e) * on; L[nx] += a[nx] * h; L[3] = (a[3] || 0) * on; { var hk = lampStep(n), hx = (SIDE[2] ? lamp.x : 1 - lamp.x) * 2, hw = [1 - smooth(.35, .65, hx), smooth(.35, .65, hx) * (1 - smooth(1.35, 1.65, hx)), smooth(1.35, 1.65, hx)]; for (i = 0; i < 3; i++) L[i] = mix(L[i], a[i] * hw[i] * on, hk); } if (still0 || o.exact){ L = [0, 0, a[2], a[3] || 0, 0, 0]; } }
    else L = [a[0] * on, (a[1] || 0) * on, (a[2] || 0) * on, (a[3] || 0) * on, (a[4] || 0) * on];
    for (i = 0; i < 10; i++){ w = g.dq && g.dq[i]; d.push(w ? w[0] : 0, w ? w[1] : 0, w ? w[2] : 0); }
    gl.useProgram(p); [[7, f[0].t, "HU"], [8, f[1].t, "HV"], [9, roll(g) || f[2].t, "PC"], [14, f[3].t, "FC"]].forEach(function(q){ gl.activeTexture(gl.TEXTURE0 + q[0]); gl.bindTexture(gl.TEXTURE_2D, q[1]); gl.uniform1i(u(q[2]), q[0]); });
    var F = sm && g.fpp || g.fp || [0, 0, 1, 1]; if (g.dry === 9){ if (seaKey !== "on"){ seaKey = "on"; airT = n; } airStep(); var s4 = [], s1 = []; for (i = 0; i < 10; i++){ w = str9[i]; s4.push(w ? w.x : 0, w ? w.y : 0, w ? w.u : 0, w ? w.v : 0); s1.push(w ? w.a : 0); } gl.uniform4fv(u("ST[0]"), s4); gl.uniform1fv(u("SA[0]"), s1); seaVW = { x:.5 + (sm ? g.xp || 0 : (g.xd || 0) * Math.max(0, .5 - asp / 1.9 / z / 2)), y:sm ? bar * .7 : g.yd || 0, z:z, at:n }; }
    if (g.dry === 1) pulseSet(u, n, .5 + (sm ? g.xp || 0 : (g.xd || 0) * Math.max(0, .5 - asp / 1.9 / z / 2)), sm ? bar * .7 : g.yd || 0, z); if (g.dry === 7){ var cx9 = .5 + (sm ? g.xp || 0 : (g.xd || 0) * Math.max(0, .5 - asp / 1.9 / z / 2)); cam.vw = { x:cx9, y:sm ? bar * .7 : g.yd || 0, z:z, at:n }; var dt9 = Math.min(60, n - (cam.was || n)); cam.was = n; /* a finger has no place to rest: there it looks round by itself, once, soon after one has come */ if (!cam.own && !still0 && sm && s > 1.8 && s < 6.2){ var a9 = (s - 1.8) / 4.4; cam.on = n - (a9 > .86 ? 9e3 : 0); cam.t = [F[0] - .16 + .30 * smooth(.05, .8, a9), F[1] + .20 - .16 * smooth(0, .5, a9) - .10 * smooth(.55, .9, a9)]; if (cam.k < .02) cam.p = cam.t.slice(); } var e9 = 1 - Math.exp(-dt9 / 90), w9 = n - cam.on < 2600 ? 1 : 0; cam.p[0] += (cam.t[0] - cam.p[0]) * e9; cam.p[1] += (cam.t[1] - cam.p[1]) * e9; cam.k += (w9 - cam.k) * (1 - Math.exp(-dt9 / (w9 ? 150 : 420))); if (cam.k < .003 && !w9) cam.k = 0; gl.uniform4f(u("CM"), cam.p[0], cam.p[1], cam.k, sm ? .88 : 1); } else gl.uniform4f(u("CM"), 0, 0, 0, 1);
    gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("ASP"), asp); gl.uniform4f(u("VW"), .5 + (sm ? g.xp || 0 : (g.xd || 0) * Math.max(0, .5 - asp / 1.9 / z / 2)), sm ? bar * .7 : g.yd || 0, z, f[0].h); gl.uniform4f(u("FP"), F[0], F[1], F[2], F[3]); gl.uniform2f(u("RO"), Math.cos(F[4] || 0), Math.sin(F[4] || 0)); gl.uniform3f(u("LA"), L[0], L[1], L[2]); gl.uniform3f(u("LB"), L[3] || 0, L[4] || 0, L[5] || 0); gl.uniform1f(u("KD"), g.dry); gl.uniform1f(u("PS"), f[2].h || 1); gl.uniform1f(u("CY"), still0 || o.exact ? 2.6 : Math.max(0, s - .5)); gl.uniform3fv(u("DQ[0]"), d); gl.uniform1f(u("KK"), c); gl.uniform1f(u("T"), still0 ? 0 : (n / 1000) % 3600); gl.uniform1f(u("I"), light);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); if (c < .999){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); if (g.dry === 9) airDraw(g, F, c, light, f[2].t && (reels[g.film] && reels[g.film].t) || f[2].t, [seaVW.x, seaVW.y, z]); return true; }
  /* where a point of the screen lies on a stage's water */
  function stageTouch(k, x, y){ var g = STG[k]; if (!g || g.dry) return null; var sm = asp < .8, z = sm ? (g.zp || .60) : Math.max(1, asp / 1.9), v = 1 - (y / H - (sm ? 84 / H * .7 : 0)) / z, cx = (x / W - .5) * asp / z, d = g.hz - v; if (d < .02) return null; var t = g.e / d, pz = 1.25 - 1.25 * t + (g.zo || .3); return pz < .02 || pz > 1.55 ? null : [2.6 + cx * t, pz]; }
  /* the place steps back: k how far out of focus (0..1), dim how much of its light is left, side: words stand on the right */
  var lP = null, lT = null; function lens(k, dim, side){ if (!lP) lP = prog(LENS); if (!lP.done()) return; var p = lP.sure(), u = p.u, r = .046 * k; gl.activeTexture(gl.TEXTURE15); if (!lT || !gl.isTexture(lT)){ lT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, lT); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.bindTexture(gl.TEXTURE_2D, lT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, cv.width, cv.height, 0); gl.generateMipmap(gl.TEXTURE_2D); gl.useProgram(p); gl.disable(gl.BLEND); gl.uniform1i(u("PV"), 15); gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("ASP"), asp); gl.uniform4f(u("BK"), r, Math.max(0, Math.log2(Math.max(1, r * cv.height * .34))), dim, k); gl.uniform1f(u("SD"), (side || 0) * k); gl.viewport(0, 0, cv.width, cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  var faces = {}; function face(src){ var f = faces[src]; if (f) return f; f = faces[src] = {}; load(src, function(im){ if (!im) return; var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); f.t = t; f.w = im.width; f.h = im.height; o.dirty && o.dirty(); }); return f; }
  function faceScene(src, k, x){ x = x || {}; var f = face(src), s = calm(); s.tilt = x.tilt === undefined ? .13 : x.tilt; s.push = x.push || 1.25; s.out = x.out === undefined ? .10 : x.out; s.rg = [mix(5, x.amp || .075, k), 0, 0, 0]; s.li = [s.li[0] * .8, s.li[1] * .8, 0, .9]; var part = x.part || [.12, 0, .66, .80], h = x.h || .70, w = h * part[2] * 1672 / (part[3] * 941); s.face = { t:f.t, i:(x.gain || 2.1) * smooth(0, .9, k), at:[x.x || 0, x.low === undefined ? .02 : x.low, w, h], part:part }; s.light = x.light === undefined ? 1 : x.light; return s; }
  /* where the daylight begins on the screen, 0 left to 1 right, on the way to it */
  function dayEdge(f){ var e = WALK(clamp(f)), far = DIST + .16 * Math.sin(Math.PI * e); return .5 + ((asp + GAPW) * (1 - e) - asp / 2 - .2) / asp * DIST / far; }
  /* between two places, on a very fine screen, a little fewer points: nobody can see it in movement, and it stays smooth */
  function render(z, x){ back(); if (!W) size(); var d = W * dpr > 1900 && Math.abs(z - Math.round(z)) > .004 ? dpr * .8 : dpr; if (z < .004 && L[0].name || Math.abs(z - Math.round(z)) < .004 && stageKey(L[Math.round(z)])) d = dpr / least; if (cv.width !== Math.round(W * d)) fit(W, H, d); shoot(scene(z, x)); }
  /* the same hall drawn for another canvas */
  /* keep: the hall stays at that canvas' size, so a moving picture is not measured anew for every frame; back() returns to the first screen's own */
  var kept = null; function back(){ if (!kept) return; W = kept[0]; H = kept[1]; kept = null; fit(W, H, dpr); build(); }
  function still(c, z, keep, blur, dim, side){ var w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; if (!keep) back(); if (!W) size(); var d = Math.min(2, window.devicePixelRatio || 1) * least; if (w * d > 2560) d = 2560 / w; var W0 = W, H0 = H; if (keep && !kept) kept = [W, H]; if (!keep || W !== w || H !== h){ W = w; H = h; build(); } if (blur > .34) d = Math.min(d, Math.max(.3, 620 / Math.max(w, h))); fit(w, h, d); var there = shoot(scene(z)); if (there !== false && (blur > .002 || dim < .998)) lens(blur, dim === undefined ? 1 : dim, side), o.seen && blur > .02 && (o.seen.c *= 1 - .6 * Math.min(1, blur)); /* what steps back is heard from farther off */ if (there === false){ if (!keep){ W = W0; H = H0; fit(W, H, dpr); build(); } return false; } if (c.width !== cv.width || c.height !== cv.height){ c.width = cv.width; c.height = cv.height; } c.getContext("2d", { alpha:false }).drawImage(cv, 0, 0); if (keep) return; W = W0; H = H0; fit(W, H, dpr); build(); }

  /* ---- the opening: dark; the sun goes past behind the wall; the eye stands close to the strokes and draws back until they are the name ---- */
  var END = 4600, RISE = bez(.45, .0, .2, 1);
  /* one drop falls into the dark; what its rings tear open is the light of the name lying in the water. Then the eye comes up, and there it stands */
  var fell = 0; function opening(t){ var s = calm(), k = PULL((t - 500) / 3300); if (o.exact) s.now = t + 1; s.dry = t < 1500 ? 1 : 0;
    s.tilt = mix(.17, 0, k); s.eye[2] = mix(1.12, DIST, k); s.push = mix(1.16, 1, k); s.out = mix(.09, 0, k);
    /* it falls: seen all the way. Where it goes in, the water stands up as a crown, slower than it truly would, and closes again */ var T0 = 120, T1 = 900, TS = 1500, hz = 1 - LINE0 + EYE0 + s.tilt, zy = .46, tz = s.eye[2] - zy, y1 = hz - EYE0 * DIST / tz, q = (t - T0) / (T1 - T0), big = .74 * (asp < .8 ? .52 : 1) * .72 / tz; s.splash = [.5, y1, big, 0, 1];
    if (q > 0 && q < 1) s.fallen = [.5, mix(1.06, y1 + .012, q * q * .82 + q * .18), .0225 * (asp < .8 ? .8 : 1) * .72 / tz, smooth(0, .10, q)];
    if (t >= T1 && t < T1 + TS){ var m9 = (t - T1) / TS; s.splash[3] = 3.0 * (1 - smooth(.86, 1, m9)); s.splash[4] = 1 + 34 * (m9 < .5 ? m9 * .92 : .46 + (m9 - .5) * 1.08); }
    if (!fell && t > T1){ fell = 1; water.drop(0, zy, .026, .95); } if (fell === 1 && t > T1 + 1180){ fell = 2; water.drop(0, zy, .018, .30); }
    var g = smooth(1500, 3300, t), m = smooth(1300, 4000, t); /* still as a mirror until it is touched */ s.rg = [t < T1 ? .10 : mix(mix(.10, 6.5, smooth(T1 + 250, T1 + 1100, t)), s.rg[0], smooth(1900, 4000, t)), 0, 0, g]; s.li = [s.li[0] * m, s.li[1] * smooth(300, 3000, t), s.li[2] * m, smooth(700, 3600, t)]; shoot(s); return t >= END; }
  /* the sun goes down behind the wall (q to 1) and comes back */
  function dusk(q){ back(); var s = scene(0), k = q * q * (3 - 2 * q); if (s.spring){ s.rg[0] = mix(s.rg[0], 2, k); s.rg[3] = 1 - smooth(0, .7, q); s.li = s.li.map(function(v){ return v * (1 - k); }); shoot(s); return; } s.sun[0] += .5 * k; s.sun[1] = mix(s.sun[1], .05, k); s.sky = [s.sun[0], s.sun[1], 1 - k, mix(1, 14, k)]; s.light = 1 - Math.pow(k, 3); s.air *= 1 - k * k; shoot(s); }
  /* the opening's own clock: while the page is still being put together a frame may come late; the movement waits for it and does not jump. But only so long: .9 s in all, then real time counts, or a slow machine would never see the end */
  var el = 0, was0 = 0, spare = 900; function clock(t){ if (was0){ var d = t - was0, c = Math.min(spare, Math.max(0, d - 36)); spare -= c; el += d - c; } was0 = t; return el; }
  function gather(){ return true; }
  /* how the water answers each work: its own figure, taken from what the work is. [when, where along the wall, how far out, how wide, how hard] */
  var SCORE = { one:function(){ return [[0, 0, .34, .022, .62]]; },
    /* two circles that spread and meet: the two units of the pattern */
    beauty:function(w){ return [[0, -w * .5, .32, .02, .6], [0, w * .5, .32, .02, .6], [420, -w * .5, .32, .02, .5], [420, w * .5, .32, .02, .5]]; },
    /* one word, then answers from everywhere */
    cardnews:function(w){ var a = [[0, 0, .3, .02, .55]], i; for (i = 0; i < 11; i++) a.push([380 + i * 95, Math.sin(i * 2.4) * w * (.5 + i * .09), .16 + (i * .37 % 1) * .4, .011, .3]); return a; },
    /* something fast has gone by, nose to tail */
    hanhin:function(w){ var a = [], i; for (i = 0; i < 26; i++) a.push([i * 17, w * (-1.15 + i * .092), .3, .017, .26]); return a; },
    /* one heavy, slow one */
    relic:function(){ return [[0, .03, .36, .055, .5]]; },
    /* the rings of the grille */
    speaker:function(){ var a = [], i; for (i = 0; i < 7; i++) a.push([i * 235, 0, .33, .017, .62 - i * .05]); return a; },
    /* a pearl that falls and bounces away */
    bag:function(w){ return [[0, -w * .5, .3, .014, .7], [330, -w * .05, .33, .013, .5], [580, w * .32, .36, .012, .36], [760, w * .58, .38, .011, .25], [890, w * .76, .39, .01, .17]]; },
    /* two feet, hop by hop */
    ediya:function(w){ var a = [], i; for (i = 0; i < 5; i++) a.push([i * 260, w * (-1.3 + i * .62), .27, .018, .3], [i * 260 + 26, w * (-1.3 + i * .62) + .03, .34, .018, .3]); return a; },
    /* four corners at once: a square of rings */
    emart:function(w){ var a = [], i; for (i = 0; i < 8; i++) a.push([(i >> 2) * 300, (i & 1 ? .55 : -.55) * w, i & 2 ? .46 : .18, .013, .44]); return a; },
    /* arrows from the sky */
    askal:function(w){ var a = [[0, 0, .34, .02, .5]], i; for (i = 0; i < 70; i++) a.push([i * i * .02 + i * 21, Math.sin(i * 12.99) * w * 1.35, .08 + Math.abs(Math.sin(i * 78.2)) * .55, .0125, .17]); return a; } };
  function answer(i, soft){ var l = L[i]; if (!l || l.name || stageKey(l)) return; if (l.paper){ water.score([[0, asp * .27, .4, .03, .8], [900, -asp * .12, .5, .022, .4]], i * (asp + GAPW)); return; } var h = hang(l, 0); water.score((SCORE[l.key] || SCORE.one)(h[2]), i * (asp + GAPW)); }
  /* where a point of the screen lies on the water (null: it is the wall) */
  function touch(x, y, s0){ var k9 = stageKey(L[Math.round(s0 || 0)]); if (k9 && k9 !== "askal") return stageTouch(k9, x, y); var s = scene(s0 || 0), rx = (x / W - .5) * asp, ry = 1 - y / H - (1 - s.cut) - s.eye[1]; if (ry > -.004) return null; var t = -s.eye[1] / ry, z = s.eye[2] - DIST * t; return z < 0 || z > 1.5 ? null : [s.base + s.eye[0] + rx * t, z]; }
  function wall(){ return []; }
  return { wall:wall, dayEdge:dayEdge, touch:touch, deepOn:deepOn, deepBase:function(){ return -(asp + GAPW) * 2; }, list:list, listOn:listOn, stir:stir, hot:hot, camOff:camOff, alive:function(n){ return !!stageKey(L[n]) && !still0; }, faceScene:faceScene, face:face, listPlace:listPlace, touchList:function(x, y){ var F = listAt()[4], rx = (x / W - .5) * asp, ry = 1 - y / H - (1 - F) - EYE; if (ry > -.004) return null; var t = -EYE / ry, z = DIST - DIST * t; return z < 0 || z > 1.5 ? null : [rx * t - (asp + GAPW), z]; }, fullReady:fullReady, gridReady:gridReady, answer:answer, drop:function(x, z, r, s){ water.drop(x, z, r, s); }, wet:function(){ return water.wet(performance.now()); }, step:function(){ return asp + GAPW; }, place:function(i){ var q = hang(L[i], 0), F = floorAt(); return [W / 2 - q[2] * H, (F - q[1] - q[3]) * H, q[2] * 2 * H, q[3] * 2 * H]; }, WALL:0, END:END, first:function(){ return [0, 0, W, H * CUT]; }, free:free, fetch:fetchAll, whole:whole, ready9:function(){ var w9 = face("img/spring/splash.webp"); if (!w9.t0) w9.t0 = performance.now(); return nAir.done() && nHall.done() && (!!w9.t || performance.now() - w9.t0 > 1400); }, ready:function(){ return true; }, render:render, still:still, size:size, opening:opening, clock:clock, gather:gather, dusk:dusk, slower:slower, fine:fine, box:function(){ return box; }, levels:L, gl:true, hand:hand, scene:scene, shoot:shoot, SUN:SUN };
};

/* without WebGL 2: the same screens, drawn flat and still. The name in white on the dark, a picture, its floor */
window.hanhinFlat = function(o){
  "use strict"; var L = o.levels, cv = o.canvas, g = cv.getContext("2d"), last = L.length - 1, W = 0, H = 0, d = 1, G = o.glyphs;
  function draw(c, w, h, z){ var l = L[Math.round(Math.max(0, Math.min(last, z)))], cut = Math.round(h * (h > w ? .6 : .655)); c.fillStyle = l.paper ? "#F3F2EE" : "#060607"; c.fillRect(0, 0, w, h); if (l.paper) return;
    if (l.name){ var tall = w / h < .72, k = tall ? Math.min(w * .8 / 812, cut * .8 / 1831) : Math.min(w * .8 / 1695, cut * .84 / 891); c.fillStyle = "#F6F5F1"; [["한", 0, 0], ["힌", tall ? 0 : 935, tall ? 940 : 0]].forEach(function(q){ c.save(); c.translate(w / 2 - (tall ? 406 : 847) * k + (q[1] - 50) * k, (cut - (tall ? 1831 : 891) * k) / 2 + (793 + q[2]) * k); c.scale(k, k); var r = new Path2D(); r.addPath(new Path2D(G[q[0]][0].d)); r.addPath(new Path2D(G[q[0]][1].d)); c.fill(r, "evenodd"); G[q[0]].slice(2).forEach(function(s){ c.fill(new Path2D(s.d)); }); c.restore(); }); return; }
    if (!l.ok) return; var u = w < h * 1.2 && l.up || {}, fo = u.focus || l.focus || [.5, .5], at = u.at || l.at || [.5, .5], q = Math.max(w / l.w, cut / l.h) * (u.zoom || l.zoom || 1), a = l.w * q, b = l.h * q, x = Math.min(0, Math.max(w - a, w * at[0] - a * fo[0])), y = Math.min(0, Math.max(cut - b, cut * at[1] - b * fo[1]));
    c.save(); c.beginPath(); c.rect(0, cut, w, h - cut); c.clip(); c.globalAlpha = .16; c.translate(0, 2 * cut); c.scale(1, -1); c.drawImage(l.im, x, y, a, b); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, w, cut); c.clip(); c.drawImage(l.im, x, y, a, b); c.restore(); }
  function size(){ W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; d = Math.min(2, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; }
  function render(z){ if (!W) size(); g.setTransform(d, 0, 0, d, 0, 0); draw(g, W, H, z); }
  function still(c, z){ var w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; c.width = w * d; c.height = h * d; var x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); draw(x, w, h, z); }
  function fetch(){ L.forEach(function(l){ if (!l.src) return; var im = new Image(); im.onload = function(){ l.im = im; l.w = im.width; l.h = im.height; l.ok = 1; o.dirty && o.dirty(); }; im.src = l.src; }); }
  return { flat:true, gl:false, hand:[0, 0], levels:L, END:0, fetch:fetch, free:function(){}, ready:function(){ return true; }, gather:function(){ return true; }, opening:function(){ render(0); return true; }, dusk:function(){}, slower:function(){ return false; }, render:render, still:still, size:size, wall:function(){ return []; }, first:function(){ return [0, 0, W, H]; }, box:function(){ return {}; } };
};
/* the light does not wait for the rest of the page: as soon as there is a canvas, it comes on */
(function(){
  var cv = document.getElementById("dive"); if (!cv || !window.HANHIN_GLYPHS) return;
  var o = { canvas:cv, levels:[{ name:1, shade:"#060607" }], glyphs:HANHIN_GLYPHS, dirty:null }, D = window.HALL = hanhinHall(o); D.o = o; D.t0 = 0;
  if (D.flat || location.hash.length > 1 || document.hidden || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  D.size(); requestAnimationFrame(function f(t){ if (D.taken) return; if (!D.ready9()){ requestAnimationFrame(f); return; } if (!D.t0) D.t0 = t; D.opening(D.clock(t)); requestAnimationFrame(f); });
})();
