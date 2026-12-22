"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isUnauthorized = searchParams.get("error") === "unauthorized";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    isUnauthorized
      ? "This account is not authorised to access the owner dashboard."
      : ""
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm space-y-8">
      <div className="space-y-2 text-center">
        <p className="font-serif text-2xl italic uppercase tracking-[0.05em] text-foreground">
          Sarthak Rajkunwar Bharija
        </p>
        <h1 className="text-[11px] uppercase tracking-[0.18em] text-ink-muted">
          Owner Sign In
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="admin-email"
            className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
          >
            Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
          >
            Password
          </label>
          <div className="relative mt-2">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-background py-2.5 pr-16 pl-3.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-2 my-auto px-2 py-1 text-[11px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-primary"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div aria-live="polite" className="min-h-5 text-center text-xs">
          {error && <p className="text-primary">{error}</p>}
        </div>
      </form>

      <div className="flex flex-col items-center gap-3 text-center">
        <Link
          href="/admin/forgot-password"
          className="text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-primary"
        >
          Forgot password?
        </Link>
        <Link
          href="/cinematography"
          className="text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-primary"
        >
          &larr; Back to Portfolio
        </Link>
      </div>
    </div>
  );
}
