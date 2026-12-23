import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/services/auth";
import { sections } from "@/config/admin";
import { logout } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";
export const dynamic = "force-dynamic"; export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const a = await requireAdmin(), unread = (await a.db.select("contact_messages")).filter((m) => m.status === "new").length;
  return <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]"><aside className="border-b border-line p-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-b-0 lg:border-r"><AdminNav items={[["Overview", "/admin"], [`Messages${unread ? ` (${unread})` : ""}`, "/admin/messages"], ["Profile", "/admin/profile"], ...sections.map((s) => [s.title, `/admin/${s.slug}`]), ["Conversations", "/admin/conversations"], ["Analytics", "/admin/analytics"]] as [string, string][]} /><div className="mt-6 hidden border-t border-line pt-4 text-sm lg:block"><p className="break-all text-mute">{a.email}</p><form action={logout}><button className="link min-h-9">Sign out</button></form><Link href="/" className="link inline-flex min-h-9 items-center">View the site</Link></div></aside><main id="main" className="min-w-0 p-5 sm:p-8 lg:p-10"><div className="mb-6 flex gap-5 text-sm lg:hidden"><Link href="/" className="link">View the site</Link><form action={logout}><button className="link">Sign out</button></form></div>{children}</main></div>;
}
