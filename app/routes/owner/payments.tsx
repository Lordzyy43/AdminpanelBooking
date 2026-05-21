import { useQuery } from "@tanstack/react-query";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import { getOwnerPayments } from "~/features/owner/owner-api";
import { formatCurrency, formatDateTime, formatLabel } from "~/lib/format";

export default function OwnerPayments() {
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getOwnerPayments,
    queryKey: ["owner", "payments"],
  });

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Payments</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Read-only payment and revenue visibility for your venues.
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
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Paid At</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((payment) => (
                <tr className="align-top" key={payment.payment_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{payment.booking_code}</p>
                    <p className="text-slate-500 text-xs">{payment.booking_id}</p>
                  </td>
                  <td className="px-4 py-3">{payment.customer_name}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{payment.venue_name}</p>
                    <p className="text-slate-500 text-xs">{payment.court_name}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{formatLabel(payment.method)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={payment.payment_status} />
                  </td>
                  <td className="px-4 py-3">{formatDateTime(payment.paid_at)}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(payment.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No payments found.</p>}
      </div>
    </section>
  );
}
