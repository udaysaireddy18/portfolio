"use client";

import { useState, type CSSProperties } from "react";
import type { SkillCategory } from "@/types/content";

const hues = ["#84ebff", "#c4a4ff", "#70edbd", "#ffc28a", "#ffadcf"];
const marks = ["{ }", "</>", "DB", "⌘", "✳"];

export function SkillOrbit({ groups }: { groups: SkillCategory[] }) {
  const [index, setIndex] = useState(0);
  const active = groups[index];
  if (!active) return null;
  return (
    <div className="skill-console" style={{ "--hue": hues[index % hues.length] } as CSSProperties}>
      <div className="skill-list" role="group" aria-label="Skill categories">
        {groups.map((s, i) =>
          <button key={s.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            <small>{String(i + 1).padStart(2, "0")}</small>
            {s.id === "additional" ? "Creative & analytical" : s.name}
            <span aria-hidden>↗</span>
          </button>)}
      </div>
      <div className="skill-system" aria-live="polite">
        <div className="skill-orbit" key={active.id}>
          <div className="skill-core" aria-hidden>{marks[index] ?? "+"}</div>
          <ul>
            {active.skills.map((skill,i) => {
              const angle = 2 * Math.PI * i / active.skills.length - Math.PI / 2;
              return <li key={skill} style={{ left: (50 + 36*Math.cos(angle)).toFixed(3)+"%", top: (50 + 38*Math.sin(angle)).toFixed(3)+"%" }}>{skill}</li>;
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
