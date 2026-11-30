import { useEffect, useRef, type RefObject } from "react";

/**
 * Progress through the tall pinned hero track (0 → 1).
 *
 * The CSS var drives the page-level threshold layers while the returned ref is
 * read inside the WebGL frame loop, so camera movement never re-renders React.
 */
export function useHeroProgress(target: RefObject<HTMLElement | null>) {
  const progressRef = useRef(0);

  useEffect(() => {
    const element = target.current;
    if (!element) return;
    element.style.setProperty("--hero-progress", "0");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const track = Math.max(element.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(1, Math.max(0, -rect.top / track));
      progressRef.current = progress;
      element.style.setProperty("--hero-progress", progress.toFixed(3));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [target]);

  return progressRef;
}
