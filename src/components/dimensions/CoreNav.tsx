"use client";

import Image from "next/image";
import { avatarUrl } from "@/config/avatar";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { playCue } from "@/lib/audio";
import { dimensions } from "@/config/dimensions";
import { core, emitCore } from "@/stores/core";
import { useUI } from "@/stores/ui";

const accents = ["#97daff", "#59e5ff", "#ffaf78", "#ffda94", "#c5a6ff"];
const marks = [
  "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0",
  "M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM8.2 14.2 6.5 22l5.5-2.8L17.5 22l-1.7-7.8M9.5 10.5l1.7 1.7 3.3-3.4",
  "M12 2v20M2 12h20M5 5l14 14M5 19 19 5",
  "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  "M3 13h4l3-9 4 16 3-9 2 2h3",
];
const count = dimensions.length;

export function CoreNav() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x:number; y:number } | null>(null);
  const lite = useUI(s => s.quality === "lite" || s.mode !== "immersive");
  const d = dimensions[active];
  const previous = useRef(-1);
  useEffect(() => {
    if (!visible) { previous.current = -1; return; }
    if (previous.current !== active) {
      playCue(d.id === "perspective" ? "shutter" : d.id === "achievements" ? "glass" : "travel");
      previous.current = active;
    }
  }, [active, visible, d.id]);

  useEffect(() => {
    const update = () => {
      if (!section.current || !stage.current) return;
      const rect = section.current.getBoundingClientRect();
      const height = stage.current.offsetHeight;
      if (!height) return;
      setVisible(rect.top < height*.52 && rect.bottom > height*.48);
      const travel = rect.height-height;
      if (travel>1) setActive(Math.max(0,Math.min(count-1,Math.floor(-rect.top/travel*count))));
    };
    update();
    window.addEventListener("scroll", update, { passive:true });
    window.addEventListener("resize",update);
    return () => {
      window.removeEventListener("scroll",update);
      window.removeEventListener("resize",update);
    };
  },[]);

  useEffect(() => {
    if (!visible || lite) return;
    core.preview=d.id;
    core.pulse=.72;
    emitCore();
    window.dispatchEvent(new Event("coreform"));
    return () => {
      core.preview=null;
      window.dispatchEvent(new Event("coreform"));
    };
  },[d,visible,lite]);

  function select(index:number) {
    if (index === count) {
      document.getElementById("contact")?.scrollIntoView({ behavior: "instant" });
      return;
    }
    const i=(index+count)%count;
    if (!section.current || !stage.current) return;
    const rect=section.current.getBoundingClientRect();
    const travel=rect.height-stage.current.offsetHeight;
    // Jump within the pinned section so the next wheel gesture continues here.
    if (travel>1) window.scrollTo({top:scrollY+rect.top+travel*(i+.5)/count,behavior:"instant"});
    setActive(i);
  }

  return (
    <section id="dimensions" ref={section} aria-label="Five dimensions" aria-roledescription="carousel"
      style={{"--slide":accents[active]} as CSSProperties}
      onKeyDown={e=>{
        if(e.altKey || e.ctrlKey || e.metaKey) return;
        if(e.key==="ArrowRight" || e.key==="ArrowLeft"){
          e.preventDefault();
          select(active+(e.key==="ArrowRight"?1:-1));
        }
      }}>
      <div className="dimension-stage" ref={stage}
        onPointerDown={e=>{
          if(!(e.target as HTMLElement).closest("button,a")){
            swipe.current={x:e.clientX,y:e.clientY};
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={()=>{swipe.current=null;}}
        onPointerUp={e=>{
          const start=swipe.current;
          swipe.current=null;
          if(!start) return;
          const x=e.clientX-start.x, y=e.clientY-start.y;
          if(Math.abs(x)>45 && Math.abs(x)>Math.abs(y)*1.3) select(active+(x<0?1:-1));
        }}>
        <div className="wrap slide-layout">
          {lite && <div aria-hidden className="slide-emblem" key={d.id}>{d.id === "identity" ? <Image src={avatarUrl} alt="" fill sizes="40vw" className="object-contain p-2" /> : <svg viewBox="0 0 24 24"><path d={marks[active]}/></svg>}</div>}
          <div className="slide-copy" aria-live="polite" aria-atomic="true">
            <div key={d.id} className="slide-enter">
              <div className="slide-index">Dimension 0{active+1} <span/> 05</div>
              <h2 className="hero-type">{d.name}</h2>
              <p>{d.purpose}</p>
            </div>
            <Link href={d.href} className="slide-open">{d.enter} <span aria-hidden>↗</span></Link>
          </div>
          <div className="slide-controls">
            <div className="slide-track">
              {dimensions.map((item,i)=><button type="button" key={item.id} aria-label={item.name}
                aria-pressed={active===i} onClick={()=>select(i)}>
                <svg aria-hidden viewBox="0 0 24 24"><path d={marks[i]}/></svg>
                <span>{item.name}</span>
              </button>)}
            </div>
            <div className="slide-arrows">
              {[-1,1].map(step=><button key={step} type="button" aria-label={step<0?"Previous dimension":"Next dimension"} onClick={()=>select(active+step)}>
                <svg aria-hidden viewBox="0 0 24 24" style={{transform:step<0?"rotate(180deg)":undefined}}><path d="M3 12h18m-7-7 7 7-7 7"/></svg>
              </button>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
