const DEFAULT_SUBJECT = "Let's Connect";

const DEFAULT_BODY = [
  "Hi,",
  "",
  "I came across your website and would love to connect with you.",
  "",
  "[Write your message here]",
  "",
  "Looking forward to hearing from you.",
  "",
  "Best regards,",
  "[Your name]",
].join("\n");

export function buildContactMailtoUrl(email: string): string {
  const cleanEmail = email.trim();
  const encodedSubject = encodeURIComponent(DEFAULT_SUBJECT);
  const encodedBody = encodeURIComponent(DEFAULT_BODY);
  return `mailto:${cleanEmail}?subject=${encodedSubject}&body=${encodedBody}`;
}
