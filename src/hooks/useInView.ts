import { useEffect, useRef, useState } from "react";

/** Tracks whether an element is near the viewport, used to pause WebGL frames. */
export function useInView<T extends HTMLElement>(rootMargin = "180px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(
    () => typeof window === "undefined" || !("IntersectionObserver" in window),
  );

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}
