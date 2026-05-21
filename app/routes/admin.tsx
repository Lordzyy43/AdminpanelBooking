import { DashboardShell } from "~/components/dashboard-shell";
import { RequireRole } from "~/features/auth/require-role";

export default function AdminLayout() {
  return (
    <RequireRole allowedRoles={["admin"]}>
      <DashboardShell
        description="Manage bookings, payments, venues, courts, users, and reviews."
        title="Admin Operations"
        variant="admin"
      />
    </RequireRole>
  );
}
