"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Adds `is-visible` to [data-reveal] elements as they scroll into view. */
export default function RevealObserver() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Wait one frame so server-rendered markup exists after client navigation.
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    if (!ready) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    nodes.forEach((n) => {
      if (n.getBoundingClientRect().top < window.innerHeight) n.classList.add("is-visible");
      else io.observe(n);
    });
    return () => io.disconnect();
  }, [ready, pathname]);

  return null;
}
