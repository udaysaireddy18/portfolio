import Link from "next/link";
import { nextDimension } from "@/config/dimensions";
import type { DimensionId } from "@/types/content";
export function NextDimension({ from }: { from: DimensionId }) {
  const n = nextDimension(from);
  return (
    <section data-next-dimension className="solid border-t border-line"><Link href={n.href} className="wrap group block py-16 md:py-24"><span className="text-mute">Next · Scroll or click to continue ↓</span><span className="hero-type block text-[min(10.4vw,9rem)] transition-transform duration-700 group-hover:translate-x-4">{n.name}</span></Link></section>
  );
}
