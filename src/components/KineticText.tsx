import { useEffect, useRef, useState, type ElementType } from "react";

interface KineticTextProps {
  text: string;
  className?: string;
  as?: ElementType;
  /** Delay before the first character starts folding in. */
  delay?: number;
  /** Extra delay per character. */
  step?: number;
  /** Optional word given the editorial serif emphasis. */
  highlight?: string;
}

/**
 * Character-level kinetic typography. Each glyph unfolds out of its own
 * clipping plane with a spring, a touch of blur and a chromatic split on
 * hover. The visible glyphs are aria-hidden and the full sentence is exposed
 * once to assistive tech, so splitting never damages readability.
 */
export function KineticText({
  text,
  className = "",
  as: Tag = "span",
  delay = 0,
  step = 45,
  highlight,
}: KineticTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const highlightStart = highlight ? text.indexOf(highlight) : -1;
  const highlightEnd = highlightStart >= 0 && highlight ? highlightStart + highlight.length : -1;

  return (
    <Tag
      ref={ref as never}
      className={`kinetic ${inView ? "is-inview" : ""} ${className}`.trim()}
    >
      <span className="kinetic__chars" aria-hidden="true">
        {Array.from(text).map((char, index) => {
          const emphasized = index >= highlightStart && index < highlightEnd;
          if (char === " ") {
            return (
              <span className="kinetic__space" key={`space-${index}`}>
                &nbsp;
              </span>
            );
          }
          return (
            <span
              className={`kinetic__char ${emphasized ? "kinetic__char--em" : ""}`.trim()}
              key={`${char}-${index}`}
              style={{ ["--d" as string]: `${delay + index * step}ms` }}
            >
              <span className="kinetic__clip">{emphasized ? <em>{char}</em> : char}</span>
            </span>
          );
        })}
      </span>
      <span className="sr-only">{text}</span>
    </Tag>
  );
}
