import { useQuery } from "@tanstack/react-query";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import { getOwnerBookings } from "~/features/owner/owner-api";
import { formatCurrency, formatDate } from "~/lib/format";

export default function OwnerBookings() {
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getOwnerBookings,
    queryKey: ["owner", "bookings"],
  });

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Bookings</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Read-only bookings for courts under your assigned venues.
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 font-medium">Schedule</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((booking) => (
                <tr className="align-top" key={booking.booking_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.booking_code}</p>
                    <p className="text-slate-500 text-xs">{formatDate(booking.booking_date)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.customer_name}</p>
                    <p className="text-slate-500 text-xs">{booking.customer_phone ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.venue_name}</p>
                    <p className="text-slate-500 text-xs">{booking.court_name}</p>
                  </td>
                  <td className="px-4 py-3">{booking.slot_labels ?? "-"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={booking.booking_status} />
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(booking.total_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No bookings found.</p>}
      </div>
    </section>
  );
}
