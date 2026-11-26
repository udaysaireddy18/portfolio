const arrivalTimers = new Map<string, number>();

/**
 * Scrolls to a section and plays a soft aurora "arrival" highlight.
 * Falls back to an instant jump for reduced-motion users.
 */
export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  // The highlight only makes sense on full page sections, not the hero.
  if (!target.classList.contains("section")) return;

  window.clearTimeout(arrivalTimers.get(id));
  target.classList.remove("is-arriving");
  // Force a reflow so the animation restarts on repeated clicks.
  void target.offsetWidth;
  target.classList.add("is-arriving");

  arrivalTimers.set(
    id,
    window.setTimeout(() => {
      target.classList.remove("is-arriving");
      arrivalTimers.delete(id);
    }, 1600),
  );
}
