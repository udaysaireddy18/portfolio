"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
export function AdminNav({ items }: { items: [string, string][] }) { const p = usePathname(); return <nav aria-label="Admin"><ul className="scroll-x no-bar flex gap-1 lg:block">{items.map(([n, h]) => <li key={h} className="shrink-0"><Link href={h} aria-current={p === h ? "page" : undefined} className={cn("flex min-h-10 items-center px-3 text-[0.9375rem]", p === h ? "bg-fg text-bg" : "text-fg2 hover:text-fg")}>{n}</Link></li>)}</ul></nav>; }
