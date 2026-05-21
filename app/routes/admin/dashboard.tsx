import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, CreditCard, MapPin, Star, Users } from "lucide-react";

import { QueryState } from "~/components/query-state";
import { getAdminDashboardSummary } from "~/features/admin/admin-api";
import { formatCurrency } from "~/lib/format";

const metricConfig = [
  { key: "users_count", label: "Users", icon: Users },
  { key: "venues_count", label: "Venues", icon: MapPin },
  { key: "courts_count", label: "Courts", icon: MapPin },
  { key: "bookings_count", label: "Bookings", icon: CalendarCheck },
  { key: "pending_payments_count", label: "Pending Payments", icon: CreditCard },
  { key: "reviews_count", label: "Reviews", icon: Star },
] as const;

export default function AdminDashboard() {
  const { data, error, isLoading } = useQuery({
    queryFn: getAdminDashboardSummary,
    queryKey: ["admin", "dashboard-summary"],
  });

  const state = <QueryState error={error} isLoading={isLoading} />;

  if (isLoading || error || !data) {
    return state;
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-semibold text-xl">Dashboard Summary</h2>
        <p className="mt-1 text-slate-600 text-sm">Live operational snapshot from Supabase RPC.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {metricConfig.map((metric) => {
          const Icon = metric.icon;

          return (
            <article className="rounded-md border border-slate-200 bg-white p-5" key={metric.key}>
              <div className="flex items-center justify-between gap-4">
                <p className="font-medium text-slate-600 text-sm">{metric.label}</p>
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-4 font-semibold text-3xl">
                {data[metric.key].toLocaleString("id-ID")}
              </p>
            </article>
          );
        })}
      </div>

      <article className="rounded-md border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-medium text-slate-600 text-sm">Paid Revenue</p>
            <p className="mt-2 font-semibold text-3xl">{formatCurrency(data.paid_revenue_total)}</p>
          </div>
          <p className="text-slate-500 text-sm">Calculated from paid payments only.</p>
        </div>
      </article>
    </section>
  );
}
