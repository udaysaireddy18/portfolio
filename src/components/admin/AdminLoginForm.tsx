"use client";

import { useActionState } from "react";
import { Lock, LogIn } from "lucide-react";
import { signInAction, type AuthState } from "@/app/admin/actions";

const initialState: AuthState = { error: null };

export default function AdminLoginForm() {
  const [state, action, pending] = useActionState(signInAction, initialState);

  return (
    <form action={action} className="admin-login-form" aria-label="Administrator sign in">
      {state.error && (
        <p className="admin-alert is-bad" role="alert">
          {state.error}
        </p>
      )}
      <div className="field">
        <label htmlFor="admin-email">Administrator email</label>
        <input
          id="admin-email"
          name="email"
          type="email"
          className="input"
          autoComplete="username"
          required
          placeholder="you@example.com"
        />
      </div>
      <div className="field">
        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          className="input"
          autoComplete="current-password"
          required
          minLength={8}
          placeholder="••••••••"
        />
      </div>
      <button type="submit" className="btn btn-primary admin-login-submit" disabled={pending}>
        {pending ? (
          "Signing in…"
        ) : (
          <>
            <LogIn size={15} aria-hidden="true" /> Sign in
          </>
        )}
      </button>
      <p className="mono-label admin-login-note">
        <Lock size={12} aria-hidden="true" /> Only accounts listed in <code>admin_users</code> can enter.
      </p>
    </form>
  );
}
