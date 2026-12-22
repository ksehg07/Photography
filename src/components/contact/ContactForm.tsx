"use client";

import { useState, type FormEvent } from "react";

type FormStatus = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setFeedback("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
      website: String(formData.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setStatus("error");
        setFeedback(
          data.message ?? "Unable to send inquiry. Please check your entries."
        );
        return;
      }

      setStatus("success");
      setFeedback(
        data.message ?? "Thank you. Your inquiry has been received."
      );
      form.reset();
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again or email directly.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label
          htmlFor="name"
          className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
        >
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={160}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="subject"
          className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
        >
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          minLength={2}
          maxLength={150}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-[11px] uppercase tracking-[0.16em] text-ink-muted"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={4000}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="rounded-full bg-primary px-7 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {status === "submitting" ? "Sending..." : "Send Inquiry"}
      </button>

      <div aria-live="polite" className="min-h-5 text-xs">
        {feedback && (
          <p className={status === "error" ? "text-primary" : "text-ink-muted"}>
            {feedback}
          </p>
        )}
      </div>
    </form>
  );
}
