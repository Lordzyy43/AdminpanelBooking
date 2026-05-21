import { useQuery } from "@tanstack/react-query";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import { getOwnerVenues } from "~/features/owner/owner-api";
import { formatCurrency } from "~/lib/format";

export default function OwnerVenues() {
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getOwnerVenues,
    queryKey: ["owner", "venues"],
  });

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Venues</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Read-only venue list scoped to your owner account.
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Courts</th>
                <th className="px-4 py-3 text-right font-medium">Bookings</th>
                <th className="px-4 py-3 text-right font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((venue) => (
                <tr className="align-top" key={venue.venue_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{venue.name}</p>
                    <p className="text-slate-500 text-xs">{venue.city}</p>
                    <p className="mt-1 max-w-md text-slate-500 text-xs">{venue.address}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={venue.status} />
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
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No venues assigned.</p>}
      </div>
    </section>
  );
}
