/**
 * THE CORE surface. One parametric tube, two shapes:
 *   morph 0: an open U (two stems and a semicircle)
 *   morph 1: a closed ring whose cross-section makes five half-twists
 * u runs along the tube, v around it. Normals come from finite differences,
 * so every deformation keeps correct reflections.
 */
export const ringGLSL = /* glsl */ `
uniform float uTime, uMorph, uTwist, uR, uA, uB, uNoise, uFill;
uniform vec3 uPointer;
vec2 cU(float u){
  float w = 1.02, top = 1.5, cy = -0.5, h = top - cy, L = 2.0*h + PI*w, s = u*L;
  if (s < h) return vec2(-w, top - s);
  if (s < h + PI*w) { float a = PI + (s-h)/w; return vec2(cos(a)*w, cy + sin(a)*w); }
  return vec2(w, cy + (s - h - PI*w));
}
vec2 cRing(float u){ float t = PI*0.5 + 2.0*PI*u; return vec2(cos(t), sin(t))*uR; }
vec2 centre(float u){ return mix(cU(clamp(u,0.0,1.0)), cRing(u), uMorph); }
vec3 surf(vec2 q){
  float u = q.x, v = q.y*2.0*PI, e = 0.004;
  vec2 c = centre(u);
  vec2 t = normalize(centre(min(u+e, mix(1.0, 2.0, step(0.5,uMorph)))) - centre(max(u-e, mix(0.0,-1.0, step(0.5,uMorph)))));
  vec3 N = vec3(-t.y, t.x, 0.0), B = vec3(0.0,0.0,1.0);
  float d = min(u, 1.0-u), cap = clamp(d/0.035, 0.0, 1.0);
  cap = mix(sqrt(1.0-(1.0-cap)*(1.0-cap)), 1.0, smoothstep(0.55, 0.98, uMorph));
  float psi = uTwist*5.0*PI*u + uTime*0.22*uTwist;
  float a = mix(0.36, uA, uMorph), b = mix(0.20, uB, uMorph);
  vec2 p = vec2(cos(v)*a, sin(v)*b);
  float n = sin(6.0*PI*u + uTime*0.9)*cos(v + 2.0*PI*u) + 0.6*sin(10.0*PI*u - uTime*0.7 + 2.0*v);
  p *= (1.0 + uNoise*n)*cap*uFill;
  p = mat2(cos(psi), sin(psi), -sin(psi), cos(psi))*p;
  vec3 r = vec3(c, 0.0) + N*p.x + B*p.y;
  vec3 dp = r - uPointer; float g = exp(-dot(dp,dp)*1.6);
  return r + normalize(dp + 1e-4)*g*0.16*uFill;
}`;
export const ringNormal = /* glsl */ `
  float du = 0.0016, dv = 0.006;
  vec3 sp = surf(uv);
  float su = uv.x > 0.5 ? -1.0 : 1.0;
  vec3 tu = (surf(uv + vec2(du*su,0.0)) - sp)*su, tv = surf(uv + vec2(0.0,dv)) - sp;
  vec3 objectNormal = normalize(cross(tu, tv) + vec3(1e-7));
`;
export const particleVert = /* glsl */ `
attribute vec3 aFrom; attribute vec4 aSeed;
uniform float uMix, uTime, uSize, uDpr, uFade, uSpin; uniform vec3 uPointer;
varying float vA;
void main(){
  float d = clamp(uMix*1.6 - aSeed.x*0.6, 0.0, 1.0); d = d*d*(3.0-2.0*d);
  vec3 p = mix(aFrom, position, d);
  float mid = d*(1.0-d)*4.0;
  p += mid*vec3(sin(aSeed.y*40.0+p.y*2.0), cos(aSeed.z*40.0+p.x*2.0), sin(aSeed.w*40.0+p.x*1.5))*0.55;
  float t = uTime*0.35;
  p += 0.03*vec3(sin(t+aSeed.y*30.0), cos(t*1.2+aSeed.z*30.0), sin(t*0.9+aSeed.w*30.0));
  float s = sin(uSpin*uTime*(0.05+aSeed.y*0.05)), c = cos(uSpin*uTime*(0.05+aSeed.y*0.05));
  p.xy = mat2(c,s,-s,c)*p.xy;
  vec3 q = p - uPointer; float r = dot(q,q);
  p += normalize(q+1e-4)*0.35*exp(-r*2.2);
  vec4 mv = modelViewMatrix*vec4(p,1.0);
  gl_Position = projectionMatrix*mv;
  gl_PointSize = uSize*uDpr*(0.5+aSeed.w)*(8.0/-mv.z);
  vA = uFade*(0.35+0.65*aSeed.z)*smoothstep(0.6,2.5,-mv.z);
}`;
export const particleFrag = /* glsl */ `
uniform vec3 uColor; varying float vA;
void main(){ float r = length(gl_PointCoord-0.5); if(r>0.5) discard; gl_FragColor = vec4(uColor, vA*smoothstep(0.5,0.1,r)); }`;
