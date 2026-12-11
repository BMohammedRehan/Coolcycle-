import { redirect } from "next/navigation";
import { MissionControlDashboard } from "@/components/admin/MissionControlDashboard";
import { getAdminAccess } from "@/lib/security/admin-access";

export const dynamic = "force-dynamic";

export default async function MissionControlPage() {
  const access = await getAdminAccess();
  if (!access.isAdmin) {
    redirect("/admin-login?denied=1&next=%2Fmission-control");
  }
  if (access.requiresMfa) {
    redirect("/admin-login?next=%2Fmission-control");
  }

  return <MissionControlDashboard />;
}
