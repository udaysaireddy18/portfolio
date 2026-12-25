"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { core, type Form } from "@/stores/core";
import { smooth } from "@/lib/utils";

const spectra: Record<Form, [string, string]> = {
  home: ["#4cbfff", "#9561ff"],
  achievements: ["#ffd36e", "#ff8a5b"],
  identity: ["#87ddff", "#9b88ff"],
  innovation: ["#ff9855", "#f04dbe"],
  perspective: ["#ffd08c", "#40bcbf"],
  intelligence: ["#ba75ff", "#398bff"],
};

// Camera-facing haze stays behind the physical geometry as the rig rotates.
const vertex = `
varying vec2 vPlane;
void main() {
  vPlane = position.xy;
  vec4 centre = modelViewMatrix[3];
  float scale = length(modelViewMatrix[0].xyz);
  centre.xy += position.xy * scale;
  gl_Position = projectionMatrix * centre;
  gl_Position.z = gl_Position.w * .9999;
}`;

const fragment = `
varying vec2 vPlane;
uniform vec3 cold, warm;
uniform float clockTime, strength, pulse, dial;
void main(){
  vec2 p = vPlane;
  float r = length(p);
  float a = atan(p.y,p.x);
  float t = clockTime * .12;
  vec3 col = mix(cold,warm,.5+.5*sin(a-t+.5));
  float halo = .051 * exp(-.56*r*r) + .022 * exp(-.85*abs(r-1.68));
  float ray = abs(p.y + .16*p.x + .32*sin(t));
  halo += .034 * exp(-ray*9.) * exp(-abs(p.x)*.65);
  float tick = smoothstep(.92,1.,cos(a*120.+t*6.));
  float ruler = (1.-smoothstep(.005,.014,abs(r-2.22))) * .12;
  ruler += tick*(1.-smoothstep(.025,.044,abs(r-2.31)))*.33;
  ruler *= smoothstep(-.5,.7,cos(a*3.-t*2.));
  float wave = exp(-abs(r-(1.-pulse)*3.9)*14.) * pulse;
  float fade = 1.-smoothstep(2.55,4.5,r);
  gl_FragColor = vec4(col, (halo + dial*ruler + wave*.58)*strength*fade);
}`;

// A single points draw call for all orbiting beads and their tapered trails.
const tracerVertex = `
uniform float clockTime, pulse, density;
attribute vec3 seed;
varying float alpha, band;
void main(){
  float trail = seed.y;
  float i = seed.x;
  float t = clockTime;
  float a = i*2.39996 + t*(.32+.075*seed.z) - trail*.76;
  float radius = 1.91 + .17*sin(i*31.) + .13*sin(a*3.+i) + pulse*.32;
  vec3 v = vec3(radius*cos(a), radius*sin(a), .26*sin(2.*a+i));
  float tilt = .38+.6*sin(i*8.+t*.13);
  v.yz = mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*v.yz;
  vec4 mv = modelViewMatrix*vec4(v,1.);
  gl_Position = projectionMatrix*mv;
  float head = exp(-trail*78.);
  gl_PointSize = clamp(density*(2.6+head*13.+pulse*3.)*8./max(1.,-mv.z),1.,36.);
  alpha = (.46+.54*head)*pow(1.-trail,2.);
  band = .5+.5*sin(i*5.+a);
}`;
const tracerFragment = `
uniform vec3 cold,warm;
uniform float strength;
varying float alpha,band;
void main(){
  float d = length(gl_PointCoord-.5)*2.;
  if(d>1.) discard;
  vec3 c = mix(cold,warm,band);
  gl_FragColor = vec4(c*1.6+vec3(2.)*exp(-40.*d*d),strength*alpha*exp(-4.*d*d));
}`;

export function LightField({ reduced, light, detail }: { reduced:boolean; light:boolean; detail:number }) {
  const uniforms = useMemo(() => ({
    clockTime:{value:0}, strength:{value:0}, pulse:{value:0}, dial:{value:0}, density:{value:1},
    cold:{value:new THREE.Color()}, warm:{value:new THREE.Color()},
  }), []);
  // Pass the shared uniforms through the constructor. R3F copies numeric
  // uniform values when applied as props, which would freeze both shaders.
  const args = useMemo<[THREE.ShaderMaterialParameters]>(()=>[{uniforms}],[uniforms]);
  const target = useMemo(() => new THREE.Color(), []);
  const seeds = useMemo(() => {
    const count = detail >= 400 ? 14 : 8;
    const samples = detail >= 400 ? 160 : 90;
    const data = new Float32Array(count*samples*3);
    for(let i=0; i<count; i++) for(let j=0; j<samples; j++){
      const index=(i*samples+j)*3;
      data[index]=i;
      data[index+1]=j/samples;
      data[index+2]=i%5;
    }
    return data;
  },[detail]);

  useFrame(({viewport},dt)=>{
    const d=Math.min(dt,.05), k=1-Math.exp(-d*4);
    const [a,b]=spectra[core.form];
    uniforms.cold.value.lerp(target.set(a),k);
    uniforms.warm.value.lerp(target.set(b),k);
    uniforms.density.value=viewport.dpr;
    uniforms.dial.value += (Number(core.form==="achievements" || core.form==="perspective")-uniforms.dial.value)*k;
    const fade = core.form==="home" ? (core.introDone ? 1-smooth(1.5,2.45,core.stage) : smooth(4.9,5.9,core.intro)) : 1;
    uniforms.strength.value += (fade*(light ? .28 : 1)-uniforms.strength.value)*k;
    uniforms.pulse.value = reduced ? 0 : core.pulse;
    if(!reduced) uniforms.clockTime.value += d*(1+core.pulse*4);
  });
  const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
  return <>
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[9,9]} />
      <shaderMaterial args={args} vertexShader={vertex} fragmentShader={fragment}
        transparent depthWrite={false} blending={blending} />
    </mesh>
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[seeds,3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds,3]} />
      </bufferGeometry>
      <shaderMaterial args={args} vertexShader={tracerVertex} fragmentShader={tracerFragment}
        transparent depthWrite={false} blending={blending} />
    </points>
  </>;
}
