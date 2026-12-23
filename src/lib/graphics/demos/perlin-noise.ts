import type { Demo } from "../demo"; import { createShader } from "../fullscreen"; import { noiseGLSL } from "../noise";
const frag = `${noiseGLSL}
uniform float scale,octaves,gain,speed,view;
void main(){ vec2 p=(gl_FragCoord.xy-0.5*uRes)/uRes.y*scale+vec2(uTime*speed,0.0); float n=fbm(p,int(octaves),gain); vec3 c;
  if(view<0.5) c=vec3(n*0.5+0.5); else if(view<1.5) c=pal(n*0.5+0.5); else { float h=n*9.0,l=abs(fract(h)-0.5)/fwidth(h); c=mix(vec3(0.04,0.045,0.065),mix(vec3(0.4,0.42,0.95),vec3(0.55,0.91,1.0),n+0.5),1.0-smoothstep(0.0,1.4,l)); }
  outColor=vec4(c,1.0); }`;
export default { params: [{ id: "scale", name: "Scale", min: 1, max: 20, step: 0.5, value: 5 }, { id: "octaves", name: "Octaves", min: 1, max: 8, value: 4 }, { id: "gain", name: "Roughness", min: 0.2, max: 0.9, step: 0.05, value: 0.5 }, { id: "speed", name: "Drift", min: 0, max: 2, step: 0.05, value: 0.25 }, { id: "view", name: "Show as", min: 0, max: 2, value: 1, options: ["Raw value", "Colour", "Contours"] }],
  hint: "Set octaves to 1 to see plain noise, then add layers.", idea: "Every corner of a grid gets a random direction. Each pixel asks how far it lies along the directions of its four corners, then blends the answers smoothly. Adding smaller, fainter copies gives natural-looking detail.", formula: "Σ gainⁱ · noise(2ⁱ · p)",
  create(c) { const s = createShader(c, frag); return { frame: (_, t, v) => s.draw(v, t), dispose: s.dispose }; } } satisfies Demo;
