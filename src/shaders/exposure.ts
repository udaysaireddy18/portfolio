/** A night street with a figure three metres away. Blur, trails and noise come from the optics in lib/graphics/exposure.ts. */
export const exposureFrag = `
uniform float uStops,uIso,uWb,uFocal,uCocS,uCocB,uCocC,uShutter;
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.0)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0))-r;}
float map(vec3 p){
  p.xz=mat2(0.86,0.51,-0.51,0.86)*p.xz;
  float d=ell(p-vec3(0.0,0.115,0.012),vec3(0.076,0.098,0.095)); d=smin(d,ell(p-vec3(0.0,0.045,-0.022),vec3(0.052,0.062,0.062)),0.045);
  d=smin(d,cap(p,vec3(0.0,0.092,-0.082),vec3(0.0,0.068,-0.094),0.008),0.03);
  d=smin(d,cap(p,vec3(0.0,0.0,0.022),vec3(0.0,-0.12,0.035),0.047),0.03);
  d=smin(d,cap(p,vec3(-0.15,-0.2,0.04),vec3(0.15,-0.2,0.04),0.062),0.09); d=smin(d,cap(p,vec3(-0.08,-0.26,0.04),vec3(-0.07,-1.6,0.04),0.125),0.07); d=smin(d,cap(p,vec3(0.08,-0.26,0.04),vec3(0.07,-1.6,0.04),0.125),0.07);
  return d; }
vec3 nrm(vec3 p){vec2 e=vec2(0.0012,-0.0012);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 lights(vec2 a,float z,float stretch){
  vec3 col=vec3(0.0); float rb=max(uCocB*0.5,0.0009)*z,soft=max(rb*0.1,1.0*z/uRes.x);
  for(int i=0;i<64;i++){float k=float(i),layer=h1(k+90.0);vec2 p=vec2((h1(k+1.0)-0.5)*2.6,-0.012+pow(h1(k+40.0),2.2)*0.3);vec2 q=a-p;q.y/=stretch;float d=length(q);
    vec3 c=mix(vec3(1.0,0.46,0.14),mix(vec3(1.0,0.78,0.5),vec3(0.42,0.72,1.0),step(0.72,h1(k+9.0))),h1(k+70.0));
    float e=0.0000105*(0.25+1.5*h1(k+3.0))/(rb*rb+0.0000016)/stretch;col+=c*e*(1.0-smoothstep(rb-soft,rb+soft,d))*(0.72+0.4*smoothstep(rb*0.55,rb*0.96,d));}
  for(int i=0;i<6;i++){float k=float(i),dir=mod(k,2.0)<0.5?1.0:-1.0,v=dir*(0.32+0.2*h1(k+5.0)),x=mod(h1(k*3.3+0.7)*3.0+uTime*v,3.0)-1.5,L=abs(v)*uShutter*1.5,y=-0.046-0.016*mod(k,2.0);
    float rc=max(uCocC*0.5*z,0.0032);vec3 c=dir>0.0?vec3(1.0,0.86,0.66):vec3(1.0,0.07,0.04);
    for(int j=0;j<2;j++){vec2 q=a-vec2(x+float(j)*0.03,y);q.y/=stretch;float d=length(vec2(max(abs(q.x)-L*0.5,0.0),q.y));float e=0.00005/(rc*rc+rc*L*0.64)/stretch;col+=c*e*(1.0-smoothstep(rc*0.8,rc*1.2,d));}}
  return col;}
void main(){
  vec2 s=(gl_FragCoord.xy-0.5*uRes)/uRes.x;float z=36.0/uFocal;vec2 a=s*z; a.y+=0.012*z;
  vec3 col=mix(vec3(0.0035,0.005,0.011),vec3(0.02,0.013,0.012),exp(-abs(a.y+0.03)*9.0));
  // Distant buildings, softened by the same blur as their windows.
  float bh=0.0,bw=max(uCocB*0.5*z,0.002);for(int i=0;i<9;i++){float k=float(i),x=-1.2+k*0.3+h1(k)*0.08,w=0.07+0.07*h1(k+4.0),t=0.05+0.2*h1(k+8.0);bh=max(bh,(1.0-smoothstep(w-bw,w+bw,abs(a.x-x)))*(1.0-smoothstep(t-bw,t+bw,a.y)));}
  col=mix(col,vec3(0.0045,0.005,0.008),bh*0.8);
  float road=smoothstep(-0.066+0.004,-0.066-0.004-bw*0.4,a.y);
  if(road>0.0){vec2 m=vec2(a.x+(h2(floor(vec2(a.x*300.0,a.y*900.0)))-0.5)*0.012,-0.132-a.y);float fall=exp(-(-0.066-a.y)*5.0);col=mix(col,vec3(0.006,0.006,0.009),road);col+=lights(m,z,3.4)*0.42*fall*road;}
  col+=lights(a,z,1.0)*(1.0-road);
  // The figure.
  float c=uCocS*z*1.5;vec3 rd=normalize(vec3(a,1.0)),ro=vec3(0.0,0.06,-3.0);float t=2.7,mn=1.0;bool hit=false;
  if(abs(a.x)<0.16){for(int i=0;i<44;i++){vec3 p=ro+rd*t;p.y-=0.0;float d=map(p);mn=min(mn,d);if(d<0.0008){hit=true;break;}t+=d*0.92;if(t>3.6)break;}}
  float px=1.2*z*3.0/uRes.x,cov=hit?1.0:1.0-smoothstep(0.0,max(c*1.6,px),mn);
  if(cov>0.002){vec3 p=ro+rd*t,n=hit?nrm(p):normalize(vec3(sign(a.x)*0.8,0.0,-0.6));if(hit)cov=min(1.0,mix(1.0,smoothstep(-0.1,0.55,-dot(n,rd)+0.12/(1.0+c*60.0)),clamp(c*26.0,0.0,0.75)));
    float key=pow(max(0.0,dot(n,normalize(vec3(-0.78,0.36,-0.5)))),1.15),rim=pow(max(0.0,dot(n,normalize(vec3(0.86,0.18,0.42)))),1.6),sky=0.5+0.5*n.y;
    float sh=1.0;if(hit){vec3 l=normalize(vec3(-0.78,0.36,-0.5));float q=0.012;for(int i=0;i<9;i++){float d=map(p+n*0.003+l*q);sh=min(sh,10.0*d/q);q+=clamp(d,0.008,0.05);}sh=clamp(sh,0.0,1.0);}
    float cloth=smoothstep(-0.105,-0.125,p.y+0.05*p.x*p.x*9.0);vec3 alb=mix(vec3(0.42,0.33,0.27),vec3(0.05,0.055,0.068),cloth);
    float weave=cloth*0.35*(h2(floor(p.xy*520.0))-0.5)/(1.0+c*400.0)+(1.0-cloth)*0.1*(h2(floor(p.xy*800.0))-0.5)/(1.0+c*400.0);
    vec3 f=alb*(1.0+weave)*(vec3(1.0,0.8,0.58)*key*sh*0.42+vec3(0.35,0.62,1.0)*rim*0.3+vec3(0.008,0.01,0.016)*sky);
    col=mix(col,f,cov);}
  col*=exp2(uStops)*3.3;float w=(uWb-4300.0)/4300.0;col*=vec3(1.0+w*0.45,1.0,1.0-w*0.55);
  col+=(vec3(h2(gl_FragCoord.xy+fract(uTime*7.13)*913.0),h2(gl_FragCoord.xy+171.0+fract(uTime*7.31)*531.0),h2(gl_FragCoord.xy+393.0+fract(uTime*7.77)*713.0))-0.5)*sqrt(uIso/100.0)*0.0062*(0.35+sqrt(max(col,0.0))*1.8);
  col=max(col,0.0);col=(col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);col*=1.0-0.35*dot(s,s)*2.0;outColor=vec4(pow(clamp(col,0.0,1.0),vec3(1.0/2.2)),1.0);
}`;
