import Link from "next/link";
import { dimensions } from "@/config/dimensions";
import type { DimensionId } from "@/types/content";
export function NextDimension({ from }: { from: DimensionId }) {
  const i = dimensions.findIndex((d) => d.id === from), n = dimensions[(i + 1) % dimensions.length];
  return (
    <section data-next-dimension className="solid border-t border-line"><Link href={n.href} className="wrap group block py-16 md:py-24"><span className="text-mute">Next · Scroll or click to continue ↓</span><span className="hero-type block text-[min(12vw,9rem)] transition-transform duration-700 group-hover:translate-x-4">{n.name}</span></Link></section>
  );
}
