import { avatarUrl } from "@/config/avatar";
import Image from "next/image";
/** Uses the approved portrait when one has been uploaded; otherwise a typographic mark, never a stand-in photo. */
export function Portrait({ url, name }: { url: string | null; name: string }) {
  if (url === avatarUrl) return (
    <div className="relative mx-auto aspect-square w-full max-w-[32rem] rounded-full border border-line bg-[radial-gradient(circle,#7447ff38,transparent_72%)]">
      <Image src={url} alt={`Illustrated portrait of ${name}`} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-contain p-3" />
    </div>
  );
  if (url) return <div className="relative aspect-[4/5] overflow-hidden"><Image src={url} alt={`Portrait of ${name}`} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" /></div>;
  return (
    <div className="grid aspect-[4/5] max-h-[34rem] w-full place-items-center border border-line bg-bg1" role="img" aria-label="U monogram">
      <svg viewBox="0 0 200 250" className="h-4/5 w-4/5" aria-hidden>{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${52 - i * 0.9} 40 V${130 + i * 0.4} a${48 + i * 0.9} ${48 + i * 1.5} 0 0 0 ${96 + i * 1.8} 0 V40`} fill="none" stroke="var(--fg2)" strokeWidth=".7" opacity={0.08 + i * 0.034} />)}</svg>
    </div>
  );
}
