const arrivalTimers = new Map<string, number>();

export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = document.querySelector<HTMLElement>(".scroll-track");
  const panel = target.closest<HTMLElement>(".panel");
  const horizontal = !!track && window.innerWidth > 900 && !!panel;

  if (horizontal && track && panel) {
    const left = panel.offsetLeft;
    track.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  } else {
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  const section = target.classList.contains("section") ? target : target.closest(".section");
  if (!section) return;
  window.clearTimeout(arrivalTimers.get(id));
  section.classList.remove("is-arriving");
  void (section as HTMLElement).offsetWidth;
  section.classList.add("is-arriving");
  arrivalTimers.set(id, window.setTimeout(() => { section.classList.remove("is-arriving"); arrivalTimers.delete(id); }, 1200));
}