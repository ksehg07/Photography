"use server";

import { headers } from "next/headers";
import { isAuthorizedAdminEmail } from "@/lib/auth/admin";
import { auth } from "@/lib/auth/server";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";

export interface AuthActionResult {
  ok: boolean;
  message: string;
}

const GENERIC_RESET_MESSAGE =
  "If an authorised administrator account matches that email, a password reset link has been sent.";

async function getSafeResetRedirectUrl(): Promise<string> {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");

  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;
  const origin = host ? `${proto}://${host}` : configuredOrigin || "http://localhost:3000";

  const target = new URL("/admin/reset-password", origin);
  if (target.origin !== new URL(origin).origin) {
    throw new Error("Invalid redirect origin.");
  }

  return target.toString();
}

export async function requestOwnerPasswordReset(input: {
  email: string;
}): Promise<AuthActionResult> {
  const hdrs = await headers();
  const clientIp =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  const rate = checkRateLimit(`forgot-pw:${clientIp}`, 5, 60_000);
  if (!rate.allowed) {
    return {
      ok: false,
      message: "Too many requests. Please wait a minute before trying again.",
    };
  }

  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Please enter a valid email.",
    };
  }

  try {
    const isAllowed = await isAuthorizedAdminEmail(parsed.data.email);
    if (isAllowed) {
      const redirectTo = await getSafeResetRedirectUrl();
      await auth.requestPasswordReset({
        email: parsed.data.email,
        redirectTo,
      });
    }
  } catch {
    // Do not expose internal email/account state on enumeration-sensitive path
  }

  return {
    ok: true,
    message: GENERIC_RESET_MESSAGE,
  };
}

export async function resetOwnerPassword(input: {
  token: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AuthActionResult> {
  const hdrs = await headers();
  const clientIp =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  const rate = checkRateLimit(`reset-pw:${clientIp}`, 8, 60_000);
  if (!rate.allowed) {
    return {
      ok: false,
      message: "Too many attempts. Please wait a minute before trying again.",
    };
  }

  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid password input.",
    };
  }

  try {
    const { error } = await auth.resetPassword({
      newPassword: parsed.data.newPassword,
      token: parsed.data.token,
    });

    if (error) {
      return {
        ok: false,
        message:
          "This reset link is invalid, expired, or has already been used. Please request a new link.",
      };
    }

    return {
      ok: true,
      message: "Your password has been updated. You can now sign in.",
    };
  } catch {
    return {
      ok: false,
      message:
        "This reset link is invalid, expired, or has already been used. Please request a new link.",
    };
  }
}
