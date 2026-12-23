"use client";
import Image from "next/image";
import { useState } from "react";
import type { Certificate } from "@/types/content";
import { Button, Dialog, Icon } from "@/components/ui";
import { formatDate } from "@/lib/utils";
export function Certificates({ items }: { items: Certificate[] }) {
  const [open, setOpen] = useState<Certificate | null>(null);
  return (
    <>
      <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 md:mt-16">
        {items.map((c) => (
          <li key={c.id} className="rise">
            {c.imageUrl ? (
              <button type="button" onClick={() => setOpen(c)} className="group block w-full overflow-hidden border border-line bg-bg2" aria-label={`View certificate: ${c.title}`}>
                <Image src={c.imageUrl} alt="" width={700} height={541} sizes="(min-width: 640px) 45vw, 92vw" className="aspect-[4/3] w-full object-cover object-top opacity-90 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-100" />
              </button>
            ) : <div className="flex aspect-[4/3] items-end border border-line bg-bg1 p-6"><p className="editorial text-3xl text-fg">{c.issuer}</p></div>}
            <h3 className="mt-5 text-xl leading-snug">{c.title}</h3>
            <p className="mt-1.5">{c.issuer}{c.via && `, through ${c.via}`}{c.date && <span className="text-mute"> · {formatDate(c.date)}</span>}</p>
            <div className="flex gap-6">{c.verifyUrl && <a href={c.verifyUrl} className="link inline-flex min-h-11 items-center text-[0.9375rem]">Verify<span className="sr-only"> {c.title}</span></a>}{c.pdfUrl && <a href={c.pdfUrl} className="link inline-flex min-h-11 items-center text-[0.9375rem]">Open PDF<span className="sr-only"> of {c.title}</span></a>}</div>
          </li>
        ))}
      </ul>
      <Dialog open={!!open} onClose={() => setOpen(null)} label={open?.title ?? "Certificate"} className="h-[100dvh] w-screen">
        {open?.imageUrl && <div className="flex h-full flex-col"><div className="flex items-center justify-between gap-4 px-5 py-3"><p className="truncate text-fg">{open.title}</p><Button aria-label="Close" onClick={() => setOpen(null)} className="border-0 px-3"><Icon name="close" /></Button></div><div className="relative min-h-0 flex-1"><Image src={open.imageUrl} alt={`Certificate for ${open.title}, issued by ${open.issuer}`} fill sizes="100vw" className="object-contain p-3" /></div></div>}
      </Dialog>
    </>
  );
}
