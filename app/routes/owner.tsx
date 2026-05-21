import { DashboardShell } from "~/components/dashboard-shell";
import { RequireRole } from "~/features/auth/require-role";

export default function OwnerLayout() {
  return (
    <RequireRole allowedRoles={["owner"]}>
      <DashboardShell
        description="Monitor venue performance, bookings, payments, courts, and reviews."
        title="Owner Monitoring"
        variant="owner"
      />
    </RequireRole>
  );
}
