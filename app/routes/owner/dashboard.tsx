import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, CreditCard, MapPin, Star } from "lucide-react";

import { QueryState } from "~/components/query-state";
import {
  getOwnerBookings,
  getOwnerPayments,
  getOwnerReviews,
  getOwnerVenues,
} from "~/features/owner/owner-api";
import { formatCurrency } from "~/lib/format";

export default function OwnerDashboard() {
  const venuesQuery = useQuery({
    queryFn: getOwnerVenues,
    queryKey: ["owner", "venues"],
  });
  const bookingsQuery = useQuery({
    queryFn: getOwnerBookings,
    queryKey: ["owner", "bookings"],
  });
  const paymentsQuery = useQuery({
    queryFn: getOwnerPayments,
    queryKey: ["owner", "payments"],
  });
  const reviewsQuery = useQuery({
    queryFn: getOwnerReviews,
    queryKey: ["owner", "reviews"],
  });

  const error =
    venuesQuery.error ?? bookingsQuery.error ?? paymentsQuery.error ?? reviewsQuery.error;
  const isLoading =
    venuesQuery.isLoading ||
    bookingsQuery.isLoading ||
    paymentsQuery.isLoading ||
    reviewsQuery.isLoading;

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  const venues = venuesQuery.data ?? [];
  const bookings = bookingsQuery.data ?? [];
  const payments = paymentsQuery.data ?? [];
  const reviews = reviewsQuery.data ?? [];
  const paidRevenue = payments
    .filter((payment) => payment.payment_status === "paid")
    .reduce((total, payment) => total + payment.amount, 0);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-semibold text-xl">Owner Dashboard</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Read-only monitoring for venues assigned to your owner account.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={MapPin} label="Venues" value={venues.length.toLocaleString("id-ID")} />
        <MetricCard
          icon={CalendarCheck}
          label="Bookings"
          value={bookings.length.toLocaleString("id-ID")}
        />
        <MetricCard icon={CreditCard} label="Paid Revenue" value={formatCurrency(paidRevenue)} />
        <MetricCard icon={Star} label="Reviews" value={reviews.length.toLocaleString("id-ID")} />
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="border-slate-200 border-b px-5 py-4">
          <h3 className="font-semibold">Venue Snapshot</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 text-right font-medium">Courts</th>
                <th className="px-4 py-3 text-right font-medium">Bookings</th>
                <th className="px-4 py-3 text-right font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {venues.map((venue) => (
                <tr key={venue.venue_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{venue.name}</p>
                    <p className="text-slate-500 text-xs">{venue.city}</p>
                  </td>
                  <td className="px-4 py-3 text-right">{venue.courts_count}</td>
                  <td className="px-4 py-3 text-right">{venue.bookings_count}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(venue.revenue_total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {venues.length === 0 && <p className="p-5 text-slate-500 text-sm">No venues assigned.</p>}
      </div>
    </section>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <article className="rounded-md border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <p className="font-medium text-slate-600 text-sm">{label}</p>
        <Icon className="h-4 w-4 text-slate-400" />
      </div>
      <p className="mt-4 font-semibold text-2xl">{value}</p>
    </article>
  );
}
