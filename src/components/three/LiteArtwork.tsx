"use client";

import { useEffect, useRef } from "react";
import { penteractEdges, projectPenteract } from "@/lib/graphics/penteract";

// A static projection for visitors using Lite mode. No WebGL context or frame loop.
const vertices = projectPenteract(1.4, new Float32Array(96), 86);
const threadCount = typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches ? 28 : 54;
const threads = Array.from({length:threadCount},(_,i)=>{
  const v=i*Math.PI*2/threadCount;
  return Array.from({length:241},(_,j)=>{
    const a=j*Math.PI/120;
    const twist=2.5*a+.42;
    const x=46*Math.cos(v), y=17*Math.sin(v);
    const r=145+x*Math.cos(twist)-y*Math.sin(twist);
    const z=x*Math.sin(twist)+y*Math.cos(twist);
    const px=r*Math.cos(a)*.86+z*.5;
    const py=r*Math.sin(a)*.96-z*.25;
    return (j ? "L":"M")+px.toFixed(1)+" "+py.toFixed(1);
  }).join("");
});

export default function LiteArtwork({ home, achievements, identity }:{home:boolean; achievements:boolean; identity:string|null}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    let last = -1;
    const scroll=()=>{
      const opacity = Math.max(0,1-window.scrollY/(innerHeight*.68));
      if(ref.current && opacity !== last) ref.current.style.opacity=String(opacity);
      last = opacity;
    };
    scroll();
    addEventListener("scroll",scroll,{passive:true});
    return ()=>removeEventListener("scroll",scroll);
  },[]);
  return <div ref={ref} aria-hidden="true" className="world immersive-only pointer-events-none">
    <svg viewBox="-240 -240 480 480" className={home ? "lite-art lite-home":"lite-art"}>
      <defs>
        <linearGradient id="spectrum" x1="0%" y1="0%" x2="90%" y2="90%">
          <stop stopColor="#639fff"/><stop offset=".32" stopColor="#79efff"/>
          <stop offset=".65" stopColor="#8b89ff"/><stop offset="1" stopColor="#e59cff"/>
        </linearGradient>
        <radialGradient id="glass" cx="34%" cy="27%" r="80%">
          <stop stopColor="#daeaff"/><stop offset=".12" stopColor="#729ff3"/>
          <stop offset=".5" stopColor="#100f30"/><stop offset=".87" stopColor="#030820"/>
          <stop offset="1" stopColor="#bf9aff"/>
        </radialGradient>
      </defs>
      <circle r="209" fill="none" stroke="url(#spectrum)" opacity=".5" strokeDasharray="1 7"/>
      {identity ? <image href={identity} x="-194" y="-194" width="388" height="388" /> : <>
      <circle r="43" fill="url(#glass)" stroke="url(#spectrum)"/>
      {achievements ? <>
        {penteractEdges.map(([i,j])=><line key={i+"-"+j} x1={vertices[i*3]} y1={vertices[i*3+1]} x2={vertices[j*3]} y2={vertices[j*3+1]} stroke="#79b9ff" strokeOpacity=".68" />)}
        {Array.from({length:32},(_,i)=><circle key={i} cx={vertices[i*3]} cy={vertices[i*3+1]} r="3.4" fill="#70dfff"/>)}
      </> : <g fill="none" stroke="url(#spectrum)" opacity=".9">
        {threads.map((d,i)=><path key={i} d={d} strokeWidth={i%6===0 ? 1.6 : .6}/>)}
      </g>}
      </>}
    </svg>
  </div>;
}
