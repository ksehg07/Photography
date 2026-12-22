import { redirect } from "next/navigation";

export default function AdminSetupPasswordPage() {
  redirect("/admin/forgot-password");
}
