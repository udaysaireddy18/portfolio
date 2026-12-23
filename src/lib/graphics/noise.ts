/** GLSL gradient noise (Perlin's improved fade curve, hashed gradients) shared by several demonstrations. */
export const noiseGLSL = `
vec2 g2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return normalize(-1.0+2.0*fract(sin(p)*43758.5453)+1e-5); }
float perlin(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.0-15.0)+10.0);
  return 1.41*mix(mix(dot(g2(i),f),dot(g2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)),dot(g2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float fbm(vec2 p,int n,float gain){ float s=0.0,a=0.5,m=0.0; for(int i=0;i<8;i++){ if(i>=n)break; s+=a*perlin(p); m+=a; a*=gain; p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; } return s/m; }
vec3 pal(float t){ return mix(mix(vec3(0.02,0.022,0.035),vec3(0.22,0.24,0.62),smoothstep(0.0,0.45,t)),mix(vec3(0.5,0.86,0.96),vec3(0.98),smoothstep(0.72,1.0,t)),smoothstep(0.35,0.8,t)); }
`;
