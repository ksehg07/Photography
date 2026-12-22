import { redirect } from "next/navigation";

export default async function AdminEditProductRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/videos/${id}/edit`);
}
