"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { requestOwnerPasswordReset } from "@/actions/auth";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus("idle");
    setMessage("");

    try {
      const result = await requestOwnerPasswordReset({ email });
      setStatus(result.ok ? "success" : "error");
      setMessage(result.message);
      if (result.ok) {
        setEmail("");
      }
    } catch {
      setStatus("error");
      setMessage("Unable to process request right now. Please try again.");
    } finally {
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
          Password Setup &amp; Recovery
        </h1>
        <p className="pt-1 text-xs leading-relaxed text-ink-muted">
          Enter your administrator email to receive a single-use password link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
          >
            Email
          </label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>

        <div aria-live="polite" className="min-h-5 text-center text-xs">
          {message && (
            <p className={status === "error" ? "text-primary" : "text-ink-muted"}>
              {message}
            </p>
          )}
        </div>
      </form>

      <div className="text-center">
        <Link
          href="/admin/login"
          className="text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-primary"
        >
          &larr; Back to Sign In
        </Link>
      </div>
    </div>
  );
}
