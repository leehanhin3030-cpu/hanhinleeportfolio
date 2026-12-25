/* the rain speaker as a real form: a roof tile of metal, bent, with thickness and softened edges; the wave of one drop runs out over it and stays as its grooves; the middle rolls inwards like a bell, pierced with a spiral of holes, to a dark throat with a mesh at its end.
   All measures are read off the original renderings (speaker-1, -2, -3 and the film), in parts of the panel's width */
window.RAIN = function(size){
  "use strict";
  var c = document.createElement("canvas"); c.width = c.height = size; var gl = c.getContext("webgl2", { alpha:true, premultipliedAlpha:true, antialias:false, preserveDrawingBuffer:true }); if (!gl) return null;
  var H = "#version 300 es\nprecision highp float;\n", VS = H + "out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p;gl_Position=vec4(p,0.,1.);}";
  var FS = H + `in vec2 uv;out vec4 o;uniform vec4 A;/* yaw, pitch, wave front, bell */uniform vec4 B;/* time, playing, pixel, light */
const float PI=3.14159265,R1=.412,G0=.184,P=.0285,LIP=.141,THR=.0405,DEP=.088;
/* the grooves: broad rounded ridges, narrow valleys between, dying away at the rim */
float ridge(float r){float c=.5+.5*cos(2.*PI*(r-G0-P*.5)/P);return 1.-pow(1.-c,1.2);}
float genv(float r){return smoothstep(R1+.030,R1-.040,r)*smoothstep(G0-.004,G0+.010,r);}
float hgt(vec2 q){float r=length(q),z=.36*q.x*q.x;
 float set=smoothstep(A.z,A.z-.09,r);z+=.0102*genv(r)*set*ridge(r);
 float w=r-A.z;z+=.013*exp(-w*w/.0021)*cos(w*2.*PI/.052)*smoothstep(.0,.05,A.z)*smoothstep(.66,.5,A.z);
 z+=.0010*B.y*genv(r)*sin(r*95.-B.x*6.);
 if(r<.190){/* bell: crest of the lip at LIP, rolling in convexly to the throat; outside it falls into a deep valley, then one thin bead */
  float m;if(r<LIP){float k=clamp((LIP-r)/(LIP-THR),0.,.9985);m=.021-DEP*(1.-sqrt(1.-k*k));if(r<THR) m=min(m,.021-DEP-.9*(THR-r));m=max(m,-.120);}
  else{float k=clamp((r-LIP)/.0225,0.,1.);m=mix(.021,-.0075,k*k*(3.-2.*k)*k+(1.-k)*k*k*.6);}
  float b=clamp((r-.1725)/.0070,-1.,1.);b=1.-b*b;m+=.0115*b*b;m=mix(m,0.,smoothstep(.177,.190,r));z+=m*A.w;}
 return z;}
float slit(vec2 q){vec2 a=vec2(-.515,.190),b=vec2(-.420,-.048);float k=1e3;for(int i=0;i<2;i++){vec2 u=q-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);k=min(k,length(u-v*h)-.0088*(1.-h)*smoothstep(.35,.6,A.z));a=-a;b=-b;}return k;}
float box(vec3 p,vec3 b,float r){vec3 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}
float map(vec3 p){float dz=p.z-hgt(p.xy),r=length(p.xy),st=.66;if(r<LIP&&A.w>0.){float k=clamp((LIP-r)/(LIP-THR),0.,.985),sl=DEP*k/(sqrt(1.-k*k)*(LIP-THR))*A.w;st=.66/sqrt(1.+sl*sl*.6);}float th=.030+.2*smoothstep(.150,.140,r)*A.w,a=max(dz*st,-(dz+th)*.66),b=max(abs(p.x)-.5,abs(p.y)-.488);const float R=.0055;vec2 q=vec2(a,b)+R;float d=min(max(q.x,q.y),0.)+length(max(q,0.))-R;
 if(A.z>.35){float s=slit(p.xy);if(s<.05){vec2 g=vec2(d,-s)+.002;d=min(max(g.x,g.y),0.)+length(max(g,0.))-.002;}}
 return min(d,max(box(p-vec3(0.,0.,-.078),vec3(.43,.42,.040),.006),dz*st+.004));}
/* what the metal sees: the room of the renderings. A tall window with its bars, sky above and trees below; a wall lit from the side; pale ceiling; dark polished floor that holds the window once more */
float sb(vec2 q,vec2 h,float s){q=abs(q)-h;return smoothstep(s,-s,q.x)*smoothstep(s,-s,q.y);}
vec3 envm(vec3 d,float s){float fl=smoothstep(.06+s*.8,-.14-s*.8,d.y);d.y=abs(d.y+.02);float v=.085+.10*smoothstep(0.,1.,d.y)+.10*smoothstep(-.2,.9,d.x)-.05*smoothstep(.1,-.8,d.x);
 vec3 C=normalize(vec3(-.92,.17,.32)),U=normalize(cross(vec3(0.,1.,0.),C)),W=cross(C,U);float k=dot(d,C);if(k>0.){vec2 q=vec2(dot(d,U),dot(d,W))/k;float w=sb(q,vec2(.44,.90),.05+s);float sky=mix(1.15,4.8,smoothstep(-.42-s,.10+s,q.y+.05*sin(q.x*9.)*(1.-min(s*4.,1.))));float bar=1.-.88*(1.-min(s*3.4,1.))*max(smoothstep(.034,.018,abs(q.x-.06)),smoothstep(.030,.016,abs(q.y-.40)));v+=w*sky*bar;}
 C=normalize(vec3(.93,.12,.36));U=normalize(cross(vec3(0.,1.,0.),C));W=cross(C,U);k=dot(d,C);if(k>0.) v+=.80*sb(vec2(dot(d,U),dot(d,W))/k,vec2(.075,1.25),.05+s*.8);
 v+=.24*smoothstep(.30,1.,d.y);v+=.34*pow(max(dot(d,normalize(vec3(-.74,.42,.62))),0.),4.);v*=mix(1.,.22,fl);return v*vec3(1.,.985,.955);}
vec3 nrm(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
void main(){float cy=cos(A.x),sy=sin(A.x),cp=cos(A.y),sp=sin(A.y);mat3 M=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cp,sp,0.,-sp,cp);
 vec3 ro=M*vec3(0.,0.,3.0),rd=M*normalize(vec3(uv*.63,-3.0));
 /* only the space the thing can be in */ vec3 lo=vec3(-.508,-.496,-.128),hi=vec3(.508,.496,.128),t1=(lo-ro)/rd,t2=(hi-ro)/rd,ta=min(t1,t2),tb=max(t1,t2);float t=max(max(ta.x,ta.y),ta.z)-.01,te=min(min(tb.x,tb.y),tb.z)+.01;
 float mn=1.,d=0.,tm=t;bool hit=false;vec3 p=ro;if(t<te) for(int i=0;i<120;i++){p=ro+rd*t;d=map(p);if(d<mn){mn=d;tm=t;}if(d<.00035){hit=true;break;}t+=max(d*.93,.0004);if(t>te) break;}
 if(hit){t+=d;p=ro+rd*t;d=map(p);t+=d;p=ro+rd*t;/* on the metal itself, not a hair before it: else faint steps show */}else p=ro+rd*tm;/* a ray that only brushes the edge is shaded where it came nearest */
 float cov=hit?1.:smoothstep(B.z*.8,0.,mn);
 if(cov<=0.){/* its shadow on the wall behind */ vec2 w=uv*.63-vec2(.075,-.050);vec2 h=vec2(.5*cy+.05*abs(sy),.488)-.11;float s=length(max(abs(w)-h,0.));o=vec4(0.,0.,0.,.50*exp(-s*s/.0125)*B.w/1.15);return;}
 vec3 n=nrm(p,max(.0008,B.z*.75));float r=length(p.xy),dz=p.z-hgt(p.xy);bool front=dz>-.006&&n.z>.05;vec3 V=-rd;mat3 W=transpose(M);
 /* the grain of the finish: drawn sideways over the sheet, turned round the middle. It spreads the light across itself */
 float gm=smoothstep(.25,.45,A.z);vec3 g=gm<.5?vec3(0.,1.,0.):normalize(vec3(p.xy/max(r,.001),0.));g=normalize(g-n*dot(g,n));float rg=(front?.17:.05)*abs(2.*gm-1.),s0=front?mix(.20,.085,smoothstep(.20,.16,r)*A.w):.05;vec3 c=vec3(0.);float ws=0.;for(int i=-4;i<=4;i++){float f=float(i)*.5;vec3 nn=normalize(n+g*f*rg);float wt=exp(-f*f*.34);c+=wt*envm(W*reflect(rd,nn),s0+.03*abs(f));ws+=wt;}c/=ws;
 vec3 R=reflect(rd,n);
 /* the metal sees itself: low in a groove, or deep in the bell, half of what it mirrors is the metal opposite */
 if(front){float gv=genv(r)*smoothstep(A.z,A.z-.09,r),low=1.-ridge(r);float oc=0.;oc=max(oc,gv*smoothstep(.80,-.05,R.z)*(.30+.70*low));
  if(r<.186&&A.w>.01){float dp=smoothstep(LIP,THR,r);oc=max(oc,A.w*dp*smoothstep(.96,.18,R.z));oc=max(oc,A.w*smoothstep(.150,.164,r)*smoothstep(.186,.172,r)*smoothstep(.75,.15,R.z)*.85);}
  c=mix(c,envm(W*normalize(vec3(-R.xy*.55,abs(R.z)+.55)),.42)*.50,clamp(oc,0.,1.)*.88);}
 float fr=pow(1.-max(dot(n,V),0.),5.);c*=mix(vec3(.70,.685,.655),vec3(1.),fr);
 vec3 L=W*n;c+=vec3(.060,.059,.056)*(.35+.65*max(dot(L,normalize(vec3(-.65,.42,.62))),0.));
 float ao=0.,am=1.;for(int i=1;i<=4;i++){float h=.0045*float(i*i);ao+=(h*.66-map(p+n*h))*am;am*=.55;}ao=clamp(1.-ao*44.,.12,1.);c*=mix(1.,ao,.82);
 if(front&&r<LIP&&A.w>.01){/* the holes: bored through a plate, so the far wall of each shows as a thin bright crescent */
  float N=144.,lg=log(max(r,.001));vec2 a=vec2(atan(p.y,p.x),lg)*N/(2.*PI);vec2 e=vec2(a.x+a.y,a.x-a.y)*.5,f=fract(e)-.5;float cell=2.*PI*r/N*1.41421,w=B.z*1.1/cell;
  float rad=.405*smoothstep(.1265,.100,r)*smoothstep(.1275,.1245,r)+.0;float l=length(f),hole=smoothstep(rad+w,rad-w,l);
  vec3 er=vec3(p.xy/r,0.),ea=vec3(-er.y,er.x,0.);vec2 sh=vec2(dot(V,ea),dot(V,er))/max(dot(V,n),.25)*.0036/cell*1.41421;sh=vec2(sh.x+sh.y,sh.x-sh.y)*.5;float in2=smoothstep(rad+w,rad-w,length(f+sh));float wall=hole*(1.-in2);
  float keep=1.-smoothstep(.75,1.7,w);float dens=PI*rad*rad;vec3 hc=mix(vec3(.004),c*.55+.02,wall);c=mix(c*(1.-dens*.93),mix(c,hc,hole),keep);
  if(r<THR*1.02){/* the throat and the mesh at its end */float m=smoothstep(.0275,.0225,r);vec2 h=p.xy/.0088;vec2 s1=vec2(1.,1.7320508),ha=mod(h,s1)-s1*.5,hb=mod(h-s1*.5,s1)-s1*.5;float hd=min(length(ha),length(hb));vec3 mesh=vec3(.055,.054,.051)*smoothstep(.30,.37,hd)*(.55+.45*smoothstep(-.03,.03,p.y-p.x));c=mix(vec3(.075,.073,.069)*smoothstep(.022,.0415,r)*(.6+.8*smoothstep(-.03,.03,-p.x-p.y)),mesh*.75,m);}
  c*=mix(1.,mix(1.,.34,smoothstep(.080,.040,r)),A.w);}
 if(!front) c*=.62;
 c=c*c*(1.9/(.55+c))*.62+c*.38;c*=B.w*.66;/* film-like shoulder: the window burns out softly */c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));o=vec4(c*cov,cov);}`;
  function sh(t, s){ var q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }
  var par = gl.getExtension("KHR_parallel_shader_compile"), p = gl.createProgram(), fs = sh(gl.FRAGMENT_SHADER, FS); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, fs); gl.linkProgram(p); gl.bindVertexArray(gl.createVertexArray()); var uA, uB, ok = 0;
  return { canvas:c,
    ready:function(){ if (ok) return ok > 0; if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(p, gl.LINK_STATUS)){ console.error("rain: " + gl.getShaderInfoLog(fs)); ok = -1; return false; } gl.useProgram(p); uA = gl.getUniformLocation(p, "A"); uB = gl.getUniformLocation(p, "B"); ok = 1; return true; },
    failed:function(){ return ok < 0 || gl.isContextLost(); },
    draw:function(yaw, pitch, front, horn, time, play, light){ gl.useProgram(p); gl.viewport(0, 0, size, size); gl.uniform4f(uA, yaw, pitch, front, horn); gl.uniform4f(uB, time, play, .63 * 2 / size, light); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
};
