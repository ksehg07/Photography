import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateContactPayload } from "@/lib/validation";

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp = forwardedFor?.split(",")[0]?.trim() || "local";

  const rate = checkRateLimit(clientIp, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { message: "Too many requests. Please wait a minute before retrying." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateContactPayload(body);

  if (!validation.valid) {
    // Silently succeed if honeypot triggered
    if (validation.errors.website) {
      return NextResponse.json({ message: "Inquiry received." }, { status: 200 });
    }
    return NextResponse.json(
      { message: "Validation failed.", errors: validation.errors },
      { status: 400 }
    );
  }

  // Note: Transactional email delivery (e.g. Resend) will be wired when RESEND_API_KEY
  // and CONTACT_TO_EMAIL are configured in .env.local.
  const hasEmailConfig =
    Boolean(process.env.RESEND_API_KEY) && Boolean(process.env.CONTACT_TO_EMAIL);

  if (!hasEmailConfig) {
    return NextResponse.json(
      {
        message:
          "Inquiry validated (email transport not yet configured in environment).",
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    { message: "Thank you. Your inquiry has been received." },
    { status: 200 }
  );
}
