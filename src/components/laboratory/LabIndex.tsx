import Link from "next/link";
import { labHref, labs, type LabGroup } from "@/config/labs";
import { cn } from "@/lib/utils";
export function LabIndex({ group, compact }: { group: LabGroup; compact?: boolean }) {
  return (
    <ul className={cn("border-t border-line", compact && "sm:grid sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3")}>
      {labs.filter((l) => l.group === group).map((l) => (
        <li key={l.slug} className="border-b border-line">
          <Link href={labHref(l)} className={cn("group block", compact ? "py-5" : "py-6 md:grid md:grid-cols-2 md:items-baseline md:gap-10 md:py-8")}>
            <h3 className={cn("transition-transform duration-500 group-hover:translate-x-2", compact ? "text-xl" : "text-[clamp(1.5rem,2.7vw,2.5rem)]")}>{l.title}</h3>
            <p className={cn("mt-2", compact ? "text-[0.9375rem] text-mute" : "md:mt-0")}>{l.blurb}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
