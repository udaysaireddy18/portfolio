import type { CSSProperties } from "react";
import "./doodle.css";

export function Doodle() {
  return (
    <div className="doodle reveal" aria-label="Decorative note">
      <div className="doodle__paper">
        <p className="doodle__eyebrow">a small note</p>
        <p className="doodle__big">I like building things that feel simple, useful, and a little bit human.</p>
        <div className="doodle__sig">- Uday</div>
        <div className="doodle__orbit" aria-hidden="true">
          <span className="doodle__planet" />
          <span className="doodle__moon" style={{ ["--i" as string]: 0 } as CSSProperties} />
          <span className="doodle__moon" style={{ ["--i" as string]: 1 } as CSSProperties} />
          <span className="doodle__moon" style={{ ["--i" as string]: 2 } as CSSProperties} />
        </div>
      </div>
    </div>
  );
}