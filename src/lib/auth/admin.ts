import "server-only";

import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { auth } from "@/lib/auth/server";

export interface AuthenticatedAdmin {
  authUserId: string;
  email: string;
  name: string | null;
}

/**
 * Checks whether the current request has a valid Neon Auth session
 * AND whether that user is explicitly listed in `admin_users`.
 */
export async function getAdminSession(): Promise<{
  status: "unauthenticated" | "forbidden" | "authorized";
  admin: AuthenticatedAdmin | null;
}> {
  const { data: session } = await auth.getSession();

  if (!session?.user?.id) {
    return { status: "unauthenticated", admin: null };
  }

  const [adminRow] = await db
    .select({ authUserId: adminUsers.authUserId })
    .from(adminUsers)
    .where(eq(adminUsers.authUserId, session.user.id))
    .limit(1);

  if (!adminRow) {
    return { status: "forbidden", admin: null };
  }

  return {
    status: "authorized",
    admin: {
      authUserId: adminRow.authUserId,
      email: session.user.email,
      name: session.user.name ?? null,
    },
  };
}

/**
 * Server Component / page guard: redirects unauthenticated users to /admin/login
 * and authenticated non-administrators to /admin/login?error=unauthorized.
 */
export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const result = await getAdminSession();

  if (result.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (result.status === "forbidden" || !result.admin) {
    redirect("/admin/login?error=unauthorized");
  }

  return result.admin;
}

/**
 * Checks whether an email address belongs to an existing Neon Auth user
 * that is also explicitly listed in `public.admin_users`.
 */
export async function isAuthorizedAdminEmail(email: string): Promise<boolean> {
  const result = await db.execute(sql`
    SELECT 1
    FROM neon_auth."user" u
    INNER JOIN public.admin_users a ON a.auth_user_id = u.id
    WHERE lower(u.email) = lower(${email})
    LIMIT 1
  `);

  return result.rows.length > 0;
}

/**
 * Server Action & Route Handler guard: throws explicit 401/403 errors
 * so administrative mutations never rely solely on middleware or layouts.
 */
export async function assertAdmin(): Promise<AuthenticatedAdmin> {
  const result = await getAdminSession();

  if (result.status === "unauthenticated") {
    throw new Error("UNAUTHORIZED");
  }

  if (result.status === "forbidden" || !result.admin) {
    throw new Error("FORBIDDEN");
  }

  return result.admin;
}
