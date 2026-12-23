import type { ArchiveItem } from "@/types/content";
export function Archive({ items }: { items: ArchiveItem[] }) {
  return (
    <details className="group mt-16 border-y border-line">
      <summary className="flex min-h-16 list-none items-center justify-between font-display text-xl text-fg marker:hidden">Archive: more public repositories<span aria-hidden className="text-2xl transition-transform group-open:rotate-45">+</span></summary>
      <ul className="grid gap-x-12 gap-y-9 pb-12 pt-4 md:grid-cols-2">
        {items.map((a) => <li key={a.title}><h3 className="text-lg">{a.title}</h3><p className="mt-1.5">{a.summary}</p><p className="mt-1.5 text-sm text-mute">{a.stack.join(", ")}</p><div className="flex gap-5 text-[0.9375rem]"><a className="link inline-flex min-h-11 items-center" href={a.github}>Source<span className="sr-only"> of {a.title}</span></a>{a.demo && <a className="link inline-flex min-h-11 items-center" href={a.demo}>Open the site<span className="sr-only"> for {a.title}</span></a>}</div></li>)}
      </ul>
    </details>
  );
}
