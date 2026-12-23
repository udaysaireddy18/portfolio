import { redirect } from "next/navigation";
import { authMode, getAdmin } from "@/services/auth";
import { Login } from "@/components/admin/Login";
export const dynamic = "force-dynamic"; export const metadata = { title: "Sign in", robots: { index: false } };
export default async function Page() { const mode = authMode(); if (mode && (await getAdmin())) redirect("/admin"); return <main id="main" className="grid min-h-dvh place-items-center px-5"><div className="w-full max-w-sm"><h1 className="mb-8 text-4xl">Sign in</h1>{mode ? <Login local={mode === "local"} /> : <p>The admin needs a database. Follow docs/supabase.md to connect Supabase, or set LOCAL_DB=1 and LOCAL_ADMIN_PASSWORD to try it on your own computer.</p>}</div></main>; }
