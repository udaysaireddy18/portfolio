"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { Button, Field } from "@/components/ui";
export function Login({ local }: { local: boolean }) { const [s, act, busy] = useActionState(login, {}); return <form action={act} className="space-y-5">{!local && <Field label="Email">{(p) => <input {...p} name="email" type="email" autoComplete="username" required className="field" />}</Field>}<Field label="Password">{(p) => <input {...p} name="password" type="password" autoComplete="current-password" required className="field" />}</Field>{s.error && <p role="alert" className="text-[var(--bad)]">{s.error}</p>}<Button type="submit" solid disabled={busy}>{busy ? "Signing in" : "Sign in"}</Button></form>; }
