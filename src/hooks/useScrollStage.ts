import { useEffect } from "react";

/**
 * Gives each section two live signals:
 *   --section-progress  0 → 1 as the section travels through the viewport
 *   --scroll-velocity  smoothed, clamped scroll speed (-1 → 1)
 *
 * CSS turns those into a drifting chapter number and a velocity skew on
 * headings, so scrolling itself becomes part of the motion design.
 * Adds `is-current` to the section currently centered in the viewport.
 */
export function useScrollStage() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    if (sections.length === 0) return;

    let lastY = window.scrollY;
    let lastTime = performance.now();
    let velocity = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const now = performance.now();
      const dy = window.scrollY - lastY;
      const dt = Math.max(now - lastTime, 16);
      // ~2px/ms is a fast flick; clamp and smooth it into a useful signal.
      const instant = Math.max(-1, Math.min(1, dy / dt / 2));
      velocity += (instant - velocity) * 0.28;
      lastY = window.scrollY;
      lastTime = now;

      const viewport = window.innerHeight;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        const progress = Math.max(
          0,
          Math.min(1, (viewport - rect.top) / (viewport + rect.height)),
        );
        section.style.setProperty("--section-progress", progress.toFixed(3));
        section.style.setProperty("--scroll-velocity", velocity.toFixed(3));
      }

      // Keep easing the velocity back to rest after the scroll stops.
      if (Math.abs(velocity) > 0.002 || Math.abs(instant) > 0) {
        frame = window.requestAnimationFrame(update);
      } else {
        velocity = 0;
        for (const section of sections) section.style.setProperty("--scroll-velocity", "0");
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    const centered = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("is-current", entry.isIntersecting);
        }
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    sections.forEach((section) => centered.observe(section));

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      centered.disconnect();
    };
  }, []);
}
