export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Honeypot field: must remain empty */
  website?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactPayload, string>>;
  sanitized?: Omit<ContactPayload, "website">;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactPayload(input: unknown): ValidationResult {
  if (!input || typeof input !== "object") {
    return { valid: false, errors: { message: "Invalid request payload." } };
  }

  const raw = input as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  const subject = typeof raw.subject === "string" ? raw.subject.trim() : "";
  const message = typeof raw.message === "string" ? raw.message.trim() : "";
  const website = typeof raw.website === "string" ? raw.website.trim() : "";

  if (website.length > 0) {
    // Honeypot triggered — treat as invalid silently in route handler
    return { valid: false, errors: { website: "Spam detected." } };
  }

  const errors: Partial<Record<keyof ContactPayload, string>> = {};

  if (name.length < 2 || name.length > 100) {
    errors.name = "Please enter your name (2–100 characters).";
  }
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = "Please enter a valid email address.";
  }
  if (subject.length < 2 || subject.length > 150) {
    errors.subject = "Please enter a subject (2–150 characters).";
  }
  if (message.length < 10 || message.length > 4000) {
    errors.message = "Please enter a message (10–4000 characters).";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: { name, email, subject, message },
  };
}
