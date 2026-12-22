import { auth } from "@/lib/auth/server";

export const proxy = auth.middleware({
  loginUrl: "/admin/login",
});

export const config = {
  matcher: [
    "/admin",
    "/admin/((?!login|forgot-password|reset-password|setup-password).*)",
  ],
};
