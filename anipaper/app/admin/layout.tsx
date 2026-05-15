import { requireAdminUser } from "@/server/auth/admin-guard";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminUser();
  return <AdminShell>{children}</AdminShell>;
}
