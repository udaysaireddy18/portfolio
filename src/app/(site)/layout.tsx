import { getContent } from "@/services/content";
import { Footer } from "@/components/navigation/Footer";
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getContent();
  return (<><main id="main" tabIndex={-1} className="outline-none">{children}</main><Footer profile={profile} /></>);
}
