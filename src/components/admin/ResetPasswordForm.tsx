"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { resetOwnerPassword } from "@/actions/auth";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const urlError = searchParams.get("error");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const hasInvalidToken = Boolean(urlError) || token.trim().length === 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus("idle");
    setMessage("");

    try {
      const result = await resetOwnerPassword({
        token,
        newPassword,
        confirmPassword,
      });
      setStatus(result.ok ? "success" : "error");
      setMessage(result.message);
      if (result.ok) {
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setStatus("error");
      setMessage("Unable to update password right now. Please try again.");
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
          Set New Password
        </h1>
      </div>

      {hasInvalidToken ? (
        <div className="space-y-5 text-center">
          <p className="text-xs leading-relaxed text-primary">
            This password link is invalid or has expired. Please request a new
            single-use link.
          </p>
          <Link
            href="/admin/forgot-password"
            className="inline-block rounded-full bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
          >
            Request New Link
          </Link>
        </div>
      ) : status === "success" ? (
        <div className="space-y-5 text-center">
          <p className="text-xs leading-relaxed text-ink-muted">{message}</p>
          <Link
            href="/admin/login"
            className="inline-block rounded-full bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="new-password"
              className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
            >
              New Password
            </label>
            <div className="relative mt-2">
              <input
                id="new-password"
                name="newPassword"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2.5 pr-16 pl-3.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? "Hide new password" : "Show new password"}
                aria-pressed={showNew}
                className="absolute inset-y-0 right-2 my-auto px-2 py-1 text-[11px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-primary"
              >
                {showNew ? "Hide" : "Show"}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-ink-muted">
              Minimum 8 characters, including uppercase, lowercase, and a number
              or symbol.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
            >
              Confirm Password
            </label>
            <div className="relative mt-2">
              <input
                id="confirm-password"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2.5 pr-16 pl-3.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm ? "Hide confirm password" : "Show confirm password"
                }
                aria-pressed={showConfirm}
                className="absolute inset-y-0 right-2 my-auto px-2 py-1 text-[11px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-primary"
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Set Password"}
          </button>

          <div aria-live="polite" className="min-h-5 text-center text-xs">
            {status === "error" && message && (
              <p className="text-primary">{message}</p>
            )}
          </div>
        </form>
      )}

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
