import { redirect } from "next/navigation";
import { AdminNotifications } from "@/components/admin/AdminNotifications";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminAccess } from "@/lib/security/admin-access";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const access = await getAdminAccess();
  if (!access.isAdmin) {
    redirect("/admin-login?denied=1&next=%2Fadmin%2Fnotifications");
  }
  if (access.requiresMfa) {
    redirect("/admin-login?next=%2Fadmin%2Fnotifications");
  }

  return (
    <AdminShell>
      <AdminNotifications />
    </AdminShell>
  );
}
